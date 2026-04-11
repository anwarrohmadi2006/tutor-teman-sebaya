import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const tutorRoutes = new Hono<{ Bindings: Env }>();

// ==================== LIST TUTORS ====================
tutorRoutes.get('/', async (c) => {
  const activeOnly = c.req.query('active') !== 'false';

  let query = 'SELECT * FROM tutors';
  if (activeOnly) query += ' WHERE is_active = 1';
  query += ' ORDER BY name ASC';

  const tutors = await c.env.DB.prepare(query).all();

  // Get subjects for each tutor
  const results = [];
  for (const tutor of tutors.results) {
    const subjects = await c.env.DB.prepare(
      `SELECT s.id, s.name, s.slug FROM tutor_subjects ts
       JOIN subjects s ON ts.subject_id = s.id
       WHERE ts.tutor_id = ?`
    ).bind((tutor as Record<string, unknown>).id).all();
    results.push({ ...tutor as Record<string, unknown>, subjects: subjects.results });
  }

  return c.json({ success: true, data: results });
});

// ==================== GET TUTOR BY ID ====================
tutorRoutes.get('/:id', async (c) => {
  const id = c.req.param('id');
  const tutor = await c.env.DB.prepare('SELECT * FROM tutors WHERE id = ?').bind(id).first();

  if (!tutor) {
    return c.json({ success: false, error: 'Tutor tidak ditemukan' }, 404);
  }

  const subjects = await c.env.DB.prepare(
    `SELECT s.* FROM tutor_subjects ts
     JOIN subjects s ON ts.subject_id = s.id
     WHERE ts.tutor_id = ?`
  ).bind(id).all();

  const classes = await c.env.DB.prepare(
    'SELECT id, name, slug, date, status FROM classes WHERE tutor_id = ? ORDER BY date DESC LIMIT 10'
  ).bind(id).all();

  return c.json({
    success: true,
    data: {
      ...tutor as Record<string, unknown>,
      subjects: subjects.results,
      classes: classes.results,
    },
  });
});

// ==================== CREATE TUTOR (ADMIN) ====================
tutorRoutes.post('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const body = await c.req.json<{
    name: string;
    email: string;
    photo?: string;
    bio?: string;
    subject_ids?: string[];
    user_id?: string;
  }>();

  if (!body.name || !body.email) {
    return c.json({ success: false, error: 'Nama dan email wajib diisi' }, 400);
  }

  const id = generateId();

  // Link to user if user_id provided, or find by email
  let userId = body.user_id;
  if (!userId) {
    const existingUser = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(body.email).first() as { id: string } | null;
    userId = existingUser?.id;
  }

  // If no user exists, create one with tutor role
  if (!userId) {
    userId = generateId();
    await c.env.DB.prepare(
      `INSERT INTO users (id, name, email, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, 'tutor', 1, datetime('now'), datetime('now'))`
    ).bind(userId, body.name, body.email).run();
  } else {
    // Update user role to tutor
    await c.env.DB.prepare("UPDATE users SET role = 'tutor', updated_at = datetime('now') WHERE id = ?").bind(userId).run();
  }

  await c.env.DB.prepare(
    `INSERT INTO tutors (id, user_id, name, email, photo, bio, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
  ).bind(id, userId, body.name, body.email, body.photo || null, body.bio || null).run();

  // Add subject associations
  if (body.subject_ids?.length) {
    for (const subjectId of body.subject_ids) {
      await c.env.DB.prepare(
        'INSERT OR IGNORE INTO tutor_subjects (tutor_id, subject_id) VALUES (?, ?)'
      ).bind(id, subjectId).run();
    }
  }

  await c.env.DB.prepare(
    `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, created_at)
     VALUES (?, ?, 'create', 'tutor', ?, ?, datetime('now'))`
  ).bind(generateId(), user.id, id, JSON.stringify({ name: body.name })).run();

  return c.json({ success: true, data: { id }, message: 'Tutor berhasil ditambahkan' }, 201);
});

// ==================== UPDATE TUTOR (ADMIN) ====================
tutorRoutes.patch('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();

  const allowed = ['name', 'email', 'photo', 'bio', 'is_active'];
  const updates: string[] = [];
  const params: unknown[] = [];

  for (const key of allowed) {
    if (body[key] !== undefined) {
      updates.push(`${key} = ?`);
      params.push(body[key]);
    }
  }

  if (updates.length === 0 && !body.subject_ids) {
    return c.json({ success: false, error: 'Tidak ada data yang diupdate' }, 400);
  }

  if (updates.length > 0) {
    updates.push("updated_at = datetime('now')");
    params.push(id);
    await c.env.DB.prepare(`UPDATE tutors SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
  }

  // Update subjects if provided
  if (body.subject_ids && Array.isArray(body.subject_ids)) {
    await c.env.DB.prepare('DELETE FROM tutor_subjects WHERE tutor_id = ?').bind(id).run();
    for (const subjectId of body.subject_ids as string[]) {
      await c.env.DB.prepare(
        'INSERT OR IGNORE INTO tutor_subjects (tutor_id, subject_id) VALUES (?, ?)'
      ).bind(id, subjectId).run();
    }
  }

  return c.json({ success: true, message: 'Tutor berhasil diupdate' });
});
