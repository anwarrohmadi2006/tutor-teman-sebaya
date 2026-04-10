'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, ExternalLink } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { formatDateShort } from '@/lib/utils'

interface Enrollment {
  id: string
  paymentStatus: string
  createdAt: string
  kelas: {
    id: string
    nama: string
    jadwal: string
    durasi: number
    htm: number
    mataKuliah: { nama: string; kode: string | null }
    tutor: { name: string }
  }
}

export default function PesertaKelasPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEnrollments()
  }, [])

  const fetchEnrollments = async () => {
    try {
      // Fetch all published kelas and check enrollment
      const res = await fetch('/api/kelas')
      const data = await res.json()
      setEnrollments(data)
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
        <p className="text-gray-500 mt-1">Daftar kelas yang kamu ikuti</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Kelas</h3>
          <p className="text-gray-500 mb-6">Kamu belum mendaftar di kelas manapun</p>
          <Link
            href="/kelas"
            className="inline-flex items-center gap-2 bg-royal-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-royal-900"
          >
            Jelajahi Kelas
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enrollments.map((e) => (
            <Link
              key={e.id}
              href={`/kelas/${e.kelas.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-royal-200 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="bg-royal-50 px-2 py-0.5 rounded text-xs font-medium text-royal-800">
                  {e.kelas.mataKuliah.kode || 'MK'}
                </div>
                <Badge
                  variant={e.paymentStatus === 'PAID' ? 'success' : e.paymentStatus === 'PENDING' ? 'warning' : 'danger'}
                >
                  {e.paymentStatus === 'PAID' ? 'Lunas' : e.paymentStatus === 'PENDING' ? 'Menunggu Bayar' : e.paymentStatus}
                </Badge>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{e.kelas.nama}</h3>
              <p className="text-sm text-gray-500 mb-3">{e.kelas.mataKuliah.nama}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{formatDateShort(e.kelas.jadwal)}</span>
                <span>{e.kelas.tutor.name}</span>
              </div>
              {e.paymentStatus === 'PAID' && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-1 text-sm text-green-600 font-medium">
                  <ExternalLink className="h-4 w-4" />
                  Akses materi tersedia
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
