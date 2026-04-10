'use client'

import { useState } from 'react'
import KelasCard from './KelasCard'
import type { KelasWithRelations } from '@/types'
import { Search, Filter } from 'lucide-react'

interface KelasListProps {
  kelas: KelasWithRelations[]
  showFilter?: boolean
}

export default function KelasList({ kelas, showFilter = true }: KelasListProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const filteredKelas = kelas.filter((k) => {
    const matchesSearch =
      k.nama.toLowerCase().includes(search.toLowerCase()) ||
      k.mataKuliah.nama.toLowerCase().includes(search.toLowerCase()) ||
      k.tutor.name.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || k.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div>
      {showFilter && (
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari kelas, mata kuliah, atau tutor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500"
            >
              <option value="ALL">Semua Status</option>
              <option value="PUBLISHED">Dibuka</option>
              <option value="DRAFT">Draf</option>
              <option value="CLOSED">Ditutup</option>
            </select>
          </div>
        </div>
      )}

      {filteredKelas.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Tidak ada kelas ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKelas.map((k) => (
            <KelasCard key={k.id} kelas={k} />
          ))}
        </div>
      )}
    </div>
  )
}
