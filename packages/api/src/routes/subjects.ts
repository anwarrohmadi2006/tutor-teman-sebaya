import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId, sanitizeSlug } from '@tts/shared';

export const subjectRoutes = new Hono<{ Bindings: Env }>();

// ==================== LIST SUBJECTS ====================
subjectRoutes.get('/', async (c) => {
  const activeOnly = c.req.query('active') !== 'false';

  let query = 'SELECT * FROM subjects';
  if (activeOnly) query += ' WHERE is_active = 1';
  query += ' ORDER BY name ASC';

  const subjects = await c.env.DB.prepare(query).all();
  return c.json({ success: true, data: subjects.results });
});

// ==================== GET SUBJECT BY ID ====================
subjectRoutes.get('/:id', async (c) => {
  const id = c.req.param('id');
  const subject = await c.env.DB.prepare('SELECT * FROM subjects WHERE id = ?').bind(id).first();

  if (!subject) {
    return c.json({ success: false, error: 'Mata kuliah tidak ditemukan' }, 404);
  }
  return c.json({ success: true, data: subject });
});

// ==================== CREATE SUBJECT (ADMIN) ====================
subjectRoutes.post('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const body = await c.req.json<{ name: string; category?: string; description?: string }>();

  if (!body.name) {
    return c.json({ success: false, error: 'Nama mata kuliah wajib diisi' }, 400);
  }

  const id = generateId();
  const slug = sanitizeSlug(body.name);

  // Check slug uniqueness
  const existing = await c.env.DB.prepare('SELECT id FROM subjects WHERE slug = ?').bind(slug).first();
  if (existing) {
    return c.json({ success: false, error: 'Mata kuliah dengan nama tersebut sudah ada' }, 409);
  }

  await c.env.DB.prepare(
    `INSERT INTO subjects (id, name, slug, category, description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
  ).bind(id, body.name, slug, body.category || null, body.description || null).run();

  return c.json({ success: true, data: { id, slug }, message: 'Mata kuliah berhasil dibuat' }, 201);
});

// ==================== UPDATE SUBJECT (ADMIN) ====================
subjectRoutes.patch('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();

  const allowed = ['name', 'category', 'description', 'is_active'];
  const updates: string[] = [];
  const params: unknown[] = [];

  for (const key of allowed) {
    if (body[key] !== undefined) {
      updates.push(`${key} = ?`);
      params.push(body[key]);
    }
  }

  if (updates.length === 0) {
    return c.json({ success: false, error: 'Tidak ada data yang diupdate' }, 400);
  }

  if (body.name) {
    updates.push('slug = ?');
    params.push(sanitizeSlug(body.name as string));
  }

  updates.push("updated_at = datetime('now')");
  params.push(id);

  await c.env.DB.prepare(`UPDATE subjects SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
  return c.json({ success: true, message: 'Mata kuliah berhasil diupdate' });
});

// ==================== DELETE SUBJECT (ADMIN) ====================
subjectRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');

  // Check if subject has classes
  const hasClasses = await c.env.DB.prepare('SELECT COUNT(*) as count FROM classes WHERE subject_id = ? AND is_active = 1').bind(id).first() as { count: number };
  if (hasClasses.count > 0) {
    // Soft delete
    await c.env.DB.prepare("UPDATE subjects SET is_active = 0, updated_at = datetime('now') WHERE id = ?").bind(id).run();
    return c.json({ success: true, message: 'Mata kuliah dinonaktifkan (masih ada kelas aktif)' });
  }

  // Hard delete if no classes
  await c.env.DB.prepare('DELETE FROM subjects WHERE id = ?').bind(id).run();
  return c.json({ success: true, message: 'Mata kuliah berhasil dihapus' });
});
