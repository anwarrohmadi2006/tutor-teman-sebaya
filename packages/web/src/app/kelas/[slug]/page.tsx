'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { classesApi, enrollmentsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatCurrency, formatDate, formatTime, getStatusBadge } from '@/lib/format';

export default function KelasDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user, login } = useAuth();
  const [cls, setCls] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (slug) {
      classesApi.getBySlug(slug as string).then((res) => {
        if (res.success && res.data) setCls(res.data as Record<string, unknown>);
        setLoading(false);
      });
    }
  }, [slug]);

  const handleEnroll = async () => {
    if (!user) { login(); return; }
    setEnrolling(true);
    const res = await enrollmentsApi.create(cls!.id as string);
    if (res.success) {
      const data = res.data as { id: string };
      router.push(`/checkout/${data.id}`);
    } else {
      alert(res.error || 'Gagal mendaftar');
    }
    setEnrolling(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!cls) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Kelas Tidak Ditemukan</h2>
          <Link href="/kelas" className="text-primary-700 hover:underline">Kembali ke katalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <Link href="/kelas" className="text-primary-700 hover:underline text-sm">← Kembali ke Katalog</Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <span className="bg-primary-50 text-primary-700 text-xs font-medium px-2.5 py-1 rounded-full">
                {cls.subject_name as string}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 mt-3 mb-4">{cls.name as string}</h1>
              {cls.description && (
                <p className="text-gray-600 leading-relaxed">{cls.description as string}</p>
              )}
            </div>

            {/* Tutor Info */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Tentang Tutor</h2>
              <div className="flex items-center gap-4">
                {cls.tutor_photo ? (
                  <img src={cls.tutor_photo as string} alt="" className="w-12 h-12 rounded-full" />
                ) : (
                  <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                    {(cls.tutor_name as string)?.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900">{cls.tutor_name as string}</p>
                  {cls.tutor_bio && <p className="text-sm text-gray-500 mt-1">{cls.tutor_bio as string}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Booking */}
          <div>
            <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-8">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 mb-1">Harga Tiket Masuk</p>
                <p className="text-3xl font-bold text-primary-700">
                  {(cls.htm as number) === 0 ? 'Gratis' : formatCurrency(cls.htm as number)}
                </p>
              </div>

              <div className="space-y-3 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">📅 Tanggal</span>
                  <span className="font-medium">{formatDate(cls.date as string)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">🕐 Waktu</span>
                  <span className="font-medium">{formatTime(cls.start_time as string)} - {formatTime(cls.end_time as string)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">⏱️ Durasi</span>
                  <span className="font-medium">{cls.duration_minutes as string} menit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">👥 Kapasitas</span>
                  <span className="font-medium">{cls.capacity as string} orang</span>
                </div>
              </div>

              <button
                onClick={handleEnroll}
                disabled={enrolling || cls.status !== 'published'}
                className="w-full bg-primary-700 text-white py-3 rounded-lg font-medium hover:bg-primary-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {enrolling ? 'Memproses...' : cls.status !== 'published' ? 'Belum Dibuka' : 'Daftar Sekarang'}
              </button>

              {!user && (
                <p className="text-xs text-gray-400 text-center mt-3">
                  Kamu akan diminta login terlebih dahulu
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
