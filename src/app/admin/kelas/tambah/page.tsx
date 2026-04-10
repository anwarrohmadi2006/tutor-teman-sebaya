'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import KelasForm from '@/components/forms/KelasForm'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

export default function TambahKelasPage() {
  const [mataKuliah, setMataKuliah] = useState<any[]>([])
  const [tutors, setTutors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOptions()
  }, [])

  const fetchOptions = async () => {
    try {
      const [mkRes, tutorRes] = await Promise.all([
        fetch('/api/admin/mata-kuliah'),
        fetch('/api/admin/tutors'),
      ])
      const mk = await mkRes.json()
      const tutors = await tutorRes.json()
      setMataKuliah(mk)
      setTutors(tutors)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link href="/admin/kelas">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tambah Kelas Baru</h2>
          <p className="text-gray-500 mt-1">Buat kelas baru untuk platform</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <KelasForm
          mataKuliahOptions={mataKuliah.map(m => ({ value: m.id, label: m.nama }))}
          tutorOptions={tutors.map(t => ({ value: t.id, label: t.name }))}
        />
      </div>
    </div>
  )
}
