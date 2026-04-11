-- ============================================
-- SEED DATA - Tutor Teman Sebaya
-- ============================================

-- ==================== ADMIN USER ====================
INSERT OR IGNORE INTO users (id, name, email, role, is_active, created_at, updated_at)
VALUES ('admin-001', 'Admin TTS', 'admin@tutor-teman-sebaya.com', 'admin', 1, datetime('now'), datetime('now'));

-- ==================== DEFAULT SETTINGS ====================
INSERT OR IGNORE INTO settings (id, key, value, description, updated_at)
VALUES 
  ('setting-001', 'site_name', 'Tutor Teman Sebaya', 'Nama aplikasi', datetime('now')),
  ('setting-002', 'default_currency', 'IDR', 'Mata uang default', datetime('now')),
  ('setting-003', 'max_class_capacity', '100', 'Kapasitas maksimal kelas', datetime('now')),
  ('setting-004', 'enable_registration', 'true', 'Izinkan registrasi baru', datetime('now')),
  ('setting-005', 'payment_expiry_minutes', '60', 'Batas waktu pembayaran (menit)', datetime('now'));
