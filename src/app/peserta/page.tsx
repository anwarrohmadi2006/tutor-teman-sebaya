'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, CreditCard, Clock, ArrowRight } from 'lucide-react'
import StatsCard from '@/components/dashboard/StatsCard'
import Spinner from '@/components/ui/Spinner'

interface Enrollment {
  id: string
  paymentStatus: string
  createdAt: string
  kelas: {
    id: string
    nama: string
    jadwal: string
    mataKuliah: { nama: string }
    tutor: { name: string }
  }
}

export default function PesertaDashboard() {
  const { data: session } = useSession()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEnrollments()
  }, [])

  const fetchEnrollments = async () => {
    try {
      const res = await fetch('/api/kelas')
      const data = await res.json()
      setEnrollments(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const paidCount = enrollments.filter(e => e.paymentStatus === 'PAID').length
  const pendingCount = enrollments.filter(e => e.paymentStatus === 'PENDING').length

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Halo, {session?.user?.name}! 👋
        </h2>
        <p className="text-gray-500 mt-1">Selamat datang di dashboard kamu</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          title="Kelas Diikuti"
          value={enrollments.length}
          icon={BookOpen}
        />
        <StatsCard
          title="Sudah Dibayar"
          value={paidCount}
          icon={CreditCard}
          changeType="positive"
        />
        <StatsCard
          title="Menunggu Bayar"
          value={pendingCount}
          icon={Clock}
          change={pendingCount > 0 ? 'Perlu segera dibayar' : undefined}
          changeType={pendingCount > 0 ? 'negative' : 'neutral'}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Kelas Terbaru</h3>
          <Link
            href="/peserta/kelas"
            className="text-sm text-royal-800 font-medium hover:text-royal-600 flex items-center gap-1"
          >
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">Kamu belum mendaftar di kelas manapun</p>
            <Link
              href="/kelas"
              className="inline-flex items-center gap-2 bg-royal-800 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-royal-900"
            >
              Jelajahi Kelas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {enrollments.slice(0, 5).map((e) => (
              <Link
                key={e.id}
                href={`/kelas/${e.kelas.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{e.kelas.nama}</p>
                  <p className="text-sm text-gray-500">{e.kelas.mataKuliah.nama} · {e.kelas.tutor.name}</p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    e.paymentStatus === 'PAID'
                      ? 'bg-green-100 text-green-800'
                      : e.paymentStatus === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {e.paymentStatus === 'PAID' ? 'Lunas' : e.paymentStatus === 'PENDING' ? 'Menunggu' : e.paymentStatus}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
