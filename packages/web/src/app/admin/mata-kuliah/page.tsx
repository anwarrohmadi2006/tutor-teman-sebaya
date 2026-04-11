'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { subjectsApi } from '@/lib/api';

interface Subject {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  description: string | null;
  is_active: boolean;
}

export default function AdminMataKuliahPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', description: '' });

  const load = () => {
    setLoading(true);
    subjectsApi.list(false).then((res) => {
      if (res.success && res.data) setSubjects(res.data as Subject[]);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name) return alert('Nama mata kuliah wajib diisi');
    const res = await subjectsApi.create(form);
    if (res.success) {
      setShowForm(false);
      setForm({ name: '', category: '', description: '' });
      load();
    } else {
      alert(res.error);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    await subjectsApi.update(id, { is_active: !current });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus mata kuliah ini?')) return;
    await subjectsApi.delete(id);
    load();
  };

  return (
    <DashboardLayout role="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Mata Kuliah</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 text-sm font-medium">
          {showForm ? 'Tutup' : '+ Tambah'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama *</label>
              <input type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm"
                placeholder="Contoh: Algoritma dan Pemrograman" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <input type="text" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm"
                placeholder="Contoh: Informatika" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
              <input type="text" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm" />
            </div>
          </div>
          <button onClick={handleCreate}
            className="mt-4 bg-primary-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-800">
            Simpan
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Nama</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Slug</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Kategori</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}><td colSpan={5} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : subjects.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">Belum ada mata kuliah</td></tr>
            ) : (
              subjects.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{s.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">{s.slug}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{s.category || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${s.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                      {s.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => toggleActive(s.id, s.is_active)}
                      className={`text-sm ${s.is_active ? 'text-red-600' : 'text-green-600'} hover:underline`}>
                      {s.is_active ? 'Nonaktif' : 'Aktifkan'}
                    </button>
                    <button onClick={() => handleDelete(s.id)}
                      className="text-sm text-red-600 hover:underline">Hapus</button>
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
