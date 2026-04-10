import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { createSnapToken } from '@/lib/midtrans'
import { generateOrderId } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { kelasId } = await req.json()

    if (!kelasId) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 })
    }

    const kelas = await prisma.kelas.findUnique({
      where: { id: kelasId },
    })

    if (!kelas) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 })
    }

    const amount = kelas.htm

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_kelasId: {
          userId: user.id,
          kelasId,
        },
      },
    })

    if (!enrollment) {
      return NextResponse.json({ error: 'Anda belum terdaftar di kelas ini' }, { status: 400 })
    }

    const orderId = generateOrderId(kelasId)

    // Create Snap token
    const token = await createSnapToken(orderId, amount, user.name, user.email)

    // Save pembayaran record
    await prisma.pembayaran.create({
      data: {
        orderId,
        userId: user.id,
        kelasId,
        amount,
        status: 'PENDING',
        midtransToken: token,
      },
    })

    // Update enrollment with transaction ID
    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { transactionId: orderId },
    })

    return NextResponse.json({ token, orderId })
  } catch (error) {
    console.error('Create payment error:', error)
    return NextResponse.json(
      { error: 'Gagal membuat pembayaran' },
      { status: 500 }
    )
  }
}
