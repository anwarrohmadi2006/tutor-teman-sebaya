'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  LayoutDashboard,
  BookOpen,
  Users,
  CreditCard,
  GraduationCap,
  Calendar,
  Settings,
  LogOut,
  FileText,
  PlusCircle,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  role: 'ADMIN' | 'TUTOR' | 'PESERTA'
}

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/kelas', label: 'Kelola Kelas', icon: BookOpen },
  { href: '/admin/kelas/tambah', label: 'Tambah Kelas', icon: PlusCircle },
  { href: '/admin/tutor', label: 'Kelola Tutor', icon: Users },
  { href: '/admin/mata-kuliah', label: 'Mata Kuliah', icon: GraduationCap },
  { href: '/admin/pembayaran', label: 'Pembayaran', icon: CreditCard },
  { href: '/admin/jadwal', label: 'Jadwal', icon: Calendar },
]

const tutorLinks = [
  { href: '/tutor', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tutor/kelas', label: 'Kelas Saya', icon: BookOpen },
  { href: '/tutor/jadwal', label: 'Jadwal', icon: Calendar },
]

const pesertaLinks = [
  { href: '/peserta', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/peserta/kelas', label: 'Kelas Saya', icon: BookOpen },
  { href: '/peserta/pembayaran', label: 'Pembayaran', icon: CreditCard },
  { href: '/peserta/profil', label: 'Profil', icon: User },
]

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const { data: session } = useSession()

  const links = role === 'ADMIN' ? adminLinks : role === 'TUTOR' ? tutorLinks : pesertaLinks
  const roleLabel = role === 'ADMIN' ? 'Administrator' : role === 'TUTOR' ? 'Tutor' : 'Peserta'

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen hidden lg:block">
      <div className="p-6 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-royal-800 p-2 rounded-lg">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm text-royal-800">Tutor Teman</div>
            <div className="font-bold text-sm text-royal-800">Sebaya</div>
          </div>
        </Link>
      </div>

      <div className="p-4">
        <div className="px-3 py-2 mb-4">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            {roleLabel}
          </p>
          <p className="text-sm font-medium text-gray-700 mt-1 truncate">
            {session?.user?.name}
          </p>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href ||
              (link.href !== `/${role === 'ADMIN' ? 'admin' : role === 'TUTOR' ? 'tutor' : 'peserta'}` && pathname.startsWith(link.href))
            const Icon = link.icon

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-royal-50 text-royal-800'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="absolute bottom-0 left-0 w-64 p-4 border-t border-gray-100">
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Keluar
        </button>
      </div>
    </aside>
  )
}
