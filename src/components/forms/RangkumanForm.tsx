'use client'

import { useState } from 'react'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

interface RangkumanFormProps {
  kelasId: string
  currentRangkuman?: string | null
  onSuccess?: () => void
}

export default function RangkumanForm({ kelasId, currentRangkuman, onSuccess }: RangkumanFormProps) {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const rangkuman = formData.get('rangkuman') as string || undefined

    setLoading(true)
    try {
      const res = await fetch(`/api/kelas/${kelasId}/rangkuman`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rangkuman }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Gagal mengupdate rangkuman')
        return
      }

      toast.success('Rangkuman berhasil diupdate!')
      onSuccess?.()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        label="Rangkuman Kelas"
        name="rangkuman"
        placeholder="Tulis rangkuman materi kelas..."
        defaultValue={currentRangkuman || ''}
        className="min-h-[200px]"
      />
      <Button type="submit" loading={loading}>
        Update Rangkuman
      </Button>
    </form>
  )
}
