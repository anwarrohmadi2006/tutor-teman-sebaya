'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Plus, Trash2, Edit, Users } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { formatDateShort, formatCurrency, getKelasStatusLabel } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Kelas {
  id: string
  nama: string
  status: string
  jadwal: string
  htm: number
  kuota: number
  mataKuliah: { nama: string; kode: string | null }
  tutor: { name: string }
  _count: { enrollments: number }
}

export default function AdminKelasPage() {
  const [kelas, setKelas] = useState<Kelas[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchKelas()
  }, [])

  const fetchKelas = async () => {
    try {
      const res = await fetch('/api/kelas')
      const data = await res.json()
      setKelas(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus kelas ini?')) return

    try {
      const res = await fetch(`/api/kelas/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Kelas berhasil dihapus')
        fetchKelas()
      } else {
        toast.error('Gagal menghapus kelas')
      }
    } catch {
      toast.error('Terjadi kesalahan')
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED'
    try {
      const res = await fetch(`/api/kelas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        toast.success('Status berhasil diubah')
        fetchKelas()
      }
    } catch {
      toast.error('Gagal mengubah status')
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Kelola Kelas</h2>
          <p className="text-gray-500 mt-1">Tambah, edit, dan kelola semua kelas</p>
        </div>
        <Link href="/admin/kelas/tambah">
          <Button>
            <Plus className="h-4 w-4" /> Tambah Kelas
          </Button>
        </Link>
      </div>

      {kelas.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Kelas</h3>
          <p className="text-gray-500 mb-6">Mulai dengan menambahkan kelas pertama</p>
          <Link href="/admin/kelas/tambah">
            <Button>Tambah Kelas</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Kelas</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Tutor</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Jadwal</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">HTM</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Peserta</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {kelas.map((k) => (
                  <tr key={k.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{k.nama}</p>
                      <p className="text-xs text-gray-500">{k.mataKuliah.nama}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{k.tutor.name}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDateShort(k.jadwal)}</td>
                    <td className="px-4 py-3 font-medium">{k.htm === 0 ? 'Gratis' : formatCurrency(k.htm)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-gray-400" />
                        {k._count.enrollments}/{k.kuota}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggleStatus(k.id, k.status)}>
                        <Badge variant={k.status === 'PUBLISHED' ? 'success' : k.status === 'DRAFT' ? 'warning' : 'danger'}>
                          {getKelasStatusLabel(k.status)}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/kelas/${k.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(k.id)} className="text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
