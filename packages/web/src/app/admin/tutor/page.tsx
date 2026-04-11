'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { tutorsApi, subjectsApi } from '@/lib/api';

interface Tutor {
  id: string;
  name: string;
  email: string;
  photo: string | null;
  bio: string | null;
  is_active: boolean;
  subjects: { id: string; name: string }[];
}

export default function AdminTutorPage() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ name: '', email: '', bio: '', subject_ids: [] as string[] });

  const load = () => {
    setLoading(true);
    tutorsApi.list(false).then((res) => {
      if (res.success && res.data) setTutors(res.data as Tutor[]);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    subjectsApi.list().then((res) => {
      if (res.success && res.data) setSubjects(res.data as { id: string; name: string }[]);
    });
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.email) return alert('Nama dan email wajib diisi');
    const res = await tutorsApi.create(form);
    if (res.success) {
      setShowForm(false);
      setForm({ name: '', email: '', bio: '', subject_ids: [] });
      load();
    } else {
      alert(res.error);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    await tutorsApi.update(id, { is_active: !current });
    load();
  };

  return (
    <DashboardLayout role="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Tutor</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 text-sm font-medium">
          {showForm ? 'Tutup Form' : '+ Tambah Tutor'}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Tambah Tutor Baru</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama *</label>
              <input type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm" rows={3} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mata Kuliah</label>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <button key={s.id}
                    onClick={() => {
                      const ids = form.subject_ids.includes(s.id)
                        ? form.subject_ids.filter((id) => id !== s.id)
                        : [...form.subject_ids, s.id];
                      setForm({ ...form, subject_ids: ids });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm border ${
                      form.subject_ids.includes(s.id)
                        ? 'bg-primary-700 text-white border-primary-700'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}>
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={handleCreate}
            className="mt-4 bg-primary-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-800">
            Simpan
          </button>
        </div>
      )}

      {/* Tutor List */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Tutor</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Mata Kuliah</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}><td colSpan={4} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              ))
            ) : tutors.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">Belum ada tutor</td></tr>
            ) : (
              tutors.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {t.photo ? (
                        <img src={t.photo} alt="" className="w-10 h-10 rounded-full" />
                      ) : (
                        <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                          {t.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {t.subjects?.map((s) => (
                        <span key={s.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${t.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                      {t.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => toggleActive(t.id, t.is_active)}
                      className={`text-sm ${t.is_active ? 'text-red-600' : 'text-green-600'} hover:underline`}>
                      {t.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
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
