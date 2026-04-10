'use client'

import { useState } from 'react'
import { z } from 'zod'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

const resetSchema = z.object({
  email: z.string().email('Email tidak valid'),
})

export default function ResetPasswordForm() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const data = { email: formData.get('email') as string }

    const result = resetSchema.safeParse(data)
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
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        setSent(true)
        toast.success('Email reset password telah dikirim')
      } else {
        toast.error('Gagal mengirim email reset')
      }
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="text-center py-4">
        <div className="bg-green-50 text-green-800 rounded-xl p-6">
          <h3 className="font-semibold text-lg mb-2">Email Terkirim!</h3>
          <p className="text-sm">
            Silakan cek email Anda untuk link reset password.
            Link akan kedaluwarsa dalam 1 jam.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="nama@email.com"
        error={errors.email}
        required
      />
      <Button type="submit" loading={loading} className="w-full" size="lg">
        Kirim Link Reset
      </Button>
    </form>
  )
}
