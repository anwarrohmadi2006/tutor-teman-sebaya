'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { adminApi } from '@/lib/api';
import { formatCurrency, getStatusBadge, formatDateShort } from '@/lib/format';

interface DashboardStats {
  total_classes: number;
  total_users: number;
  total_tutors: number;
  total_payments: number;
  pending_payments: number;
  active_enrollments: number;
  total_revenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [enrollments, setEnrollments] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.dashboard().then((res) => {
      if (res.success && res.data) {
        const d = res.data as { stats: DashboardStats; recent_payments: Record<string, unknown>[]; recent_enrollments: Record<string, unknown>[] };
        setStats(d.stats);
        setPayments(d.recent_payments);
        setEnrollments(d.recent_enrollments);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Admin</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Kelas', value: stats?.total_classes, icon: '📚', color: 'bg-blue-50 text-blue-700' },
          { label: 'Total Peserta', value: stats?.total_users, icon: '👥', color: 'bg-green-50 text-green-700' },
          { label: 'Total Tutor', value: stats?.total_tutors, icon: '👨‍🏫', color: 'bg-purple-50 text-purple-700' },
          { label: 'Total Revenue', value: formatCurrency(stats?.total_revenue || 0), icon: '💰', color: 'bg-yellow-50 text-yellow-700' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${card.color}`}>
                {card.icon}
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            <div className="text-sm text-gray-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Pembayaran Terbaru</h2>
          {payments.length === 0 ? (
            <p className="text-gray-400 text-sm">Belum ada pembayaran</p>
          ) : (
            <div className="space-y-3">
              {payments.slice(0, 5).map((p) => {
                const badge = getStatusBadge(p.status as string);
                return (
                  <div key={p.id as string} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{p.user_name as string}</p>
                      <p className="text-xs text-gray-500">{p.class_name as string}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatCurrency(p.amount as number)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${badge.className}`}>{badge.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Enrollments */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Pendaftaran Terbaru</h2>
          {enrollments.length === 0 ? (
            <p className="text-gray-400 text-sm">Belum ada pendaftaran</p>
          ) : (
            <div className="space-y-3">
              {enrollments.slice(0, 5).map((e) => {
                const badge = getStatusBadge(e.status as string);
                return (
                  <div key={e.id as string} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{e.user_name as string}</p>
                      <p className="text-xs text-gray-500">{e.class_name as string}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${badge.className}`}>{badge.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
