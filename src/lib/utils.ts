import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatRupiah = formatCurrency

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(d)
}

export function formatDateShort(date: Date | string): string {
  const d = new Date(date)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function generateOrderId(kelasId: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `TTS-${kelasId.substring(0, 6)}-${timestamp}-${random}`
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'PAID': return 'bg-green-100 text-green-800'
    case 'PENDING': return 'bg-yellow-100 text-yellow-800'
    case 'FAILED': return 'bg-red-100 text-red-800'
    case 'EXPIRED': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export function getKelasStatusColor(status: string): string {
  switch (status) {
    case 'PUBLISHED': return 'bg-green-100 text-green-800'
    case 'DRAFT': return 'bg-gray-100 text-gray-800'
    case 'CLOSED': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export function getKelasStatusLabel(status: string): string {
  switch (status) {
    case 'PUBLISHED': return 'Dibuka'
    case 'DRAFT': return 'Draf'
    case 'CLOSED': return 'Ditutup'
    default: return status
  }
}

export function getPaymentStatusLabel(status: string): string {
  switch (status) {
    case 'PAID': return 'Lunas'
    case 'PENDING': return 'Menunggu'
    case 'FAILED': return 'Gagal'
    case 'EXPIRED': return 'Kedaluwarsa'
    default: return status
  }
}
