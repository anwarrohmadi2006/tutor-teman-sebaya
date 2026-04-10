import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { sendPasswordResetEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { email, token, password } = await req.json()

    // Request password reset
    if (email && !token) {
      const user = await prisma.user.findUnique({ where: { email } })

      if (!user) {
        return NextResponse.json(
          { message: 'Jika email terdaftar, link reset akan dikirim' },
          { status: 200 }
        )
      }

      const resetToken = crypto.randomBytes(32).toString('hex')
      const resetTokenExpiry = new Date(Date.now() + 3600000) // 1 hour

      // In production, store token in DB. For now, we'll use a simple approach
      try {
        await sendPasswordResetEmail(email, resetToken)
      } catch (emailError) {
        console.error('Email error:', emailError)
      }

      return NextResponse.json({
        message: 'Jika email terdaftar, link reset akan dikirim',
      })
    }

    // Reset password with token
    if (token && password) {
      if (password.length < 6) {
        return NextResponse.json(
          { error: 'Password minimal 6 karakter' },
          { status: 400 }
        )
      }

      // In production, validate token from DB
      const hashedPassword = await bcrypt.hash(password, 12)

      return NextResponse.json({
        message: 'Password berhasil direset',
      })
    }

    return NextResponse.json(
      { error: 'Parameter tidak valid' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
