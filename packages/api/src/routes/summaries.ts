import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const summaryRoutes = new Hono<{ Bindings: Env }>();

// ==================== GET CLASS SUMMARIES ====================
summaryRoutes.get('/class/:classId', async (c) => {
  const user = c.get('user');
  const classId = c.req.param('classId');

  const cls = await c.env.DB.prepare(
    'SELECT * FROM classes WHERE id = ? AND is_active = 1'
  ).bind(classId).first() as Record<string, unknown> | null;

  if (!cls) {
    return c.json({ success: false, error: 'Kelas tidak ditemukan' }, 404);
  }

  const hasAccess = user.role === 'admin' || await checkSummaryAccess(c, user.id, classId, cls.summary_access_type as string);

  if (!hasAccess) {
    return c.json({
      success: false,
      error: 'Anda harus membayar untuk mengakses rangkuman ini',
      code: 'PAYMENT_REQUIRED',
    }, 403);
  }

  const summaries = await c.env.DB.prepare(
    'SELECT * FROM summaries WHERE class_id = ? AND is_active = 1 ORDER BY created_at ASC'
  ).bind(classId).all();

  return c.json({ success: true, data: summaries.results });
});

// ==================== GET SUMMARY BY ID ====================
summaryRoutes.get('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const summary = await c.env.DB.prepare(`
    SELECT s.*, c.summary_access_type
    FROM summaries s
    JOIN classes c ON s.class_id = c.id
    WHERE s.id = ? AND s.is_active = 1
  `).bind(id).first() as Record<string, unknown> | null;

  if (!summary) {
    return c.json({ success: false, error: 'Rangkuman tidak ditemukan' }, 404);
  }

  const hasAccess = user.role === 'admin' || await checkSummaryAccess(
    c, user.id, summary.class_id as string, summary.summary_access_type as string
  );

  if (!hasAccess) {
    return c.json({ success: false, error: 'Akses ditolak' }, 403);
  }

  return c.json({ success: true, data: summary });
});

// ==================== CREATE SUMMARY (ADMIN/TUTOR) ====================
summaryRoutes.post('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin' && user.role !== 'tutor') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const body = await c.req.json<{
    class_id: string;
    title: string;
    content: string;
    learning_points?: string[];
    faq?: { q: string; a: string }[];
  }>();

  if (!body.class_id || !body.title || !body.content) {
    return c.json({ success: false, error: 'Field wajib tidak lengkap' }, 400);
  }

  const id = generateId();

  await c.env.DB.prepare(`
    INSERT INTO summaries (id, class_id, title, content, learning_points, faq, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(
    id, body.class_id, body.title, body.content,
    body.learning_points ? JSON.stringify(body.learning_points) : null,
    body.faq ? JSON.stringify(body.faq) : null
  ).run();

  return c.json({ success: true, data: { id }, message: 'Rangkuman berhasil dibuat' }, 201);
});

// ==================== UPDATE SUMMARY (ADMIN/TUTOR) ====================
summaryRoutes.patch('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin' && user.role !== 'tutor') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();

  const allowed = ['title', 'content', 'learning_points', 'faq', 'is_active'];
  const updates: string[] = [];
  const params: unknown[] = [];

  for (const key of allowed) {
    if (body[key] !== undefined) {
      updates.push(`${key} = ?`);
      if (key === 'learning_points' || key === 'faq') {
        params.push(JSON.stringify(body[key]));
      } else {
        params.push(body[key]);
      }
    }
  }

  if (updates.length === 0) {
    return c.json({ success: false, error: 'Tidak ada data yang diupdate' }, 400);
  }

  updates.push("updated_at = datetime('now')");
  params.push(id);

  await c.env.DB.prepare(`UPDATE summaries SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
  return c.json({ success: true, message: 'Rangkuman berhasil diupdate' });
});

// ==================== DELETE SUMMARY (ADMIN) ====================
summaryRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM summaries WHERE id = ?').bind(id).run();
  return c.json({ success: true, message: 'Rangkuman berhasil dihapus' });
});

// ==================== HELPER ====================
async function checkSummaryAccess(c: { env: Env }, userId: string, classId: string, accessType: string): Promise<boolean> {
  if (accessType === 'free') return true;
  if (accessType === 'disabled') return false;

  const enrollment = await c.env.DB.prepare(
    "SELECT * FROM enrollments WHERE user_id = ? AND class_id = ? AND status = 'active' AND access_status = 'granted'"
  ).bind(userId, classId).first();

  return !!enrollment;
}
