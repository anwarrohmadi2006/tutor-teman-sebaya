'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const kelasSchema = z.object({
  nama: z.string().min(3, 'Nama kelas minimal 3 karakter'),
  deskripsi: z.string().optional(),
  mataKuliahId: z.string().min(1, 'Mata kuliah wajib dipilih'),
  tutorId: z.string().min(1, 'Tutor wajib dipilih'),
  jadwal: z.string().min(1, 'Jadwal wajib diisi'),
  durasi: z.number().min(15, 'Durasi minimal 15 menit'),
  htm: z.number().min(0, 'HTM tidak boleh negatif'),
  kuota: z.number().min(1, 'Kuota minimal 1'),
})

interface KelasFormProps {
  mataKuliahOptions: { value: string; label: string }[]
  tutorOptions: { value: string; label: string }[]
  initialData?: any
  isEdit?: boolean
}

export default function KelasForm({ mataKuliahOptions, tutorOptions, initialData, isEdit }: KelasFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const data = {
      nama: formData.get('nama') as string,
      deskripsi: formData.get('deskripsi') as string || undefined,
      mataKuliahId: formData.get('mataKuliahId') as string,
      tutorId: formData.get('tutorId') as string,
      jadwal: formData.get('jadwal') as string,
      durasi: parseInt(formData.get('durasi') as string) || 90,
      htm: parseInt(formData.get('htm') as string) || 0,
      kuota: parseInt(formData.get('kuota') as string) || 30,
    }

    const result = kelasSchema.safeParse(data)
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
      const url = isEdit ? `/api/kelas/${initialData.id}` : '/api/kelas'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          jadwal: new Date(data.jadwal).toISOString(),
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        toast.error(result.error || 'Gagal menyimpan')
        return
      }

      toast.success(isEdit ? 'Kelas berhasil diupdate!' : 'Kelas berhasil ditambahkan!')
      router.push('/admin/kelas')
      router.refresh()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nama Kelas"
        name="nama"
        placeholder="Contoh: Algoritma & Pemrograman Dasar"
        defaultValue={initialData?.nama}
        error={errors.nama}
        required
      />
      <Textarea
        label="Deskripsi"
        name="deskripsi"
        placeholder="Deskripsi kelas (opsional)"
        defaultValue={initialData?.deskripsi}
        error={errors.deskripsi}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Mata Kuliah"
          name="mataKuliahId"
          options={mataKuliahOptions}
          defaultValue={initialData?.mataKuliahId}
          error={errors.mataKuliahId}
          required
        />
        <Select
          label="Tutor"
          name="tutorId"
          options={tutorOptions}
          defaultValue={initialData?.tutorId}
          error={errors.tutorId}
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="Jadwal"
          name="jadwal"
          type="datetime-local"
          defaultValue={initialData?.jadwal ? new Date(initialData.jadwal).toISOString().slice(0, 16) : undefined}
          error={errors.jadwal}
          required
        />
        <Input
          label="Durasi (menit)"
          name="durasi"
          type="number"
          placeholder="90"
          defaultValue={initialData?.durasi?.toString() || '90'}
          error={errors.durasi}
          min={15}
          required
        />
        <Input
          label="Kuota"
          name="kuota"
          type="number"
          placeholder="30"
          defaultValue={initialData?.kuota?.toString() || '30'}
          error={errors.kuota}
          min={1}
          required
        />
      </div>
      <Input
        label="HTM (Rupiah)"
        name="htm"
        type="number"
        placeholder="0 untuk gratis"
        defaultValue={initialData?.htm?.toString() || '0'}
        error={errors.htm}
        helperText="Masukkan 0 jika kelas gratis"
        min={0}
        required
      />
      <div className="flex gap-3 pt-4">
        <Button type="submit" loading={loading}>
          {isEdit ? 'Simpan Perubahan' : 'Tambah Kelas'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Batal
        </Button>
      </div>
    </form>
  )
}
