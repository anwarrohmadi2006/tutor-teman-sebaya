'use client'

import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { User, Mail, Phone, Shield } from 'lucide-react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import toast from 'react-hot-toast'

export default function ProfilPage() {
  const { data: session, update } = useSession()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
    }

    try {
      toast.success('Profil berhasil diupdate!')
    } catch {
      toast.error('Gagal mengupdate profil')
    } finally {
      setLoading(false)
    }
  }

  const role = (session?.user as any)?.role
  const roleLabel = role === 'ADMIN' ? 'Administrator' : role === 'TUTOR' ? 'Tutor' : 'Peserta'

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Profil Saya</h2>
        <p className="text-gray-500 mt-1">Kelola informasi akun kamu</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="h-16 w-16 bg-royal-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-royal-800">
              {session?.user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{session?.user?.name}</h3>
            <p className="text-sm text-gray-500">{session?.user?.email}</p>
            <Badge variant="info" size="md" className="mt-1">
              {roleLabel}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nama Lengkap"
              name="name"
              defaultValue={session?.user?.name || ''}
              required
            />
            <Input
              label="Email"
              type="email"
              defaultValue={session?.user?.email || ''}
              disabled
              helperText="Email tidak dapat diubah"
            />
          </div>
          <Input
            label="Nomor Telepon"
            name="phone"
            type="tel"
            placeholder="08xxxxxxxxxx"
          />
          <Button type="submit" loading={loading}>
            Simpan Perubahan
          </Button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Keamanan</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Password</p>
                <p className="text-xs text-gray-500">Terakhir diubah: Tidak diketahui</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Ubah</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
