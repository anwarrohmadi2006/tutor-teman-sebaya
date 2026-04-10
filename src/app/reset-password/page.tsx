'use client'

import Link from 'next/link'
import { BookOpen, ArrowLeft } from 'lucide-react'
import ResetPasswordForm from '@/components/forms/ResetPasswordForm'

export default function ResetPasswordPage() {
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
              <h1 className="text-2xl font-bold text-gray-900">Reset Password</h1>
              <p className="text-gray-500 mt-2">Masukkan email untuk menerima link reset</p>
            </div>

            <ResetPasswordForm />

            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-sm text-royal-800 font-medium hover:text-royal-600"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke halaman masuk
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
