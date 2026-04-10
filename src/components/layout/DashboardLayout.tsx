'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import { Menu, X, BookOpen, LogOut } from 'lucide-react'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'

interface DashboardLayoutProps {
  children: React.ReactNode
  role: 'ADMIN' | 'TUTOR' | 'PESERTA'
  title: string
}

export default function DashboardLayout({ children, role, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: session } = useSession()

  const links = role === 'ADMIN'
    ? [
        { href: '/admin', label: 'Dashboard' },
        { href: '/admin/kelas', label: 'Kelola Kelas' },
        { href: '/admin/tutor', label: 'Tutor' },
        { href: '/admin/mata-kuliah', label: 'Mata Kuliah' },
        { href: '/admin/pembayaran', label: 'Pembayaran' },
        { href: '/admin/jadwal', label: 'Jadwal' },
      ]
    : role === 'TUTOR'
    ? [
        { href: '/tutor', label: 'Dashboard' },
        { href: '/tutor/kelas', label: 'Kelas Saya' },
        { href: '/tutor/jadwal', label: 'Jadwal' },
      ]
    : [
        { href: '/peserta', label: 'Dashboard' },
        { href: '/peserta/kelas', label: 'Kelas Saya' },
        { href: '/peserta/pembayaran', label: 'Pembayaran' },
        { href: '/peserta/profil', label: 'Profil' },
      ]

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={role} />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <Link href="/" className="flex items-center gap-2">
                <div className="bg-royal-800 p-2 rounded-lg">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-sm text-royal-800">TTS</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  {link.label}
                </Link>
              ))}
              <hr className="my-2" />
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </nav>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 hidden sm:block">
                {session?.user?.name}
              </span>
              <div className="h-8 w-8 bg-royal-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-royal-800">
                  {session?.user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
