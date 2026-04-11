import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const paymentRoutes = new Hono<{ Bindings: Env }>();

// ==================== CREATE PAYMENT (MIDTRANS) ====================
paymentRoutes.post('/create', async (c) => {
  const user = c.get('user');
  const body = await c.req.json<{ enrollment_id: string }>();

  if (!body.enrollment_id) {
    return c.json({ success: false, error: 'Enrollment ID wajib diisi' }, 400);
  }

  // Get enrollment and class
  const enrollment = await c.env.DB.prepare(`
    SELECT e.*, c.name as class_name, c.htm, c.subject_name, c.date, c.start_time
    FROM enrollments e
    JOIN classes c ON e.class_id = c.id
    WHERE e.id = ? AND e.user_id = ? AND e.status = 'pending'
  `).bind(body.enrollment_id, user.id).first() as Record<string, unknown> | null;

  if (!enrollment) {
    return c.json({ success: false, error: 'Enrollment tidak ditemukan atau sudah diproses' }, 404);
  }

  const orderId = `TTS-${Date.now()}-${generateId().slice(0, 8)}`;
  const amount = enrollment.htm as number;

  // Create payment record
  const paymentId = generateId();
  await c.env.DB.prepare(`
    INSERT INTO payments (id, user_id, class_id, enrollment_id, midtrans_order_id, amount, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'pending', datetime('now'), datetime('now'))
  `).bind(paymentId, user.id, enrollment.class_id, body.enrollment_id, orderId, amount).run();

  // Link payment to enrollment
  await c.env.DB.prepare(
    'UPDATE enrollments SET payment_id = ?, updated_at = datetime(\'now\') WHERE id = ?'
  ).bind(paymentId, body.enrollment_id).run();

  // Create Midtrans transaction
  const isProduction = c.env.MIDTRANS_IS_PRODUCTION === 'true';
  const midtransUrl = isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

  const midtransPayload = {
    transaction_details: {
      order_id: orderId,
      gross_amount: amount,
    },
    customer_details: {
      first_name: user.name,
      email: user.email,
    },
    item_details: [{
      id: enrollment.class_id as string,
      name: `Kelas ${enrollment.class_name}`,
      price: amount,
      quantity: 1,
    }],
    callbacks: {
      finish: `${c.env.FRONTEND_URL}/payment/status?order_id=${orderId}`,
    },
  };

  try {
    const midtransRes = await fetch(midtransUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${btoa(c.env.MIDTRANS_SERVER_KEY + ':')}`,
      },
      body: JSON.stringify(midtransPayload),
    });

    const midtransData = await midtransRes.json() as { token: string; redirect_url: string };

    if (!midtransData.token) {
      console.error('Midtrans error:', midtransData);
      return c.json({ success: false, error: 'Gagal membuat transaksi pembayaran' }, 500);
    }

    return c.json({
      success: true,
      data: {
        order_id: orderId,
        snap_token: midtransData.token,
        snap_url: midtransData.redirect_url,
        amount,
      },
    });
  } catch (error) {
    console.error('Midtrans API error:', error);
    return c.json({ success: false, error: 'Gagal menghubungi Midtrans' }, 500);
  }
});

// ==================== MIDTRANS WEBHOOK ====================
paymentRoutes.post('/webhook', async (c) => {
  try {
    const body = await c.req.json<{
      order_id: string;
      status_code: string;
      gross_amount: string;
      signature_key: string;
      transaction_status: string;
      fraud_status?: string;
      transaction_id?: string;
      payment_type?: string;
    }>();

    // Verify signature
    const crypto = await import('crypto');
    const hash = crypto
      .createHash('sha512')
      .update(body.order_id + body.status_code + body.gross_amount + c.env.MIDTRANS_SERVER_KEY)
      .digest('hex');

    if (hash !== body.signature_key) {
      console.error('Invalid Midtrans signature');
      return c.json({ success: false, error: 'Invalid signature' }, 403);
    }

    // Find payment
    const payment = await c.env.DB.prepare(
      'SELECT * FROM payments WHERE midtrans_order_id = ?'
    ).bind(body.order_id).first() as Record<string, unknown> | null;

    if (!payment) {
      return c.json({ success: false, error: 'Payment not found' }, 404);
    }

    let paymentStatus = 'pending';
    let enrollmentStatus = 'pending';
    let accessStatus = 'locked';

    if (body.transaction_status === 'capture' || body.transaction_status === 'settlement') {
      if (body.fraud_status === 'accept' || !body.fraud_status) {
        paymentStatus = 'paid';
        enrollmentStatus = 'active';
        accessStatus = 'granted';
      }
    } else if (body.transaction_status === 'deny') {
      paymentStatus = 'failed';
    } else if (body.transaction_status === 'expire') {
      paymentStatus = 'expired';
      enrollmentStatus = 'expired';
    } else if (body.transaction_status === 'cancel') {
      paymentStatus = 'cancelled';
      enrollmentStatus = 'cancelled';
      accessStatus = 'revoked';
    }

    // Update payment
    await c.env.DB.prepare(`
      UPDATE payments SET status = ?, midtrans_transaction_id = ?, payment_type = ?,
        paid_at = CASE WHEN ? = 'paid' THEN datetime('now') ELSE paid_at END,
        updated_at = datetime('now')
      WHERE id = ?
    `).bind(paymentStatus, body.transaction_id || null, body.payment_type || null, paymentStatus, payment.id).run();

    // Update enrollment
    await c.env.DB.prepare(`
      UPDATE enrollments SET status = ?, access_status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(enrollmentStatus, accessStatus, payment.enrollment_id).run();

    return c.json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Webhook error:', error);
    return c.json({ success: false, error: 'Webhook processing failed' }, 500);
  }
});

// ==================== GET MY PAYMENTS ====================
paymentRoutes.get('/my', async (c) => {
  const user = c.get('user');

  const payments = await c.env.DB.prepare(`
    SELECT p.*, c.name as class_name, c.subject_name
    FROM payments p
    JOIN classes c ON p.class_id = c.id
    WHERE p.user_id = ?
    ORDER BY p.created_at DESC
  `).bind(user.id).all();

  return c.json({ success: true, data: payments.results });
});

// ==================== GET PAYMENT STATUS ====================
paymentRoutes.get('/:orderId', async (c) => {
  const user = c.get('user');
  const orderId = c.req.param('orderId');

  const payment = await c.env.DB.prepare(`
    SELECT p.*, c.name as class_name, e.access_status
    FROM payments p
    JOIN classes c ON p.class_id = c.id
    JOIN enrollments e ON p.enrollment_id = e.id
    WHERE p.midtrans_order_id = ? AND (p.user_id = ? OR ? = 'admin')
  `).bind(orderId, user.id, user.role).first();

  if (!payment) {
    return c.json({ success: false, error: 'Payment tidak ditemukan' }, 404);
  }

  return c.json({ success: true, data: payment });
});
