'use client'

import ProtectedRoute from '@/components/layout/ProtectedRoute'
import DashboardLayout from '@/components/layout/DashboardLayout'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <DashboardLayout role="ADMIN" title="Dashboard Admin">
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  )
}
