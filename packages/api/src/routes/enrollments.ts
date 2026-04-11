import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const enrollmentRoutes = new Hono<{ Bindings: Env }>();

// ==================== GET MY ENROLLMENTS ====================
enrollmentRoutes.get('/my', async (c) => {
  const user = c.get('user');

  const enrollments = await c.env.DB.prepare(`
    SELECT e.*, c.name as class_name, c.slug as class_slug, c.date, c.start_time, c.end_time,
           c.htm, t.name as tutor_name, c.subject_name,
           p.status as payment_status, p.amount as payment_amount
    FROM enrollments e
    JOIN classes c ON e.class_id = c.id
    LEFT JOIN tutors t ON c.tutor_id = t.id
    LEFT JOIN payments p ON e.payment_id = p.id
    WHERE e.user_id = ?
    ORDER BY e.created_at DESC
  `).bind(user.id).all();

  return c.json({ success: true, data: enrollments.results });
});

// ==================== GET ENROLLMENT BY ID ====================
enrollmentRoutes.get('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const enrollment = await c.env.DB.prepare(`
    SELECT e.*, c.name as class_name, c.slug as class_slug, c.date, c.start_time, c.end_time,
           c.htm, c.meet_link_private, c.material_access_type, c.summary_access_type,
           t.name as tutor_name, c.subject_name,
           p.status as payment_status, p.amount as payment_amount
    FROM enrollments e
    JOIN classes c ON e.class_id = c.id
    LEFT JOIN tutors t ON c.tutor_id = t.id
    LEFT JOIN payments p ON e.payment_id = p.id
    WHERE e.id = ? AND (e.user_id = ? OR ? = 'admin')
  `).bind(id, user.id, user.role).first();

  if (!enrollment) {
    return c.json({ success: false, error: 'Enrollment tidak ditemukan' }, 404);
  }

  return c.json({ success: true, data: enrollment });
});

// ==================== CREATE ENROLLMENT (CHECKOUT) ====================
enrollmentRoutes.post('/', async (c) => {
  const user = c.get('user');
  const body = await c.req.json<{ class_id: string }>();

  if (!body.class_id) {
    return c.json({ success: false, error: 'Class ID wajib diisi' }, 400);
  }

  // Check class exists and is published
  const cls = await c.env.DB.prepare(
    "SELECT * FROM classes WHERE id = ? AND status = 'published' AND is_active = 1"
  ).bind(body.class_id).first() as Record<string, unknown> | null;

  if (!cls) {
    return c.json({ success: false, error: 'Kelas tidak ditemukan atau belum dipublikasikan' }, 404);
  }

  // Check existing enrollment
  const existing = await c.env.DB.prepare(
    'SELECT * FROM enrollments WHERE user_id = ? AND class_id = ? AND status != ?'
  ).bind(user.id, body.class_id, 'cancelled').first();

  if (existing) {
    return c.json({ success: false, error: 'Anda sudah terdaftar di kelas ini' }, 409);
  }

  // Check capacity
  const enrolledCount = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM enrollments WHERE class_id = ? AND status = 'active'"
  ).bind(body.class_id).first() as { count: number };

  if (enrolledCount.count >= (cls.capacity as number)) {
    return c.json({ success: false, error: 'Kelas sudah penuh' }, 409);
  }

  const enrollmentId = generateId();

  await c.env.DB.prepare(`
    INSERT INTO enrollments (id, user_id, class_id, status, access_status, created_at, updated_at)
    VALUES (?, ?, ?, 'pending', 'locked', datetime('now'), datetime('now'))
  `).bind(enrollmentId, user.id, body.class_id).run();

  return c.json({
    success: true,
    data: { id: enrollmentId, class: cls },
    message: 'Enrollment berhasil dibuat. Silakan lakukan pembayaran.',
  }, 201);
});

// ==================== CANCEL ENROLLMENT ====================
enrollmentRoutes.post('/:id/cancel', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const enrollment = await c.env.DB.prepare(
    'SELECT * FROM enrollments WHERE id = ? AND user_id = ?'
  ).bind(id, user.id).first() as Record<string, unknown> | null;

  if (!enrollment) {
    return c.json({ success: false, error: 'Enrollment tidak ditemukan' }, 404);
  }

  if (enrollment.status === 'active') {
    return c.json({ success: false, error: 'Enrollment aktif tidak bisa dibatalkan' }, 400);
  }

  await c.env.DB.prepare(
    "UPDATE enrollments SET status = 'cancelled', access_status = 'revoked', updated_at = datetime('now') WHERE id = ?"
  ).bind(id).run();

  return c.json({ success: true, message: 'Enrollment berhasil dibatalkan' });
});
