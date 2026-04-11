'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) {
      setError('Code tidak ditemukan');
      return;
    }

    authApi.callback(code).then(async (res) => {
      if (res.success) {
        await refresh();
        const data = res.data as { user?: { role?: string } };
        const role = data?.user?.role;
        if (role === 'admin') router.push('/admin');
        else if (role === 'tutor') router.push('/tutor');
        else router.push('/peserta');
      } else {
        setError(res.error || 'Login gagal');
      }
    });
  }, [searchParams, refresh, router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Login Gagal</h2>
          <p className="text-gray-500 mb-4">{error}</p>
          <a href="/" className="text-primary-700 hover:underline">Kembali ke beranda</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600">Memproses login...</p>
      </div>
    </div>
  );
}
