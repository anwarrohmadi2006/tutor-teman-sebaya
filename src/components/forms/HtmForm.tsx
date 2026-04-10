'use client'

import { useState } from 'react'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const htmSchema = z.object({
  htm: z.number().min(0, 'HTM tidak boleh negatif'),
})

interface HtmFormProps {
  kelasId: string
  currentHtm: number
  onSuccess?: () => void
}

export default function HtmForm({ kelasId, currentHtm, onSuccess }: HtmFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const htm = parseInt(formData.get('htm') as string) || 0

    const result = htmSchema.safeParse({ htm })
    if (!result.success) {
      setErrors({ htm: result.error.errors[0].message })
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/kelas/${kelasId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ htm }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal mengupdate HTM')
        return
      }

      toast.success('HTM berhasil diupdate!')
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
        label="HTM (Rupiah)"
        name="htm"
        type="number"
        placeholder="0 untuk gratis"
        defaultValue={currentHtm.toString()}
        error={errors.htm}
        helperText="Masukkan 0 jika kelas gratis"
        min={0}
        required
      />
      <Button type="submit" loading={loading}>
        Update HTM
      </Button>
    </form>
  )
}
