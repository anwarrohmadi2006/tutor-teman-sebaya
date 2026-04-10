'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Calendar, Clock, Users, BookOpen, ExternalLink, FileText, CreditCard } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import PaymentBadge from './PaymentBadge'
import { formatCurrency, formatDate, getKelasStatusLabel } from '@/lib/utils'
import type { KelasWithRelations } from '@/types'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface KelasDetailProps {
  kelas: KelasWithRelations
  enrollment?: {
    id: string
    paymentStatus: string
  }
}

export default function KelasDetail({ kelas, enrollment }: KelasDetailProps) {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)

  const kuotaTersisa = kelas.kuota - (kelas._count?.enrollments || 0)
  const isFull = kuotaTersisa <= 0
  const isPaid = enrollment?.paymentStatus === 'PAID'
  const isLoggedIn = !!session
  const isPeserta = (session?.user as any)?.role === 'PESERTA'

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      toast.error('Silakan masuk terlebih dahulu')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/kelas/${kelas.id}/enroll`, {
        method: 'POST',
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Gagal mendaftar')
        return
      }

      if (kelas.htm === 0) {
        toast.success('Berhasil mendaftar!')
        window.location.reload()
      } else {
        const paymentRes = await fetch('/api/payment/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kelasId: kelas.id,
            amount: kelas.htm,
          }),
        })
        const paymentData = await paymentRes.json()

        if (paymentData.token) {
          const midtransScript = document.createElement('script')
          midtransScript.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
          midtransScript.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '')
          document.body.appendChild(midtransScript)

          midtransScript.onload = () => {
            ;(window as any).snap.pay(paymentData.token, {
              onSuccess: () => {
                toast.success('Pembayaran berhasil!')
                window.location.reload()
              },
              onPending: () => {
                toast('Pembayaran sedang diproses', { icon: '⏳' })
              },
              onError: () => {
                toast.error('Pembayaran gagal')
              },
              onClose: () => {
                toast('Anda menutup halaman pembayaran', { icon: 'ℹ️' })
              },
            })
          }
        } else {
          toast.success('Berhasil mendaftar!')
          window.location.reload()
        }
      }
    } catch (error) {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-royal-800 to-royal-700 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Badge
            variant={
              kelas.status === 'PUBLISHED' ? 'success' :
              kelas.status === 'DRAFT' ? 'warning' : 'danger'
            }
          >
            {getKelasStatusLabel(kelas.status)}
          </Badge>
          <div className="bg-white/20 px-3 py-1 rounded-md">
            <span className="text-white text-sm font-medium">
              {kelas.mataKuliah.kode || 'MK'}
            </span>
          </div>
          {enrollment && <PaymentBadge status={enrollment.paymentStatus} />}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{kelas.nama}</h1>
        <p className="text-royal-200 mt-2">{kelas.mataKuliah.nama}</p>
      </div>

      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-royal-100 p-2 rounded-lg">
                <Calendar className="h-5 w-5 text-royal-800" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Jadwal</p>
                <p className="text-sm font-medium">{formatDate(kelas.jadwal)}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-royal-100 p-2 rounded-lg">
                <Clock className="h-5 w-5 text-royal-800" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Durasi</p>
                <p className="text-sm font-medium">{kelas.durasi} menit</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-royal-100 p-2 rounded-lg">
                <Users className="h-5 w-5 text-royal-800" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Kuota</p>
                <p className="text-sm font-medium">{kuotaTersisa} / {kelas.kuota} tersisa</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-lime-100 p-2 rounded-lg">
                <CreditCard className="h-5 w-5 text-lime-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">HTM</p>
                <p className="text-sm font-bold text-lime-600">
                  {kelas.htm === 0 ? 'Gratis' : formatCurrency(kelas.htm)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {kelas.deskripsi && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Deskripsi Kelas</h2>
            <div className="prose prose-sm max-w-none text-gray-600">
              {kelas.deskripsi}
            </div>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Tutor</h2>
          <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4">
            <div className="h-12 w-12 bg-royal-100 rounded-full flex items-center justify-center">
              <span className="text-lg font-bold text-royal-800">
                {kelas.tutor.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{kelas.tutor.name}</p>
              <p className="text-sm text-gray-500">{kelas.tutor.email}</p>
            </div>
          </div>
        </div>

        {isPaid && (
          <div className="space-y-4 mb-8">
            <h2 className="text-lg font-semibold text-gray-900">Materi Kelas</h2>

            {kelas.meetLink && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ExternalLink className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800">Google Meet</p>
                      <p className="text-sm text-green-600">Klik untuk bergabung</p>
                    </div>
                  </div>
                  <a
                    href={kelas.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    Gabung
                  </a>
                </div>
              </div>
            )}

            {kelas.materiLink && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-800">Materi Pembelajaran</p>
                      <p className="text-sm text-blue-600">Akses file materi</p>
                    </div>
                  </div>
                  <a
                    href={kelas.materiLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Buka
                  </a>
                </div>
              </div>
            )}

            {kelas.rangkuman && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                <h3 className="font-medium text-purple-800 mb-2">Rangkuman</h3>
                <p className="text-sm text-purple-700 whitespace-pre-wrap">{kelas.rangkuman}</p>
              </div>
            )}
          </div>
        )}

        {!enrollment && isPeserta && kelas.status === 'PUBLISHED' && !isFull && (
          <div className="pt-6 border-t border-gray-200">
            <Button
              onClick={handleEnroll}
              loading={loading}
              size="lg"
              className="w-full sm:w-auto"
              variant={kelas.htm === 0 ? 'secondary' : 'primary'}
            >
              {kelas.htm === 0 ? 'Daftar Gratis' : `Daftar - ${formatCurrency(kelas.htm)}`}
            </Button>
          </div>
        )}

        {!isLoggedIn && (
          <div className="pt-6 border-t border-gray-200">
            <p className="text-gray-600 mb-3">Silakan masuk untuk mendaftar di kelas ini</p>
            <Link href="/login" className="inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 bg-royal-800 text-white hover:bg-royal-900 px-6 py-3 text-base gap-2">
              Masuk untuk Mendaftar
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
