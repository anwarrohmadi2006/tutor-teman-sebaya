'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { classesApi, subjectsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatCurrency, formatDate, formatTime } from '@/lib/format';

interface ClassItem {
  id: string;
  slug: string;
  name: string;
  subject_name: string;
  subject_id: string;
  tutor_name: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  htm: number;
  status: string;
}

interface Subject {
  id: string;
  name: string;
}

export default function KelasPage() {
  const { user, login } = useAuth();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    subjectsApi.list().then((res) => {
      if (res.success && res.data) setSubjects(res.data as Subject[]);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    classesApi.list({ page, limit: 12, subject: selectedSubject, search, status: 'published' }).then((res) => {
      if (res.success && res.data) {
        const d = res.data as { items: ClassItem[]; total_pages: number };
        setClasses(d.items || []);
        setTotalPages(d.total_pages || 1);
      }
      setLoading(false);
    });
  }, [page, selectedSubject, search]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">TTS</span>
              </div>
              <span className="font-bold text-lg text-gray-900">Katalog Kelas</span>
            </Link>
            {user ? (
              <Link href={user.role === 'admin' ? '/admin' : user.role === 'tutor' ? '/tutor' : '/peserta'}
                className="text-sm text-primary-700 hover:underline">
                Dashboard
              </Link>
            ) : (
              <button onClick={login} className="text-sm text-primary-700 hover:underline">Login</button>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Cari kelas..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <select
            value={selectedSubject}
            onChange={(e) => { setSelectedSubject(e.target.value); setPage(1); }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Semua Mata Kuliah</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Classes Grid */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-full mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : classes.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-lg font-medium">Tidak ada kelas ditemukan</p>
            <p className="text-sm mt-1">Coba ubah filter pencarian</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6">
              {classes.map((cls) => (
                <Link key={cls.id} href={`/kelas/${cls.slug}`}
                  className="bg-white rounded-xl border border-gray-100 p-6 card-hover block">
                  <span className="bg-primary-50 text-primary-700 text-xs font-medium px-2.5 py-1 rounded-full">
                    {cls.subject_name}
                  </span>
                  <h3 className="font-semibold text-gray-900 text-lg mt-3 mb-2">{cls.name}</h3>
                  {cls.description && (
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{cls.description}</p>
                  )}
                  <div className="space-y-1.5 text-sm text-gray-600">
                    <div>👨‍🏫 {cls.tutor_name}</div>
                    <div>📅 {formatDate(cls.date)}</div>
                    <div>🕐 {formatTime(cls.start_time)} - {formatTime(cls.end_time)}</div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <span className="font-bold text-primary-700">
                      {cls.htm === 0 ? 'Gratis' : formatCurrency(cls.htm)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${p === page ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
