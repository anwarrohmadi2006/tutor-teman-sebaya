'use client'

import Link from 'next/link'
import { Clock, Users, Calendar, BookOpen } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatCurrency, formatDateShort, getKelasStatusLabel } from '@/lib/utils'
import type { KelasWithRelations } from '@/types'

interface KelasCardProps {
  kelas: KelasWithRelations
}

export default function KelasCard({ kelas }: KelasCardProps) {
  const kuotaTersisa = kelas.kuota - (kelas._count?.enrollments || 0)
  const isFull = kuotaTersisa <= 0

  return (
    <Link href={`/kelas/${kelas.id}`}>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-royal-200 transition-all duration-200 overflow-hidden group">
        <div className="bg-gradient-to-r from-royal-800 to-royal-700 p-4">
          <div className="flex items-start justify-between">
            <div className="bg-white/20 px-2.5 py-1 rounded-md">
              <span className="text-white text-xs font-medium">
                {kelas.mataKuliah.kode || 'MK'}
              </span>
            </div>
            <Badge
              variant={
                kelas.status === 'PUBLISHED' ? 'success' :
                kelas.status === 'DRAFT' ? 'warning' : 'danger'
              }
              size="sm"
            >
              {getKelasStatusLabel(kelas.status)}
            </Badge>
          </div>
          <h3 className="mt-3 font-bold text-white text-lg group-hover:text-lime-300 transition-colors line-clamp-2">
            {kelas.nama}
          </h3>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <BookOpen className="h-4 w-4 text-royal-600" />
            <span>{kelas.mataKuliah.nama}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4 text-royal-600" />
            <span>{formatDateShort(kelas.jadwal)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="h-4 w-4 text-royal-600" />
            <span>{kelas.durasi} menit</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4 text-royal-600" />
            <span>{isFull ? 'Kelas penuh' : `${kuotaTersisa} kursi tersisa`}</span>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Tutor</p>
              <p className="text-sm font-medium text-gray-800">{kelas.tutor.name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">HTM</p>
              <p className="text-sm font-bold text-lime-600">
                {kelas.htm === 0 ? 'Gratis' : formatCurrency(kelas.htm)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
