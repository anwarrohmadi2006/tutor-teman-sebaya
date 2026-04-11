import { Hono } from 'hono';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const settingsRoutes = new Hono<{ Bindings: Env }>();

// ==================== LIST SETTINGS (ADMIN) ====================
settingsRoutes.get('/', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const settings = await c.env.DB.prepare('SELECT * FROM settings ORDER BY key ASC').all();
  return c.json({ success: true, data: settings.results });
});

// ==================== GET SETTING BY KEY ====================
settingsRoutes.get('/:key', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const key = c.req.param('key');
  const setting = await c.env.DB.prepare('SELECT * FROM settings WHERE key = ?').bind(key).first();

  if (!setting) {
    return c.json({ success: false, error: 'Setting tidak ditemukan' }, 404);
  }

  return c.json({ success: true, data: setting });
});

// ==================== UPDATE SETTING (ADMIN) ====================
settingsRoutes.put('/:key', async (c) => {
  const user = c.get('user');
  if (user.role !== 'admin') {
    return c.json({ success: false, error: 'Forbidden' }, 403);
  }

  const key = c.req.param('key');
  const body = await c.req.json<{ value: string; description?: string }>();

  if (!body.value) {
    return c.json({ success: false, error: 'Value wajib diisi' }, 400);
  }

  // Upsert
  await c.env.DB.prepare(`
    INSERT INTO settings (id, key, value, description, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = ?, description = COALESCE(?, description), updated_at = datetime('now')
  `).bind(generateId(), key, body.value, body.description || null, body.value, body.description || null).run();

  return c.json({ success: true, message: 'Setting berhasil diupdate' });
});
