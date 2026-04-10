'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { Calendar, Clock, MapPin } from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import { formatDate } from '@/lib/utils'

interface Kelas {
  id: string
  nama: string
  jadwal: string
  durasi: number
  meetLink: string | null
  mataKuliah: { nama: string }
  _count: { enrollments: number }
}

export default function TutorJadwalPage() {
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
      tutorKelas.sort((a: any, b: any) => new Date(a.jadwal).getTime() - new Date(b.jadwal).getTime())
      setKelas(tutorKelas)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  const now = new Date()
  const upcoming = kelas.filter(k => new Date(k.jadwal) >= now)
  const past = kelas.filter(k => new Date(k.jadwal) < now)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Jadwal Mengajar</h2>
        <p className="text-gray-500 mt-1">Lihat semua jadwal kelas yang kamu ampu</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-royal-600" />
          Jadwal Mendatang ({upcoming.length})
        </h3>

        {upcoming.length === 0 ? (
          <p className="text-gray-500 text-sm">Tidak ada jadwal mendatang</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((k) => (
              <div key={k.id} className="flex items-center justify-between p-4 bg-royal-50 rounded-lg border border-royal-100">
                <div>
                  <p className="font-medium text-gray-900">{k.nama}</p>
                  <p className="text-sm text-gray-500">{k.mataKuliah.nama}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(k.jadwal)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {k.durasi} menit
                    </span>
                  </div>
                </div>
                {k.meetLink && (
                  <a
                    href={k.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    Buka Meet
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-gray-400" />
            Jadwal Selesai ({past.length})
          </h3>
          <div className="space-y-2">
            {past.map((k) => (
              <div key={k.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-700">{k.nama}</p>
                  <p className="text-xs text-gray-500">{formatDate(k.jadwal)}</p>
                </div>
                <span className="text-xs text-gray-400">{k._count.enrollments} peserta</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
