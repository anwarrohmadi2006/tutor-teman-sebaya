'use client'

import { BookOpen, Github, Mail } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-royal-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-white/10 p-2 rounded-lg">
                <BookOpen className="h-5 w-5 text-lime-400" />
              </div>
              <span className="font-bold text-lg">Tutor Teman Sebaya</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed max-w-md">
              Platform bimbingan belajar peer-to-peer yang menghubungkan mahasiswa
              untuk saling membantu dalam perkuliahan. Belajar bareng, lebih mudah!
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-gray-400">
              Menu
            </h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-300 hover:text-white text-sm transition-colors">Beranda</Link></li>
              <li><Link href="/kelas" className="text-gray-300 hover:text-white text-sm transition-colors">Kelas</Link></li>
              <li><Link href="/login" className="text-gray-300 hover:text-white text-sm transition-colors">Masuk</Link></li>
              <li><Link href="/register" className="text-gray-300 hover:text-white text-sm transition-colors">Daftar</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-gray-400">
              Kontak
            </h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-gray-300 text-sm">
                <Mail className="h-4 w-4" />
                info@tutortemansebaya.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} Tutor Teman Sebaya. HMPS Informatika.
            </p>
            <p className="text-gray-500 text-xs">
              Dibuat dengan ❤️ untuk mahasiswa
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
