// ==================== ROLES ====================
export const ROLES = {
  ADMIN: 'admin',
  TUTOR: 'tutor',
  PESESTA: 'peserta',
} as const;

// ==================== PAYMENT STATUS ====================
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
} as const;

// ==================== ENROLLMENT STATUS ====================
export const ENROLLMENT_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
} as const;

// ==================== ACCESS STATUS ====================
export const ACCESS_STATUS = {
  LOCKED: 'locked',
  GRANTED: 'granted',
  REVOKED: 'revoked',
} as const;

// ==================== CLASS STATUS ====================
export const CLASS_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

// ==================== MATERIAL TYPES ====================
export const MATERIAL_TYPES = {
  PDF: 'pdf',
  LINK: 'link',
  DOCUMENT: 'document',
  EXTERNAL_URL: 'external_url',
  INTERNAL: 'internal',
} as const;

// ==================== MATERIAL ACCESS ====================
export const MATERIAL_ACCESS = {
  FREE: 'free',
  PAID: 'paid',
  DISABLED: 'disabled',
} as const;

// ==================== API ROUTES ====================
export const API_ROUTES = {
  // Auth
  AUTH_GOOGLE: '/auth/google',
  AUTH_CALLBACK: '/auth/callback',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_ME: '/auth/me',

  // Users
  USERS: '/api/users',
  USERS_ME: '/api/users/me',

  // Classes
  CLASSES: '/api/classes',
  CLASS_BY_ID: '/api/classes/:id',
  CLASS_BY_SLUG: '/api/classes/slug/:slug',

  // Subjects
  SUBJECTS: '/api/subjects',
  SUBJECT_BY_ID: '/api/subjects/:id',

  // Tutors
  TUTORS: '/api/tutors',
  TUTOR_BY_ID: '/api/tutors/:id',

  // Enrollments
  ENROLLMENTS: '/api/enrollments',
  MY_ENROLLMENTS: '/api/enrollments/my',

  // Payments
  PAYMENTS: '/api/payments',
  PAYMENT_CREATE: '/api/payments/create',
  PAYMENT_WEBHOOK: '/api/payments/webhook',
  MY_PAYMENTS: '/api/payments/my',

  // Materials
  MATERIALS: '/api/materials',
  CLASS_MATERIALS: '/api/classes/:classId/materials',

  // Summaries
  SUMMARIES: '/api/summaries',
  CLASS_SUMMARIES: '/api/classes/:classId/summaries',

  // Dashboard
  ADMIN_DASHBOARD: '/api/admin/dashboard',
  TUTOR_DASHBOARD: '/api/tutor/dashboard',
  PESERTA_DASHBOARD: '/api/peserta/dashboard',

  // Settings
  SETTINGS: '/api/settings',

  // Audit
  AUDIT_LOGS: '/api/audit-logs',
} as const;

// ==================== HTTP STATUS ====================
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY: 429,
  SERVER_ERROR: 500,
} as const;

// ==================== ERROR MESSAGES ====================
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Anda harus login untuk mengakses resource ini',
  FORBIDDEN: 'Anda tidak memiliki izin untuk mengakses resource ini',
  NOT_FOUND: 'Resource tidak ditemukan',
  VALIDATION: 'Data yang dikirim tidak valid',
  PAYMENT_REQUIRED: 'Anda harus membayar untuk mengakses materi ini',
  RATE_LIMIT: 'Terlalu banyak permintaan, coba lagi nanti',
  SERVER_ERROR: 'Terjadi kesalahan pada server',
  CLASS_NOT_PUBLISHED: 'Kelas belum dipublikasikan',
  CLASS_FULL: 'Kelas sudah penuh',
  ALREADY_ENROLLED: 'Anda sudah terdaftar di kelas ini',
  PAYMENT_FAILED: 'Pembayaran gagal',
} as const;
