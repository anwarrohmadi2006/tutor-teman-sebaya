'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Users, Clock, ArrowRight } from 'lucide-react'
import StatsCard from '@/components/dashboard/StatsCard'
import Spinner from '@/components/ui/Spinner'
import { formatDateShort } from '@/lib/utils'

interface Kelas {
  id: string
  nama: string
  jadwal: string
  status: string
  kuota: number
  mataKuliah: { nama: string }
  _count: { enrollments: number }
}

export default function TutorDashboard() {
  const { data: session } = useSession()
  const [kelas, setKelas] = useState<Kelas[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchKelas()
  }, [])

  const fetchKelas = async () => {
    try {
      const res = await fetch('/api/kelas')
      const data = await res.json()
      // Filter only tutor's own classes
      const tutorKelas = data.filter((k: any) => k.tutor.id === (session?.user as any)?.id)
      setKelas(tutorKelas)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const totalPeserta = kelas.reduce((sum, k) => sum + k._count.enrollments, 0)

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Halo, {session?.user?.name}! 👋
        </h2>
        <p className="text-gray-500 mt-1">Kelola kelas dan jadwal mengajar kamu</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Kelas Diampu" value={kelas.length} icon={BookOpen} />
        <StatsCard title="Total Peserta" value={totalPeserta} icon={Users} />
        <StatsCard
          title="Kelas Aktif"
          value={kelas.filter(k => k.status === 'PUBLISHED').length}
          icon={Clock}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Kelas Saya</h3>
          <Link
            href="/tutor/kelas"
            className="text-sm text-royal-800 font-medium hover:text-royal-600 flex items-center gap-1"
          >
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {kelas.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Belum ada kelas yang ditugaskan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {kelas.slice(0, 5).map((k) => (
              <Link
                key={k.id}
                href={`/tutor/kelas/${k.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{k.nama}</p>
                  <p className="text-sm text-gray-500">
                    {k.mataKuliah.nama} · {formatDateShort(k.jadwal)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{k._count.enrollments}/{k.kuota}</p>
                  <p className="text-xs text-gray-500">peserta</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
