'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Users, Calendar } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { formatDateShort, getKelasStatusLabel } from '@/lib/utils'

interface Kelas {
  id: string
  nama: string
  jadwal: string
  durasi: number
  status: string
  kuota: number
  mataKuliah: { nama: string; kode: string | null }
  tutor: { name: string }
  _count: { enrollments: number }
}

export default function TutorKelasPage() {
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
      const tutorKelas = data.filter((k: any) => k.tutor.id === (session?.user as any)?.id)
      setKelas(tutorKelas)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Kelas Saya</h2>
        <p className="text-gray-500 mt-1">Kelola semua kelas yang kamu ampu</p>
      </div>

      {kelas.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Kelas</h3>
          <p className="text-gray-500">Kamu belum memiliki kelas yang diampu</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kelas.map((k) => (
            <Link
              key={k.id}
              href={`/tutor/kelas/${k.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-royal-200 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="bg-royal-50 px-2 py-0.5 rounded text-xs font-medium text-royal-800">
                  {k.mataKuliah.kode || 'MK'}
                </div>
                <Badge
                  variant={
                    k.status === 'PUBLISHED' ? 'success' :
                    k.status === 'DRAFT' ? 'warning' : 'danger'
                  }
                >
                  {getKelasStatusLabel(k.status)}
                </Badge>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{k.nama}</h3>
              <p className="text-sm text-gray-500 mb-3">{k.mataKuliah.nama}</p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDateShort(k.jadwal)}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {k._count.enrollments}/{k.kuota} peserta
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
