import { Hono } from 'hono';
import type { Env } from '../types/env';
import { requireRole } from '../middleware/auth';

export const adminRoutes = new Hono<{ Bindings: Env }>();

// All admin routes require admin role
adminRoutes.use('*', requireRole('admin'));

// ==================== DASHBOARD STATS ====================
adminRoutes.get('/dashboard', async (c) => {
  const [totalClasses, totalUsers, totalTutors, totalPayments, pendingPayments, activeEnrollments] = await Promise.all([
    c.env.DB.prepare("SELECT COUNT(*) as count FROM classes WHERE is_active = 1").first(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM users WHERE is_active = 1").first(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM tutors WHERE is_active = 1").first(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM payments").first(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM payments WHERE status = 'pending'").first(),
    c.env.DB.prepare("SELECT COUNT(*) as count FROM enrollments WHERE status = 'active'").first(),
  ]);

  const totalRevenue = await c.env.DB.prepare(
    "SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'paid'"
  ).first();

  // Recent payments
  const recentPayments = await c.env.DB.prepare(`
    SELECT p.*, u.name as user_name, c.name as class_name
    FROM payments p
    JOIN users u ON p.user_id = u.id
    JOIN classes c ON p.class_id = c.id
    ORDER BY p.created_at DESC
    LIMIT 10
  `).all();

  // Recent enrollments
  const recentEnrollments = await c.env.DB.prepare(`
    SELECT e.*, u.name as user_name, c.name as class_name
    FROM enrollments e
    JOIN users u ON e.user_id = u.id
    JOIN classes c ON e.class_id = c.id
    ORDER BY e.created_at DESC
    LIMIT 10
  `).all();

  return c.json({
    success: true,
    data: {
      stats: {
        total_classes: (totalClasses as { count: number }).count,
        total_users: (totalUsers as { count: number }).count,
        total_tutors: (totalTutors as { count: number }).count,
        total_payments: (totalPayments as { count: number }).count,
        pending_payments: (pendingPayments as { count: number }).count,
        active_enrollments: (activeEnrollments as { count: number }).count,
        total_revenue: (totalRevenue as { total: number }).total,
      },
      recent_payments: recentPayments.results,
      recent_enrollments: recentEnrollments.results,
    },
  });
});

// ==================== LIST ALL PAYMENTS ====================
adminRoutes.get('/payments', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const status = c.req.query('status');
  const offset = (page - 1) * limit;

  let query = `
    SELECT p.*, u.name as user_name, u.email as user_email, c.name as class_name
    FROM payments p
    JOIN users u ON p.user_id = u.id
    JOIN classes c ON p.class_id = c.id
  `;
  const params: unknown[] = [];

  if (status) {
    query += ' WHERE p.status = ?';
    params.push(status);
  }

  const countQ = query.replace(/SELECT.*FROM payments/, 'SELECT COUNT(*) as total FROM payments');
  const total = await c.env.DB.prepare(countQ).bind(...params).first() as { total: number };

  query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const payments = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: {
      items: payments.results,
      total: total.total,
      page,
      per_page: limit,
      total_pages: Math.ceil(total.total / limit),
    },
  });
});

// ==================== LIST ALL ENROLLMENTS ====================
adminRoutes.get('/enrollments', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const classId = c.req.query('class_id');
  const status = c.req.query('status');
  const offset = (page - 1) * limit;

  let query = `
    SELECT e.*, u.name as user_name, u.email as user_email, c.name as class_name
    FROM enrollments e
    JOIN users u ON e.user_id = u.id
    JOIN classes c ON e.class_id = c.id
  `;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (classId) {
    conditions.push('e.class_id = ?');
    params.push(classId);
  }
  if (status) {
    conditions.push('e.status = ?');
    params.push(status);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  const countQ = query.replace(/SELECT.*FROM enrollments/, 'SELECT COUNT(*) as total FROM enrollments');
  const total = await c.env.DB.prepare(countQ).bind(...params).first() as { total: number };

  query += ' ORDER BY e.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const enrollments = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: {
      items: enrollments.results,
      total: total.total,
      page,
      per_page: limit,
      total_pages: Math.ceil(total.total / limit),
    },
  });
});

// ==================== AUDIT LOGS ====================
adminRoutes.get('/audit-logs', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '50');
  const entityType = c.req.query('entity_type');
  const offset = (page - 1) * limit;

  let query = `
    SELECT a.*, u.name as user_name
    FROM audit_logs a
    JOIN users u ON a.user_id = u.id
  `;
  const params: unknown[] = [];

  if (entityType) {
    query += ' WHERE a.entity_type = ?';
    params.push(entityType);
  }

  const countQ = query.replace(/SELECT.*FROM audit_logs/, 'SELECT COUNT(*) as total FROM audit_logs');
  const total = await c.env.DB.prepare(countQ).bind(...params).first() as { total: number };

  query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const logs = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: {
      items: logs.results,
      total: total.total,
      page,
      per_page: limit,
      total_pages: Math.ceil(total.total / limit),
    },
  });
});

// ==================== UPDATE USER ROLE ====================
adminRoutes.patch('/users/:id/role', async (c) => {
  const userId = c.req.param('id');
  const body = await c.req.json<{ role: string }>();

  if (!['admin', 'tutor', 'peserta'].includes(body.role)) {
    return c.json({ success: false, error: 'Role tidak valid' }, 400);
  }

  await c.env.DB.prepare(
    "UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?"
  ).bind(body.role, userId).run();

  return c.json({ success: true, message: 'Role berhasil diupdate' });
});

// ==================== TOGGLE USER ACTIVE ====================
adminRoutes.patch('/users/:id/toggle', async (c) => {
  const userId = c.req.param('id');

  await c.env.DB.prepare(
    "UPDATE users SET is_active = NOT is_active, updated_at = datetime('now') WHERE id = ?"
  ).bind(userId).run();

  return c.json({ success: true, message: 'Status user berhasil diubah' });
});
