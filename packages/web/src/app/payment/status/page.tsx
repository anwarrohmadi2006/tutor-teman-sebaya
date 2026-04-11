'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { paymentsApi } from '@/lib/api';
import { formatCurrency, getStatusBadge } from '@/lib/format';

export default function PaymentStatusPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [payment, setPayment] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      paymentsApi.getByOrderId(orderId).then((res) => {
        if (res.success && res.data) setPayment(res.data as Record<string, unknown>);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const isSuccess = payment?.status === 'paid';
  const isPending = payment?.status === 'pending';

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 w-full max-w-md text-center">
        {isSuccess ? (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-green-700 mb-2">Pembayaran Berhasil!</h1>
            <p className="text-gray-500 mb-6">Kamu sudah terdaftar dan bisa mengakses kelas.</p>
          </>
        ) : isPending ? (
          <>
            <div className="text-6xl mb-4">⏳</div>
            <h1 className="text-2xl font-bold text-yellow-700 mb-2">Menunggu Pembayaran</h1>
            <p className="text-gray-500 mb-6">Silakan selesaikan pembayaran kamu.</p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-red-700 mb-2">Pembayaran Gagal</h1>
            <p className="text-gray-500 mb-6">Terjadi kesalahan pada pembayaran.</p>
          </>
        )}

        {payment && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Kelas</span>
              <span className="font-medium">{payment.class_name as string}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Jumlah</span>
              <span className="font-medium">{formatCurrency(payment.amount as number)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(payment.status as string).className}`}>
                {getStatusBadge(payment.status as string).label}
              </span>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Link href="/peserta"
            className="flex-1 bg-primary-700 text-white py-2.5 rounded-lg font-medium hover:bg-primary-800 transition-colors">
            Dashboard
          </Link>
          <Link href="/kelas"
            className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Katalog
          </Link>
        </div>
      </div>
    </div>
  );
}
