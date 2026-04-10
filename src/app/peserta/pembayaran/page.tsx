'use client'

import { useEffect, useState } from 'react'
import { CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import Badge from '@/components/ui/Badge'
import { formatCurrency, formatDateShort } from '@/lib/utils'

interface Pembayaran {
  id: string
  orderId: string
  amount: number
  status: string
  createdAt: string
}

export default function PesertaPembayaranPage() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPembayaran()
  }, [])

  const fetchPembayaran = async () => {
    try {
      const res = await fetch('/api/admin/pembayaran')
      if (res.ok) {
        const data = await res.json()
        setPembayaran(data.data || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Riwayat Pembayaran</h2>
        <p className="text-gray-500 mt-1">Lihat status semua transaksi kamu</p>
      </div>

      {pembayaran.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Transaksi</h3>
          <p className="text-gray-500">Riwayat pembayaran kamu akan muncul di sini</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left font-semibold text-gray-600">Order ID</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-600">Jumlah</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-600">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pembayaran.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-xs text-gray-600">{p.orderId}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{formatCurrency(p.amount)}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          p.status === 'PAID' ? 'success' :
                          p.status === 'PENDING' ? 'warning' :
                          'danger'
                        }
                      >
                        {p.status === 'PAID' ? 'Lunas' : p.status === 'PENDING' ? 'Menunggu' : p.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{formatDateShort(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
