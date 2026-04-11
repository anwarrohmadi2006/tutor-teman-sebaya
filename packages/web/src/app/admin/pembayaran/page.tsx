'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatDateShort, getStatusBadge } from '@/lib/format';

export default function AdminPembayaranPage() {
  const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    adminApi.payments({ page, limit: 20, status: statusFilter || undefined }).then((res) => {
      if (res.success && res.data) {
        const d = res.data as { items: Record<string, unknown>[]; total_pages: number };
        setPayments(d.items || []);
        setTotalPages(d.total_pages || 1);
      }
      setLoading(false);
    });
  }, [page, statusFilter]);

  return (
    <DashboardLayout role="admin">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manajemen Pembayaran</h1>

      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <select value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm">
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Dibayar</option>
          <option value="failed">Gagal</option>
          <option value="expired">Kadaluarsa</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Order ID</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">User</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Kelas</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Jumlah</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : payments.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400">Belum ada pembayaran</td></tr>
            ) : (
              payments.map((p) => {
                const badge = getStatusBadge(p.status as string);
                return (
                  <tr key={p.id as string} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-mono text-gray-600">{(p.midtrans_order_id as string)?.slice(0, 20)}...</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{p.user_name as string}</p>
                      <p className="text-xs text-gray-500">{p.user_email as string}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{p.class_name as string}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatCurrency(p.amount as number)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${badge.className}`}>{badge.label}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDateShort(p.created_at as string)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`px-3 py-1.5 rounded text-sm ${p === page ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200'}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
