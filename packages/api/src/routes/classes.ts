import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId, sanitizeSlug } from '@tts/shared';

export const classRoutes = new Hono<{ Bindings: Env }>();

// ==================== LIST CLASSES (PUBLIC + FILTERED) ====================
classRoutes.get('/', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '12');
  const subject = c.req.query('subject');
  const search = c.req.query('search');
  const status = c.req.query('status') || 'published';
  const offset = (page - 1) * limit;

  let query = `
    SELECT c.*, t.name as tutor_name, t.photo as tutor_photo
    FROM classes c
    LEFT JOIN tutors t ON c.tutor_id = t.id
    WHERE c.is_active = 1
  `;
  const params: unknown[] = [];

  if (status) {
    query += ' AND c.status = ?';
    params.push(status);
  }
  if (subject) {
    query += ' AND c.subject_id = ?';
    params.push(subject);
  }
  if (search) {
    query += ' AND (c.name LIKE ? OR c.subject_name LIKE ? OR c.description LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  const countQ = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
  const total = await c.env.DB.prepare(countQ).bind(...params).first() as { total: number };

  query += ' ORDER BY c.date DESC, c.start_time ASC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const classes = await c.env.DB.prepare(query).bind(...params).all();

  return c.json({
    success: true,
    data: {
      items: classes.results,
      total: total.total,
      page,
      per_page: limit,
      total_pages: Math.ceil(total.total / limit),
    },
  });
});

// ==================== GET CLASS BY SLUG ====================
classRoutes.get('/slug/:slug', async (c) => {
  const slug = c.req.param('slug');

  const cls = await c.env.DB.prepare(`
    SELECT c.*, t.name as tutor_name, t.photo as tutor_photo, t.bio as tutor_bio,
           s.name as subject_display_name, s.category as subject_category
    FROM classes c
    LEFT JOIN tutors t ON c.tutor_id = t.id
    LEFT JOIN subjects s ON c.subject_id = s.id
    WHERE c.slug = ? AND c.is_active = 1
  `).bind(slug).first();

  if (!cls) {
    return c.json({ success: false, error: 'Kelas tidak ditemukan' }, 404);
  }

  return c.json({ success: true, data: cls });
});

// ==================== GET CLASS BY ID ====================
classRoutes.get('/:id', async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');

  const cls = await c.env.DB.prepare(`
    SELECT c.*, t.name as tutor_name, t.photo as tutor_photo
    FROM classes c
    LEFT JOIN tutors t ON c.tutor_id = t.id
    WHERE c.id = ?
  `).bind(id).first();

  if (!cls) {
    return c.json({ success: false, error: 'Kelas tidak ditemukan' }, 404);
  }

  // Check if user has access
  let hasAccess = false;
  let enrollment = null;

  if (user.role === 'admin') {
    hasAccess = true;
  } else {
    enrollment = await c.env.DB.prepare(
      'SELECT * FROM enrollments WHERE user_id = ? AND class_id = ? AND status = ?'
    ).bind(user.id, id, 'active').first();
    hasAccess = !!enrollment;
  }

  return c.json({
    success: true,
    data: {
      ...cls as Record<string, unknown>,
      has_access: hasAccess,
      enrollment,
    },
  });
});

// ==================== CREATE CLASS (ADMIN) ====================
classRoutes.post('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const body = await c.req.json<{
    subject_id: string;
    tutor_id: string;
    name: string;
    description?: string;
    date: string;
    start_time: string;
    end_time: string;
    duration_minutes?: number;
    htm: number;
    capacity?: number;
    status?: string;
    material_access_type?: string;
    summary_access_type?: string;
  }>();

  if (!body.subject_id || !body.tutor_id || !body.name || !body.date || !body.start_time || !body.end_time) {
    return c.json({ success: false, error: 'Field wajib tidak lengkap' }, 400);
  }

  // Get subject name
  const subject = await c.env.DB.prepare('SELECT name FROM subjects WHERE id = ?').bind(body.subject_id).first() as { name: string } | null;
  if (!subject) {
    return c.json({ success: false, error: 'Mata kuliah tidak ditemukan' }, 404);
  }

  const id = generateId();
  const slug = sanitizeSlug(body.name) + '-' + id.slice(0, 8);

  await c.env.DB.prepare(`
    INSERT INTO classes (id, subject_id, tutor_id, slug, name, subject_name, description,
      date, start_time, end_time, duration_minutes, htm, capacity, status,
      material_access_type, summary_access_type, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(
    id, body.subject_id, body.tutor_id, slug, body.name, subject.name,
    body.description || null, body.date, body.start_time, body.end_time,
    body.duration_minutes || 60, body.htm || 0, body.capacity || 50,
    body.status || 'draft', body.material_access_type || 'paid',
    body.summary_access_type || 'paid'
  ).run();

  // Audit log
  await c.env.DB.prepare(
    `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, created_at)
     VALUES (?, ?, 'create', 'class', ?, ?, datetime('now'))`
  ).bind(generateId(), user.id, id, JSON.stringify({ name: body.name })).run();

  return c.json({ success: true, data: { id, slug }, message: 'Kelas berhasil dibuat' }, 201);
});

// ==================== UPDATE CLASS (ADMIN) ====================
classRoutes.patch('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();

  const allowed = ['name', 'description', 'date', 'start_time', 'end_time', 'duration_minutes',
    'htm', 'capacity', 'status', 'is_active', 'meet_link_private',
    'material_access_type', 'summary_access_type', 'tutor_id', 'subject_id'];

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

  updates.push("updated_at = datetime('now')");
  params.push(id);

  await c.env.DB.prepare(`UPDATE classes SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  await c.env.DB.prepare(
    `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, created_at)
     VALUES (?, ?, 'update', 'class', ?, ?, datetime('now'))`
  ).bind(generateId(), user.id, id, JSON.stringify(body)).run();

  return c.json({ success: true, message: 'Kelas berhasil diupdate' });
});

// ==================== DELETE CLASS (ADMIN) ====================
classRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');

  // Soft delete: archive instead of hard delete
  await c.env.DB.prepare(
    "UPDATE classes SET status = 'archived', is_active = 0, updated_at = datetime('now') WHERE id = ?"
  ).bind(id).run();

  await c.env.DB.prepare(
    `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details, created_at)
     VALUES (?, ?, 'delete', 'class', ?, NULL, datetime('now'))`
  ).bind(generateId(), user.id, id).run();

  return c.json({ success: true, message: 'Kelas berhasil diarsipkan' });
});
