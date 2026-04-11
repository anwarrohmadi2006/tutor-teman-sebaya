import { Hono } from 'hono';
import type { Env } from '../types/env';

export const userRoutes = new Hono<{ Bindings: Env }>();

// ==================== GET CURRENT USER PROFILE ====================
userRoutes.get('/me', async (c) => {
  const user = c.get('user');
  
  const profile = await c.env.DB.prepare(
    'SELECT id, name, email, avatar, role, created_at, updated_at FROM users WHERE id = ?'
  ).bind(user.id).first();

  if (!profile) {
    return c.json({ success: false, error: 'User tidak ditemukan' }, 404);
  }

  return c.json({ success: true, data: profile });
});

// ==================== UPDATE PROFILE ====================
userRoutes.patch('/me', async (c) => {
  const user = c.get('user');
  const body = await c.req.json<{ name?: string; avatar?: string }>();

  const updates: string[] = [];
  const params: unknown[] = [];

  if (body.name) {
    updates.push('name = ?');
    params.push(body.name);
  }
  if (body.avatar !== undefined) {
    updates.push('avatar = ?');
    params.push(body.avatar);
  }

  if (updates.length === 0) {
    return c.json({ success: false, error: 'Tidak ada data yang diupdate' }, 400);
  }

  updates.push("updated_at = datetime('now')");
  params.push(user.id);

  await c.env.DB.prepare(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`
  ).bind(...params).run();

  return c.json({ success: true, message: 'Profil berhasil diupdate' });
});

// ==================== LIST USERS (ADMIN) ====================
userRoutes.get('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const role = c.req.query('role');
  const offset = (page - 1) * limit;

  let query = 'SELECT id, name, email, avatar, role, is_active, created_at FROM users';
  const params: unknown[] = [];

  if (role) {
    query += ' WHERE role = ?';
    params.push(role);
  }

  const countQuery = query.replace('SELECT id, name, email, avatar, role, is_active, created_at', 'SELECT COUNT(*) as total');
  const total = await c.env.DB.prepare(countQuery).bind(...params).first() as { total: number };

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const users = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: {
      items: users.results,
      total: total.total,
      page,
      per_page: limit,
      total_pages: Math.ceil(total.total / limit),
    },
  });
});
