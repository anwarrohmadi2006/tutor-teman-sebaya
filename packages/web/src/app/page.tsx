'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { classesApi } from '@/lib/api';
import { formatCurrency, formatDate, formatTime } from '@/lib/format';

interface ClassItem {
  id: string;
  slug: string;
  name: string;
  subject_name: string;
  tutor_name: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  htm: number;
  capacity: number;
  status: string;
}

export default function HomePage() {
  const { user, login, loading } = useAuth();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);

  useEffect(() => {
    classesApi.list({ limit: 6 }).then((res) => {
      if (res.success && res.data) {
        setClasses((res.data as { items: ClassItem[] }).items || []);
      }
      setLoadingClasses(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">TTS</span>
              </div>
              <span className="font-bold text-lg text-gray-900">Tutor Teman Sebaya</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/kelas" className="text-gray-600 hover:text-primary-700 transition-colors">
                Katalog Kelas
              </Link>
              {loading ? (
                <div className="w-20 h-8 bg-gray-100 rounded animate-pulse" />
              ) : user ? (
                <Link
                  href={user.role === 'admin' ? '/admin' : user.role === 'tutor' ? '/tutor' : '/peserta'}
                  className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors"
                >
                  Dashboard
                </Link>
              ) : (
                <button
                  onClick={login}
                  className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors"
                >
                  Login dengan Google
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Belajar Bareng,
              <br />
              <span className="text-accent-400">Lulus Bareng</span>
            </h1>
            <p className="text-lg text-primary-100 mb-8 leading-relaxed">
              Platform kelas tutor teman sebaya untuk mahasiswa. Akses materi, rangkuman,
              dan sesi live dengan tutor berpengalaman di mata kuliahmu.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/kelas"
                className="bg-accent-500 text-gray-900 font-semibold px-6 py-3 rounded-lg hover:bg-accent-400 transition-colors text-center"
              >
                Lihat Katalog Kelas
              </Link>
              {!user && (
                <button
                  onClick={login}
                  className="border border-white/30 text-white px-6 py-3 rounded-lg hover:bg-white/10 transition-colors"
                >
                  Login Sekarang
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary-700">50+</div>
              <div className="text-gray-500 text-sm mt-1">Kelas Tersedia</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-700">20+</div>
              <div className="text-gray-500 text-sm mt-1">Tutor Aktif</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-700">500+</div>
              <div className="text-gray-500 text-sm mt-1">Peserta Terdaftar</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-700">15+</div>
              <div className="text-gray-500 text-sm mt-1">Mata Kuliah</div>
            </div>
          </div>
        </div>
      </section>

      {/* Kelas Terbaru */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Kelas Terbaru</h2>
            <p className="text-gray-500 mt-1">Kelas yang baru ditambahkan</p>
          </div>
          <Link href="/kelas" className="text-primary-700 hover:text-primary-800 font-medium">
            Lihat Semua →
          </Link>
        </div>

        {loadingClasses ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-full mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : classes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Belum ada kelas tersedia. Cek kembali nanti!
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <Link
                key={cls.id}
                href={`/kelas/${cls.slug}`}
                className="bg-white rounded-xl border border-gray-100 p-6 card-hover block"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-primary-50 text-primary-700 text-xs font-medium px-2.5 py-1 rounded-full">
                    {cls.subject_name}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{cls.name}</h3>
                {cls.description && (
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">{cls.description}</p>
                )}
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span>👨‍🏫</span>
                    <span>{cls.tutor_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>📅</span>
                    <span>{formatDate(cls.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🕐</span>
                    <span>{formatTime(cls.start_time)} - {formatTime(cls.end_time)}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="font-bold text-primary-700">
                    {cls.htm === 0 ? 'Gratis' : formatCurrency(cls.htm)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {cls.status === 'published' ? 'Pendaftaran dibuka' : 'Segera hadir'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Fitur */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">Kenapa Tutor Teman Sebaya?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: '📚', title: 'Materi Lengkap', desc: 'Akses materi perkuliahan, rangkuman, dan catatan dari tutor berpengalaman' },
              { icon: '🎥', title: 'Sesi Live', desc: 'Join sesi Google Meet langsung dengan tutor untuk tanya jawab real-time' },
              { icon: '💰', title: 'Harga Terjangkau', desc: 'HTM disesuaikan untuk mahasiswa dengan kualitas pengajaran terbaik' },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 text-center border border-gray-100">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">TTS</span>
              </div>
              <span className="font-bold text-white">Tutor Teman Sebaya</span>
            </div>
            <p className="text-sm">© 2026 Tutor Teman Sebaya. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
