export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatDateShort(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatTime(time: string): string {
  return time.slice(0, 5);
}

export function getStatusBadge(status: string) {
  const map: Record<string, { label: string; className: string }> = {
    pending: { label: 'Menunggu', className: 'bg-yellow-100 text-yellow-800' },
    paid: { label: 'Dibayar', className: 'bg-green-100 text-green-800' },
    active: { label: 'Aktif', className: 'bg-green-100 text-green-800' },
    granted: { label: 'Akses Diberikan', className: 'bg-green-100 text-green-800' },
    failed: { label: 'Gagal', className: 'bg-red-100 text-red-800' },
    cancelled: { label: 'Dibatalkan', className: 'bg-red-100 text-red-800' },
    expired: { label: 'Kadaluarsa', className: 'bg-gray-100 text-gray-800' },
    revoked: { label: 'Dicabut', className: 'bg-red-100 text-red-800' },
    locked: { label: 'Terkunci', className: 'bg-gray-100 text-gray-800' },
    published: { label: 'Dipublikasi', className: 'bg-blue-100 text-blue-800' },
    draft: { label: 'Draft', className: 'bg-gray-100 text-gray-600' },
    archived: { label: 'Diarsipkan', className: 'bg-gray-100 text-gray-500' },
  };
  return map[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
}
