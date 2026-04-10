'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Users, GraduationCap, CreditCard, ArrowRight } from 'lucide-react'
import StatsCard from '@/components/dashboard/StatsCard'
import Spinner from '@/components/ui/Spinner'
import { formatCurrency } from '@/lib/utils'

interface Stats {
  totalKelas: number
  totalPeserta: number
  totalTutor: number
  totalPendapatan: number
  kelasBulanIni: number
  pesertaBulanIni: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats')
      const data = await res.json()
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !stats) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Ringkasan</h2>
        <p className="text-gray-500 mt-1">Statistik platform Tutor Teman Sebaya</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Kelas"
          value={stats.totalKelas}
          icon={BookOpen}
          change={`${stats.kelasBulanIni} bulan ini`}
          changeType="positive"
        />
        <StatsCard
          title="Total Peserta"
          value={stats.totalPeserta}
          icon={Users}
          change={`${stats.pesertaBulanIni} bulan ini`}
          changeType="positive"
        />
        <StatsCard
          title="Total Tutor"
          value={stats.totalTutor}
          icon={GraduationCap}
        />
        <StatsCard
          title="Total Pendapatan"
          value={formatCurrency(stats.totalPendapatan)}
          icon={CreditCard}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/kelas"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md hover:border-royal-200 transition-all"
        >
          <BookOpen className="h-8 w-8 text-royal-800 mb-3" />
          <h3 className="font-semibold text-gray-900">Kelola Kelas</h3>
          <p className="text-sm text-gray-500 mt-1">Tambah, edit, dan kelola kelas</p>
          <div className="mt-4 flex items-center gap-1 text-royal-800 text-sm font-medium">
            Buka <ArrowRight className="h-4 w-4" />
          </div>
        </Link>

        <Link
          href="/admin/tutor"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md hover:border-royal-200 transition-all"
        >
          <Users className="h-8 w-8 text-royal-800 mb-3" />
          <h3 className="font-semibold text-gray-900">Kelola Tutor</h3>
          <p className="text-sm text-gray-500 mt-1">Tambah dan kelola tutor</p>
          <div className="mt-4 flex items-center gap-1 text-royal-800 text-sm font-medium">
            Buka <ArrowRight className="h-4 w-4" />
          </div>
        </Link>

        <Link
          href="/admin/pembayaran"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md hover:border-royal-200 transition-all"
        >
          <CreditCard className="h-8 w-8 text-royal-800 mb-3" />
          <h3 className="font-semibold text-gray-900">Pembayaran</h3>
          <p className="text-sm text-gray-500 mt-1">Monitor transaksi dan pembayaran</p>
          <div className="mt-4 flex items-center gap-1 text-royal-800 text-sm font-medium">
            Buka <ArrowRight className="h-4 w-4" />
          </div>
        </Link>
      </div>
    </div>
  )
}
