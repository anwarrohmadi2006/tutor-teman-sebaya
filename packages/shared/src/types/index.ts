// ==================== ROLES ====================
export type UserRole = 'admin' | 'tutor' | 'peserta';

// ==================== USER ====================
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: UserRole;
  google_id: string | null;
  created_at: string;
  updated_at: string;
}

// ==================== TUTOR ====================
export interface Tutor {
  id: string;
  user_id: string;
  name: string;
  email: string;
  photo: string | null;
  bio: string | null;
  subjects: string[]; // subject IDs
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== SUBJECT ====================
export interface Subject {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== CLASS ====================
export type MaterialAccessType = 'free' | 'paid' | 'disabled';
export type ClassStatus = 'draft' | 'published' | 'archived';

export interface Class {
  id: string;
  subject_id: string;
  tutor_id: string;
  slug: string;
  name: string;
  subject_name: string;
  description: string | null;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  duration_minutes: number;
  htm: number; // harga tiket masuk
  capacity: number;
  is_active: boolean;
  status: ClassStatus;
  meet_link_private: string | null;
  material_access_type: MaterialAccessType;
  summary_access_type: MaterialAccessType;
  created_at: string;
  updated_at: string;
}

// ==================== ENROLLMENT ====================
export type EnrollmentStatus = 'pending' | 'active' | 'cancelled' | 'expired';
export type AccessStatus = 'locked' | 'granted' | 'revoked';

export interface Enrollment {
  id: string;
  user_id: string;
  class_id: string;
  payment_id: string | null;
  status: EnrollmentStatus;
  access_status: AccessStatus;
  created_at: string;
  updated_at: string;
}

// ==================== PAYMENT ====================
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'cancelled';

export interface Payment {
  id: string;
  user_id: string;
  class_id: string;
  enrollment_id: string;
  midtrans_order_id: string;
  midtrans_transaction_id: string | null;
  amount: number;
  status: PaymentStatus;
  payment_type: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

// ==================== MATERIAL ====================
export type MaterialType = 'pdf' | 'link' | 'document' | 'external_url' | 'internal';

export interface Material {
  id: string;
  class_id: string;
  title: string;
  type: MaterialType;
  file_key: string | null; // R2 key
  url: string | null;
  content: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== SUMMARY ====================
export interface Summary {
  id: string;
  class_id: string;
  title: string;
  content: string; // rich text / markdown
  learning_points: string | null; // JSON array
  faq: string | null; // JSON array
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== MEET LINK ====================
export interface MeetLink {
  id: string;
  class_id: string;
  meet_url: string;
  calendar_event_id: string | null;
  created_at: string;
  updated_at: string;
}

// ==================== CALENDAR EVENT ====================
export interface CalendarEvent {
  id: string;
  class_id: string;
  google_event_id: string | null;
  calendar_url: string | null;
  created_at: string;
  updated_at: string;
}

// ==================== SETTINGS ====================
export interface AppSettings {
  id: string;
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
}

// ==================== AUDIT LOG ====================
export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string | null; // JSON
  created_at: string;
}

// ==================== API RESPONSES ====================
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ==================== AUTH ====================
export interface AuthSession {
  user: User;
  token: string;
  expires_at: string;
}

export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  picture: string;
}
