'use client'

import { useEffect, useState } from 'react'
import { GraduationCap, Plus, BookOpen } from 'lucide-react'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Modal from '@/components/ui/Modal'
import MataKuliahForm from '@/components/forms/MataKuliahForm'

interface MataKuliah {
  id: string
  nama: string
  kode: string | null
  deskripsi: string | null
  _count: { kelas: number }
}

export default function AdminMataKuliahPage() {
  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => { fetchMataKuliah() }, [])

  const fetchMataKuliah = async () => {
    try {
      const res = await fetch('/api/admin/mata-kuliah')
      const data = await res.json()
      setMataKuliah(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mata Kuliah</h2>
          <p className="text-gray-500 mt-1">Kelola daftar mata kuliah</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> Tambah Mata Kuliah
        </Button>
      </div>

      {mataKuliah.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Mata Kuliah</h3>
          <p className="text-gray-500 mb-6">Tambahkan mata kuliah untuk mulai membuat kelas</p>
          <Button onClick={() => setShowModal(true)}>Tambah Mata Kuliah</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mataKuliah.map((mk) => (
            <div key={mk.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="bg-royal-50 px-2.5 py-1 rounded-md">
                  <span className="text-xs font-medium text-royal-800">{mk.kode || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <BookOpen className="h-4 w-4" />
                  {mk._count.kelas} kelas
                </div>
              </div>
              <h3 className="font-semibold text-gray-900">{mk.nama}</h3>
              {mk.deskripsi && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{mk.deskripsi}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Mata Kuliah">
        <MataKuliahForm onSuccess={() => { setShowModal(false); fetchMataKuliah() }} />
      </Modal>
    </div>
  )
}
