import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Admin routes
    if (path.startsWith('/admin')) {
      if (token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/', req.url))
      }
    }

    // Tutor routes
    if (path.startsWith('/tutor')) {
      if (token?.role !== 'TUTOR' && token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/', req.url))
      }
    }

    // Peserta routes - any authenticated user
    if (path.startsWith('/peserta')) {
      if (!token) {
        return NextResponse.redirect(new URL('/login', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname
        // Public routes
        if (
          path === '/' ||
          path === '/login' ||
          path === '/register' ||
          path === '/reset-password' ||
          path.startsWith('/kelas')
        ) {
          return true
        }
        // All other protected routes need auth
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/admin/:path*',
    '/tutor/:path*',
    '/peserta/:path*',
  ],
}
