'use client'

import { useState } from 'react'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const mataKuliahSchema = z.object({
  nama: z.string().min(3, 'Nama mata kuliah minimal 3 karakter'),
  kode: z.string().optional(),
  deskripsi: z.string().optional(),
})

export default function MataKuliahForm({ onSuccess }: { onSuccess?: () => void }) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const data = {
      nama: formData.get('nama') as string,
      kode: formData.get('kode') as string || undefined,
      deskripsi: formData.get('deskripsi') as string || undefined,
    }

    const result = mataKuliahSchema.safeParse(data)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message
      })
      setErrors(fieldErrors)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/admin/mata-kuliah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error || 'Gagal menambahkan mata kuliah')
        return
      }

      toast.success('Mata kuliah berhasil ditambahkan!')
      onSuccess?.()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nama Mata Kuliah"
        name="nama"
        placeholder="Contoh: Algoritma & Pemrograman"
        error={errors.nama}
        required
      />
      <Input
        label="Kode Mata Kuliah"
        name="kode"
        placeholder="Contoh: IF101 (opsional)"
        error={errors.kode}
      />
      <Textarea
        label="Deskripsi"
        name="deskripsi"
        placeholder="Deskripsi mata kuliah (opsional)"
        error={errors.deskripsi}
      />
      <Button type="submit" loading={loading} className="w-full">
        Tambah Mata Kuliah
      </Button>
    </form>
  )
}
