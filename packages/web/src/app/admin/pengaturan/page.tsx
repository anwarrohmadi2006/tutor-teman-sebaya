'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { settingsApi } from '@/lib/api';

export default function AdminPengaturanPage() {
  const [settings, setSettings] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [editKey, setEditKey] = useState('');
  const [editValue, setEditValue] = useState('');

  const load = () => {
    setLoading(true);
    settingsApi.list().then((res) => {
      if (res.success && res.data) setSettings(res.data as Record<string, unknown>[]);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (key: string) => {
    await settingsApi.update(key, { value: editValue });
    setEditKey('');
    load();
  };

  return (
    <DashboardLayout role="admin">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pengaturan</h1>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Key</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Value</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Deskripsi</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}><td colSpan={4} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : (
              settings.map((s) => (
                <tr key={s.key as string} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">{s.key as string}</td>
                  <td className="px-6 py-4">
                    {editKey === s.key ? (
                      <input type="text" value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="border border-primary-300 rounded px-3 py-1 text-sm w-full" />
                    ) : (
                      <span className="text-sm text-gray-600">{s.value as string}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{(s.description as string) || '-'}</td>
                  <td className="px-6 py-4 text-right">
                    {editKey === s.key ? (
                      <div className="space-x-2">
                        <button onClick={() => handleSave(s.key as string)}
                          className="text-sm text-green-600 hover:underline">Simpan</button>
                        <button onClick={() => setEditKey('')}
                          className="text-sm text-gray-500 hover:underline">Batal</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditKey(s.key as string); setEditValue(s.value as string); }}
                        className="text-sm text-primary-700 hover:underline">Edit</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
