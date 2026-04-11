'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { paymentsApi } from '@/lib/api';
import { formatCurrency, formatDateShort, getStatusBadge } from '@/lib/format';

export default function PesertaTransaksiPage() {
  const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentsApi.my().then((res) => {
      if (res.success && res.data) setPayments(res.data as Record<string, unknown>[]);
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout role="peserta">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Riwayat Transaksi</h1>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Kelas</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Jumlah</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}><td colSpan={4} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                  Belum ada transaksi
                </td>
              </tr>
            ) : (
              payments.map((p) => {
                const badge = getStatusBadge(p.status as string);
                return (
                  <tr key={p.id as string} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{p.class_name as string}</p>
                      <p className="text-xs text-gray-500">{p.subject_name as string}</p>
                    </td>
                    <td className="px-6 py-4 font-medium">{formatCurrency(p.amount as number)}</td>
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
    </DashboardLayout>
  );
}
