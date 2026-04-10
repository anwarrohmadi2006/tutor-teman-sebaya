'use client'

import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import LoginForm from '@/components/forms/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="p-4 sm:p-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="bg-royal-800 p-2 rounded-lg">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-royal-800">Tutor Teman Sebaya</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Masuk</h1>
              <p className="text-gray-500 mt-2">Selamat datang kembali!</p>
            </div>

            <LoginForm />

            <div className="mt-6 text-center space-y-3">
              <Link
                href="/reset-password"
                className="text-sm text-royal-800 hover:text-royal-600 font-medium"
              >
                Lupa password?
              </Link>
              <p className="text-sm text-gray-500">
                Belum punya akun?{' '}
                <Link href="/register" className="text-royal-800 font-semibold hover:text-royal-600">
                  Daftar sekarang
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
