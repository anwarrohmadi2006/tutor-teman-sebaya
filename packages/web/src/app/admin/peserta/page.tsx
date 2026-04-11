'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { usersApi, adminApi } from '@/lib/api';

export default function AdminPesertaPage() {
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = () => {
    setLoading(true);
    usersApi.list({ page, limit: 20 }).then((res) => {
      if (res.success && res.data) {
        const d = res.data as { items: Record<string, unknown>[]; total_pages: number };
        setUsers(d.items || []);
        setTotalPages(d.total_pages || 1);
      }
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [page]);

  const toggleActive = async (id: string) => {
    await adminApi.toggleUser(id);
    load();
  };

  const changeRole = async (id: string, role: string) => {
    await adminApi.updateUserRole(id, role);
    load();
  };

  return (
    <DashboardLayout role="admin">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manajemen Pengguna</h1>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">User</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Role</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={4} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : (
              users.map((u) => (
                <tr key={u.id as string} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img src={u.avatar as string} alt="" className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-bold">
                          {(u.name as string)?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.name as string}</p>
                        <p className="text-xs text-gray-500">{u.email as string}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select value={u.role as string}
                      onChange={(e) => changeRole(u.id as string, e.target.value)}
                      className="border border-gray-200 rounded px-2 py-1 text-xs">
                      <option value="peserta">Peserta</option>
                      <option value="tutor">Tutor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${(u.is_active as boolean) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {(u.is_active as boolean) ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => toggleActive(u.id as string)}
                      className={`text-sm ${(u.is_active as boolean) ? 'text-red-600' : 'text-green-600'} hover:underline`}>
                      {(u.is_active as boolean) ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))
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
