import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { Env } from '../types/env';
import { generateId } from '@tts/shared';

export const authRoutes = new Hono<{ Bindings: Env }>();

// ==================== GOOGLE OAUTH REDIRECT ====================
authRoutes.get('/google', (c) => {
  const clientId = c.env.GOOGLE_CLIENT_ID;
  const redirectUri = `${c.env.FRONTEND_URL}/auth/callback`;
  
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });

  return c.json({
    success: true,
    data: {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    },
  });
});

// ==================== GOOGLE OAUTH CALLBACK ====================
authRoutes.post('/callback', async (c) => {
  try {
    const { code } = await c.req.json<{ code: string }>();
    
    if (!code) {
      return c.json({ success: false, error: 'Code tidak ditemukan' }, 400);
    }

    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: c.env.GOOGLE_CLIENT_ID,
        client_secret: c.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${c.env.FRONTEND_URL}/auth/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json() as { access_token: string; id_token: string };

    if (!tokenData.access_token) {
      return c.json({ success: false, error: 'Gagal mendapatkan token Google' }, 400);
    }

    // Get user profile from Google
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await profileRes.json() as {
      id: string;
      email: string;
      name: string;
      picture: string;
    };

    if (!profile.email) {
      return c.json({ success: false, error: 'Gagal mendapatkan profil Google' }, 400);
    }

    // Find or create user
    let user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE google_id = ? OR email = ?'
    ).bind(profile.id, profile.email).first() as Record<string, unknown> | null;

    if (user) {
      // Update existing user
      await c.env.DB.prepare(
        `UPDATE users SET name = ?, avatar = ?, google_id = ?, updated_at = datetime('now') WHERE id = ?`
      ).bind(profile.name, profile.picture, profile.id, user.id).run();
    } else {
      // Create new user
      const userId = generateId();
      await c.env.DB.prepare(
        `INSERT INTO users (id, name, email, avatar, role, google_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'peserta', ?, datetime('now'), datetime('now'))`
      ).bind(userId, profile.name, profile.email, profile.picture, profile.id).run();

      user = { id: userId, name: profile.name, email: profile.email, avatar: profile.picture, role: 'peserta' };
    }

    // Create session
    const sessionToken = generateId() + '-' + generateId();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    await c.env.DB.prepare(
      `INSERT INTO sessions (id, user_id, token, expires_at, created_at)
       VALUES (?, ?, ?, ?, datetime('now'))`
    ).bind(generateId(), user!.id, sessionToken, expiresAt).run();

    // Set cookie
    setCookie(c, 'session_token', sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
      path: '/',
    });

    return c.json({
      success: true,
      data: {
        user: {
          id: user!.id,
          name: user!.name,
          email: user!.email,
          avatar: user!.avatar,
          role: user!.role,
        },
        token: sessionToken,
        expires_at: expiresAt,
      },
      message: 'Login berhasil',
    });
  } catch (error) {
    console.error('Google callback error:', error);
    return c.json({ success: false, error: 'Gagal melakukan login' }, 500);
  }
});

// ==================== GET CURRENT USER ====================
authRoutes.get('/me', async (c) => {
  const token = getCookie(c, 'session_token')
    || c.req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return c.json({ success: false, error: 'Belum login' }, 401);
  }

  const session = await c.env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.avatar, u.role
     FROM sessions s
     JOIN users u ON s.user_id = u.id
     WHERE s.token = ? AND s.expires_at > datetime('now')`
  ).bind(token).first();

  if (!session) {
    return c.json({ success: false, error: 'Session tidak valid' }, 401);
  }

  return c.json({ success: true, data: { user: session } });
});

// ==================== LOGOUT ====================
authRoutes.post('/logout', async (c) => {
  const token = getCookie(c, 'session_token')
    || c.req.header('Authorization')?.replace('Bearer ', '');

  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
  }

  deleteCookie(c, 'session_token');
  return c.json({ success: true, message: 'Logout berhasil' });
});
