'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { classesApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusBadge } from '@/lib/format';
import Link from 'next/link';

export default function AdminKelasPage() {
  const [classes, setClasses] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const loadClasses = () => {
    setLoading(true);
    classesApi.list({ page, limit: 20, status: statusFilter || undefined }).then((res) => {
      if (res.success && res.data) {
        const d = res.data as { items: Record<string, unknown>[]; total_pages: number };
        setClasses(d.items || []);
        setTotalPages(d.total_pages || 1);
      }
      setLoading(false);
    });
  };

  useEffect(() => { loadClasses(); }, [page, statusFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin mengarsipkan kelas ini?')) return;
    await classesApi.delete(id);
    loadClasses();
  };

  return (
    <DashboardLayout role="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Kelas</h1>
        <Link href="/admin/kelas/baru"
          className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 text-sm font-medium">
          + Tambah Kelas
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex gap-4">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
        >
          <option value="">Semua Status</option>
          <option value="published">Dipublikasi</option>
          <option value="draft">Draft</option>
          <option value="archived">Diarsipkan</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Nama Kelas</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Mata Kuliah</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Tanggal</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">HTM</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="px-6 py-4">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : classes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                  Belum ada kelas
                </td>
              </tr>
            ) : (
              classes.map((cls) => {
                const badge = getStatusBadge(cls.status as string);
                return (
                  <tr key={cls.id as string} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{cls.name as string}</p>
                      <p className="text-xs text-gray-500">{cls.slug as string}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{cls.subject_name as string}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(cls.date as string)}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatCurrency(cls.htm as number)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${badge.className}`}>{badge.label}</span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link href={`/admin/kelas/${cls.id}`}
                        className="text-primary-700 hover:underline text-sm">Edit</Link>
                      <button onClick={() => handleDelete(cls.id as string)}
                        className="text-red-600 hover:underline text-sm">Arsipkan</button>
                    </td>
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
