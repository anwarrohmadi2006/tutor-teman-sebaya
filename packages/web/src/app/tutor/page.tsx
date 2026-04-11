'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { classesApi } from '@/lib/api';
import Link from 'next/link';
import { formatCurrency, formatDate, getStatusBadge } from '@/lib/format';

interface TutorClass {
  id: string;
  slug: string;
  name: string;
  subject_name: string;
  date: string;
  htm: number;
  status: string;
  capacity: number;
}

export default function TutorDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<TutorClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tutor sees all classes (we filter by tutor on backend)
    classesApi.list({ limit: 50 }).then((res) => {
      if (res.success && res.data) {
        setClasses((res.data as { items: TutorClass[] }).items || []);
      }
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout role="tutor">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Tutor</h1>
        <p className="text-gray-500 mt-1">Selamat datang, {user?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-primary-700">{classes.length}</div>
          <div className="text-sm text-gray-500">Total Kelas</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-green-600">
            {classes.filter((c) => c.status === 'published').length}
          </div>
          <div className="text-sm text-gray-500">Dipublikasi</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-2xl font-bold text-gray-400">
            {classes.filter((c) => c.status === 'draft').length}
          </div>
          <div className="text-sm text-gray-500">Draft</div>
        </div>
      </div>

      {/* Classes List */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Kelas Saya</h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : classes.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            Belum ada kelas yang diampu
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {classes.map((cls) => {
              const badge = getStatusBadge(cls.status);
              return (
                <div key={cls.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{cls.name}</p>
                    <p className="text-sm text-gray-500">{cls.subject_name} · {formatDate(cls.date)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${badge.className}`}>{badge.label}</span>
                    <span className="text-sm text-gray-600">{formatCurrency(cls.htm)}</span>
                    <Link href={`/tutor/kelas/${cls.id}`}
                      className="text-primary-700 hover:underline text-sm">
                      Detail
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
