'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { enrollmentsApi } from '@/lib/api';
import { formatCurrency, formatDate, formatTime, getStatusBadge } from '@/lib/format';

interface MyEnrollment {
  id: string;
  class_id: string;
  class_slug: string;
  class_name: string;
  subject_name: string;
  tutor_name: string;
  date: string;
  start_time: string;
  end_time: string;
  htm: number;
  status: string;
  access_status: string;
  payment_status: string;
  payment_amount: number;
}

export default function PesertaDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<MyEnrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentsApi.my().then((res) => {
      if (res.success && res.data) setEnrollments(res.data as MyEnrollment[]);
      setLoading(false);
    });
  }, []);

  const activeClasses = enrollments.filter((e) => e.status === 'active');
  const pendingClasses = enrollments.filter((e) => e.status === 'pending');

  return (
    <DashboardLayout role="peserta">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Peserta</h1>
        <p className="text-gray-500 mt-1">Selamat datang, {user?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-green-600">{activeClasses.length}</div>
          <div className="text-sm text-gray-500">Kelas Aktif</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-yellow-600">{pendingClasses.length}</div>
          <div className="text-sm text-gray-500">Menunggu Bayar</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-primary-700">{enrollments.length}</div>
          <div className="text-sm text-gray-500">Total Terdaftar</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-8">
        <Link href="/kelas"
          className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors text-sm font-medium">
          🔍 Cari Kelas Baru
        </Link>
        <Link href="/peserta/transaksi"
          className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
          💳 Lihat Transaksi
        </Link>
      </div>

      {/* My Classes */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Kelas Saya</h2>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📚</div>
            <p className="text-gray-500 mb-4">Kamu belum terdaftar di kelas manapun</p>
            <Link href="/kelas"
              className="text-primary-700 hover:underline font-medium">
              Jelajahi Katalog Kelas →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {enrollments.map((e) => {
              const statusBadge = getStatusBadge(e.status);
              const accessBadge = getStatusBadge(e.access_status);
              return (
                <div key={e.id} className="p-5 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-primary-50 text-primary-700 text-xs font-medium px-2 py-0.5 rounded">
                          {e.subject_name}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusBadge.className}`}>
                          {statusBadge.label}
                        </span>
                        {e.access_status === 'granted' && (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${accessBadge.className}`}>
                            Akses Diberikan
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900">{e.class_name}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        👨‍🏫 {e.tutor_name} · 📅 {formatDate(e.date)} · 🕐 {formatTime(e.start_time)} - {formatTime(e.end_time)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 ml-4">
                      <span className="font-bold text-primary-700">{formatCurrency(e.htm)}</span>

                      {e.status === 'pending' && (
                        <Link href={`/checkout/${e.id}`}
                          className="text-sm bg-primary-700 text-white px-3 py-1.5 rounded-lg hover:bg-primary-800">
                          Bayar
                        </Link>
                      )}

                      {e.status === 'active' && e.access_status === 'granted' && (
                        <Link href={`/kelas/${e.class_slug}`}
                          className="text-sm text-primary-700 hover:underline">
                          Buka Kelas →
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Access Info */}
                  {e.access_status === 'granted' && (
                    <div className="mt-3 flex gap-3">
                      <button className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100">
                        📚 Materi
                      </button>
                      <button className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100">
                        📝 Rangkuman
                      </button>
                      <button className="text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg hover:bg-purple-100">
                        🎥 Join Meet
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
