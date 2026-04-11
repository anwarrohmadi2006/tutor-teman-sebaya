import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const materialRoutes = new Hono<{ Bindings: Env }>();

// ==================== GET CLASS MATERIALS ====================
materialRoutes.get('/class/:classId', async (c) => {
  const user = c.get('user');
  const classId = c.req.param('classId');

  // Check class
  const cls = await c.env.DB.prepare(
    'SELECT * FROM classes WHERE id = ? AND is_active = 1'
  ).bind(classId).first() as Record<string, unknown> | null;

  if (!cls) {
    return c.json({ success: false, error: 'Kelas tidak ditemukan' }, 404);
  }

  // Check access
  const hasAccess = user.role === 'admin' || await checkMaterialAccess(c, user.id, classId, cls.material_access_type as string);

  if (!hasAccess) {
    return c.json({
      success: false,
      error: 'Anda harus membayar untuk mengakses materi ini',
      code: 'PAYMENT_REQUIRED',
    }, 403);
  }

  const materials = await c.env.DB.prepare(
    'SELECT * FROM materials WHERE class_id = ? AND is_active = 1 ORDER BY sort_order ASC'
  ).bind(classId).all();

  return c.json({ success: true, data: materials.results });
});

// ==================== GET SIGNED DOWNLOAD URL ====================
materialRoutes.get('/:id/download', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const material = await c.env.DB.prepare(`
    SELECT m.*, c.material_access_type
    FROM materials m
    JOIN classes c ON m.class_id = c.id
    WHERE m.id = ? AND m.is_active = 1
  `).bind(id).first() as Record<string, unknown> | null;

  if (!material) {
    return c.json({ success: false, error: 'Materi tidak ditemukan' }, 404);
  }

  // Check access
  const hasAccess = user.role === 'admin' || await checkMaterialAccess(
    c, user.id, material.class_id as string, material.material_access_type as string
  );

  if (!hasAccess) {
    return c.json({ success: false, error: 'Akses ditolak' }, 403);
  }

  if (!material.file_key) {
    return c.json({ success: false, error: 'File tidak tersedia' }, 404);
  }

  // Generate signed URL from R2
  const signedUrl = await c.env.R2.createSignedUrl(material.file_key as string, {
    expiresIn: 3600, // 1 hour
  });

  return c.json({ success: true, data: { url: signedUrl } });
});

// ==================== CREATE MATERIAL (ADMIN/TUTOR) ====================
materialRoutes.post('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin' && user.role !== 'tutor') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const contentType = c.req.header('Content-Type') || '';

  if (contentType.includes('multipart/form-data')) {
    // File upload to R2
    const formData = await c.req.formData();
    const classId = formData.get('class_id') as string;
    const title = formData.get('title') as string;
    const sortOrder = parseInt(formData.get('sort_order') as string || '0');
    const file = formData.get('file') as File;

    if (!classId || !title || !file) {
      return c.json({ success: false, error: 'Field wajib tidak lengkap' }, 400);
    }

    // Verify class exists
    const cls = await c.env.DB.prepare('SELECT id FROM classes WHERE id = ?').bind(classId).first();
    if (!cls) {
      return c.json({ success: false, error: 'Kelas tidak ditemukan' }, 404);
    }

    const id = generateId();
    const fileKey = `materials/${classId}/${id}-${file.name}`;

    // Upload to R2
    await c.env.R2.put(fileKey, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });

    await c.env.DB.prepare(`
      INSERT INTO materials (id, class_id, title, type, file_key, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(id, classId, title, 'pdf', fileKey, sortOrder).run();

    return c.json({ success: true, data: { id, file_key: fileKey }, message: 'Materi berhasil diupload' }, 201);
  } else {
    // JSON body for links/documents
    const body = await c.req.json<{
      class_id: string;
      title: string;
      type: string;
      url?: string;
      content?: string;
      sort_order?: number;
    }>();

    if (!body.class_id || !body.title) {
      return c.json({ success: false, error: 'Field wajib tidak lengkap' }, 400);
    }

    const id = generateId();

    await c.env.DB.prepare(`
      INSERT INTO materials (id, class_id, title, type, url, content, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(id, body.class_id, body.title, body.type || 'link', body.url || null, body.content || null, body.sort_order || 0).run();

    return c.json({ success: true, data: { id }, message: 'Materi berhasil ditambahkan' }, 201);
  }
});

// ==================== UPDATE MATERIAL (ADMIN/TUTOR) ====================
materialRoutes.patch('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin' && user.role !== 'tutor') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();

  const allowed = ['title', 'url', 'content', 'sort_order', 'is_active'];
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

  await c.env.DB.prepare(`UPDATE materials SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
  return c.json({ success: true, message: 'Materi berhasil diupdate' });
});

// ==================== DELETE MATERIAL (ADMIN) ====================
materialRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const id = c.req.param('id');
  const material = await c.env.DB.prepare('SELECT file_key FROM materials WHERE id = ?').bind(id).first() as { file_key: string | null } | null;

  if (material?.file_key) {
    await c.env.R2.delete(material.file_key);
  }

  await c.env.DB.prepare('DELETE FROM materials WHERE id = ?').bind(id).run();
  return c.json({ success: true, message: 'Materi berhasil dihapus' });
});

// ==================== HELPER: CHECK ACCESS ====================
async function checkMaterialAccess(c: { env: Env }, userId: string, classId: string, accessType: string): Promise<boolean> {
  if (accessType === 'free') return true;
  if (accessType === 'disabled') return false;

  // accessType === 'paid'
  const enrollment = await c.env.DB.prepare(
    "SELECT * FROM enrollments WHERE user_id = ? AND class_id = ? AND status = 'active' AND access_status = 'granted'"
  ).bind(userId, classId).first();

  return !!enrollment;
}
