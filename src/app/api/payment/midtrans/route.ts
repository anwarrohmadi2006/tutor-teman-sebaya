import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { createSnapToken, verifyNotification } from '@/lib/midtrans'
import { generateOrderId } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const notification = await req.json()

    if (!verifyNotification(notification)) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }

    const {
      order_id,
      transaction_status,
      fraud_status,
      transaction_id,
    } = notification

    let paymentStatus = 'PENDING'

    if (transaction_status === 'capture') {
      paymentStatus = fraud_status === 'accept' ? 'PAID' : 'FAILED'
    } else if (transaction_status === 'settlement') {
      paymentStatus = 'PAID'
    } else if (transaction_status === 'cancel' || transaction_status === 'deny') {
      paymentStatus = 'FAILED'
    } else if (transaction_status === 'expire') {
      paymentStatus = 'EXPIRED'
    }

    // Update pembayaran
    const pembayaran = await prisma.pembayaran.update({
      where: { orderId: order_id },
      data: {
        status: paymentStatus as any,
        midtransData: notification,
      },
    })

    // Update enrollment if paid
    if (paymentStatus === 'PAID') {
      await prisma.enrollment.updateMany({
        where: {
          userId: pembayaran.userId,
          kelasId: pembayaran.kelasId,
        },
        data: {
          paymentStatus: 'PAID',
          transactionId: transaction_id,
          paidAt: new Date(),
        },
      })
    }

    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    console.error('Midtrans webhook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
