'use client'

import { useState } from 'react'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const tutorSchema = z.object({
  email: z.string().email('Email tidak valid'),
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  role: z.enum(['TUTOR', 'ADMIN']),
})

export default function TutorForm({ onSuccess }: { onSuccess?: () => void }) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const data = {
      email: formData.get('email') as string,
      name: formData.get('name') as string,
      role: formData.get('role') as 'TUTOR' | 'ADMIN',
    }

    const result = tutorSchema.safeParse(data)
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
      const res = await fetch('/api/admin/tutors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error || 'Gagal menambahkan tutor')
        return
      }

      toast.success('Tutor berhasil ditambahkan!')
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
        label="Nama Lengkap"
        name="name"
        placeholder="Nama tutor"
        error={errors.name}
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="email@universitas.ac.id"
        error={errors.email}
        required
      />
      <Select
        label="Role"
        name="role"
        options={[
          { value: 'TUTOR', label: 'Tutor' },
          { value: 'ADMIN', label: 'Administrator' },
        ]}
        error={errors.role}
        required
      />
      <Button type="submit" loading={loading} className="w-full">
        Tambah Tutor
      </Button>
    </form>
  )
}
