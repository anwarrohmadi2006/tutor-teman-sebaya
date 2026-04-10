'use client'

import Badge from '@/components/ui/Badge'
import { getPaymentStatusLabel } from '@/lib/utils'

interface PaymentBadgeProps {
  status: string
}

export default function PaymentBadge({ status }: PaymentBadgeProps) {
  const variantMap: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    PAID: 'success',
    PENDING: 'warning',
    FAILED: 'danger',
    EXPIRED: 'default',
  }

  return (
    <Badge variant={variantMap[status] || 'default'} size="sm">
      {getPaymentStatusLabel(status)}
    </Badge>
  )
}
