'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Spinner from '@/components/ui/Spinner'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
  fallbackUrl?: string
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  fallbackUrl = '/login',
}: ProtectedRouteProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push(fallbackUrl)
      return
    }

    if (allowedRoles) {
      const userRole = (session.user as any)?.role
      if (!allowedRoles.includes(userRole)) {
        router.push('/')
        return
      }
    }
  }, [session, status, router, allowedRoles, fallbackUrl])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!session) return null

  if (allowedRoles) {
    const userRole = (session.user as any)?.role
    if (!allowedRoles.includes(userRole)) return null
  }

  return <>{children}</>
}
