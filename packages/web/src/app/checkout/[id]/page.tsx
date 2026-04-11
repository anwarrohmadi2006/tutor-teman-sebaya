'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { enrollmentsApi, paymentsApi } from '@/lib/api';
import { formatCurrency, formatDate, formatTime, getStatusBadge } from '@/lib/format';

export default function CheckoutPage() {
  const { id } = useParams();
  const router = useRouter();
  const [enrollment, setEnrollment] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (id) {
      enrollmentsApi.getById(id as string).then((res) => {
        if (res.success && res.data) {
          const e = res.data as Record<string, unknown>;
          setEnrollment(e);
          if (e.status === 'active') {
            router.push(`/peserta`);
          }
        }
        setLoading(false);
      });
    }
  }, [id, router]);

  const handlePay = async () => {
    setPaying(true);
    const res = await paymentsApi.create(id as string);
    if (res.success && res.data) {
      const data = res.data as { snap_url: string };
      window.location.href = data.snap_url;
    } else {
      alert(res.error || 'Gagal membuat pembayaran');
    }
    setPaying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-900">Enrollment tidak ditemukan</h2>
        </div>
      </div>
    );
  }

  const badge = getStatusBadge(enrollment.status as string);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Checkout</h1>

        <div className="space-y-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Kelas</p>
            <p className="font-semibold text-gray-900">{enrollment.class_name as string}</p>
          </div>
          <div className="flex gap-4">
            <div className="flex-1 bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Tanggal</p>
              <p className="font-medium text-gray-900">{formatDate(enrollment.date as string)}</p>
            </div>
            <div className="flex-1 bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Waktu</p>
              <p className="font-medium text-gray-900">
                {formatTime(enrollment.start_time as string)} - {formatTime(enrollment.end_time as string)}
              </p>
            </div>
          </div>
          <div className="flex justify-between items-center py-3 border-t border-gray-100">
            <span className="text-gray-600">Status</span>
            <span className={`text-sm px-3 py-1 rounded-full ${badge.className}`}>{badge.label}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-t border-gray-100">
            <span className="font-semibold text-gray-900">Total Pembayaran</span>
            <span className="text-2xl font-bold text-primary-700">
              {formatCurrency(enrollment.htm as number)}
            </span>
          </div>
        </div>

        {enrollment.status === 'pending' && (
          <button
            onClick={handlePay}
            disabled={paying}
            className="w-full bg-primary-700 text-white py-3 rounded-lg font-medium hover:bg-primary-800 transition-colors disabled:opacity-50"
          >
            {paying ? 'Memproses...' : 'Bayar Sekarang'}
          </button>
        )}

        <p className="text-xs text-gray-400 text-center mt-4">
          Pembayaran diproses melalui Midtrans. Aman dan terpercaya.
        </p>
      </div>
    </div>
  );
}
