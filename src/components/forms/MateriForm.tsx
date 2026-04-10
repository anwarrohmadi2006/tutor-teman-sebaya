'use client'

import { useState } from 'react'
import { z } from 'zod'
import Textarea from '@/components/ui/Textarea'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const materiSchema = z.object({
  materiLink: z.string().url('URL tidak valid').optional().or(z.literal('')),
})

interface MateriFormProps {
  kelasId: string
  currentLink?: string | null
  onSuccess?: () => void
}

export default function MateriForm({ kelasId, currentLink, onSuccess }: MateriFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const materiLink = formData.get('materiLink') as string || undefined

    if (materiLink) {
      const result = materiSchema.safeParse({ materiLink })
      if (!result.success) {
        setErrors({ materiLink: result.error.errors[0].message })
        return
      }
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/kelas/${kelasId}/materi`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ materiLink }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal mengupdate materi')
        return
      }

      toast.success('Link materi berhasil diupdate!')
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
        label="Link Materi"
        name="materiLink"
        type="url"
        placeholder="https://drive.google.com/..."
        defaultValue={currentLink || ''}
        error={errors.materiLink}
        helperText="Link Google Drive, Notion, atau platform lain"
      />
      <Button type="submit" loading={loading}>
        Update Materi
      </Button>
    </form>
  )
}
