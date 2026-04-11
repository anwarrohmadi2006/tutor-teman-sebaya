'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: 'admin' | 'tutor' | 'peserta';
}

const navItems = {
  admin: [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/kelas', label: 'Manajemen Kelas', icon: '📚' },
    { href: '/admin/tutor', label: 'Manajemen Tutor', icon: '👨‍🏫' },
    { href: '/admin/mata-kuliah', label: 'Mata Kuliah', icon: '📖' },
    { href: '/admin/pembayaran', label: 'Pembayaran', icon: '💰' },
    { href: '/admin/peserta', label: 'Peserta', icon: '👥' },
    { href: '/admin/pengaturan', label: 'Pengaturan', icon: '⚙️' },
  ],
  tutor: [
    { href: '/tutor', label: 'Dashboard', icon: '📊' },
    { href: '/tutor/kelas', label: 'Kelas Saya', icon: '📚' },
    { href: '/tutor/jadwal', label: 'Jadwal', icon: '📅' },
  ],
  peserta: [
    { href: '/peserta', label: 'Dashboard', icon: '📊' },
    { href: '/peserta/kelas', label: 'Kelas Saya', icon: '📚' },
    { href: '/peserta/transaksi', label: 'Transaksi', icon: '💳' },
    { href: '/kelas', label: 'Cari Kelas', icon: '🔍' },
  ],
};

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const items = navItems[role];

  useEffect(() => {
    if (!loading && (!user || (role === 'admin' && user.role !== 'admin'))) {
      router.push('/auth/login');
    }
  }, [user, loading, role, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">TTS</span>
            </div>
            <span className="font-bold text-gray-900">Tutor Teman Sebaya</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-medium text-sm">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-gray-500 hover:text-red-600 px-2 py-1 rounded transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
