import { Context, Next } from 'hono';
import { getCookie } from 'hono/cookie';
import type { Env, AuthUser } from '../types/env';

export async function authMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const token = getCookie(c, 'session_token') 
    || c.req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return c.json({ success: false, error: 'Unauthorized - Token tidak ditemukan' }, 401);
  }

  try {
    // Validate session from DB
    const session = await c.env.DB.prepare(
      `SELECT s.*, u.id as uid, u.name, u.email, u.avatar, u.role, u.is_active
       FROM sessions s
       JOIN users u ON s.user_id = u.id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    ).bind(token).first();

    if (!session) {
      return c.json({ success: false, error: 'Unauthorized - Session tidak valid atau expired' }, 401);
    }

    if (!(session as Record<string, unknown>).is_active) {
      return c.json({ success: false, error: 'Akun Anda telah dinonaktifkan' }, 403);
    }

    const user: AuthUser = {
      id: (session as Record<string, unknown>).uid as string,
      name: (session as Record<string, unknown>).name as string,
      email: (session as Record<string, unknown>).email as string,
      avatar: (session as Record<string, unknown>).avatar as string | null,
      role: (session as Record<string, unknown>).role as string,
    };

    c.set('user', user);
    await next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
}

export function requireRole(...roles: string[]) {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const user = c.get('user');
    if (!user || !roles.includes(user.role)) {
      return c.json({ success: false, error: 'Forbidden - Tidak memiliki izin' }, 403);
    }
    await next();
  };
}
