'use client'

import { useEffect, useState } from 'react'
import { CreditCard, Filter } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { formatCurrency, formatDateShort, getPaymentStatusLabel } from '@/lib/utils'

interface Pembayaran {
  id: string
  orderId: string
  userId: string
  kelasId: string
  amount: number
  status: string
  createdAt: string
}

export default function AdminPembayaranPage() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => { fetchPembayaran() }, [])

  const fetchPembayaran = async () => {
    try {
      const res = await fetch('/api/admin/pembayaran')
      const data = await res.json()
      setPembayaran(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = pembayaran.filter(p => statusFilter === 'ALL' || p.status === statusFilter)
  const totalPaid = pembayaran.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pembayaran</h2>
          <p className="text-gray-500 mt-1">Monitor semua transaksi</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 px-4 py-3">
          <p className="text-xs text-gray-500">Total Pendapatan</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalPaid)}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-gray-400" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500"
        >
          <option value="ALL">Semua Status</option>
          <option value="PAID">Lunas</option>
          <option value="PENDING">Menunggu</option>
          <option value="FAILED">Gagal</option>
          <option value="EXPIRED">Kedaluwarsa</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Transaksi</h3>
          <p className="text-gray-500">Transaksi akan muncul di sini setelah peserta melakukan pembayaran</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Order ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">User ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Kelas ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Jumlah</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{p.orderId}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{p.userId.substring(0, 8)}...</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{p.kelasId.substring(0, 8)}...</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'PAID' ? 'success' : p.status === 'PENDING' ? 'warning' : 'danger'}>
                        {getPaymentStatusLabel(p.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDateShort(p.createdAt)}</td>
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
