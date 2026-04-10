'use client'

import { useState } from 'react'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const meetLinkSchema = z.object({
  meetLink: z.string().url('URL Google Meet tidak valid'),
})

interface MeetLinkFormProps {
  kelasId: string
  currentLink?: string | null
  onSuccess?: () => void
}

export default function MeetLinkForm({ kelasId, currentLink, onSuccess }: MeetLinkFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const meetLink = formData.get('meetLink') as string

    const result = meetLinkSchema.safeParse({ meetLink })
    if (!result.success) {
      setErrors({ meetLink: result.error.errors[0].message })
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/kelas/${kelasId}/meet`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetLink }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal mengupdate link Meet')
        return
      }

      toast.success('Link Google Meet berhasil diupdate!')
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
        label="Link Google Meet"
        name="meetLink"
        type="url"
        placeholder="https://meet.google.com/..."
        defaultValue={currentLink || ''}
        error={errors.meetLink}
        required
      />
      <Button type="submit" loading={loading}>
        Update Link Meet
      </Button>
    </form>
  )
}
