import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { classRoutes } from './routes/classes';
import { subjectRoutes } from './routes/subjects';
import { tutorRoutes } from './routes/tutors';
import { enrollmentRoutes } from './routes/enrollments';
import { paymentRoutes } from './routes/payments';
import { materialRoutes } from './routes/materials';
import { summaryRoutes } from './routes/summaries';
import { adminRoutes } from './routes/admin';
import { settingsRoutes } from './routes/settings';
import { authMiddleware } from './middleware/auth';
import type { Env } from './types/env';

const app = new Hono<{ Bindings: Env }>();

// ==================== GLOBAL MIDDLEWARE ====================
app.use('*', logger());
app.use('*', cors({
  origin: (origin, c) => c.env.FRONTEND_URL || origin,
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ==================== HEALTH CHECK ====================
app.get('/', (c) => {
  return c.json({
    name: 'Tutor Teman Sebaya API',
    version: '0.1.0',
    status: 'running',
  });
});

app.get('/health', (c) => c.json({ status: 'ok' }));

// ==================== PUBLIC ROUTES ====================
app.route('/auth', authRoutes);

// ==================== PROTECTED ROUTES ====================
app.use('/api/*', authMiddleware);
app.route('/api/users', userRoutes);
app.route('/api/classes', classRoutes);
app.route('/api/subjects', subjectRoutes);
app.route('/api/tutors', tutorRoutes);
app.route('/api/enrollments', enrollmentRoutes);
app.route('/api/payments', paymentRoutes);
app.route('/api/materials', materialRoutes);
app.route('/api/summaries', summaryRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/settings', settingsRoutes);

// ==================== 404 ====================
app.notFound((c) => {
  return c.json({ success: false, error: 'Endpoint tidak ditemukan' }, 404);
});

// ==================== ERROR HANDLER ====================
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ success: false, error: 'Terjadi kesalahan pada server' }, 500);
});

export default app;
