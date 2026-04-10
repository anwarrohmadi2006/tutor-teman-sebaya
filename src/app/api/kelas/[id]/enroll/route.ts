import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { sendEnrollmentConfirmation } from '@/lib/email'

// GET: check enrollment status
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_kelasId: {
          userId: user.id,
          kelasId: params.id,
        },
      },
    })

    if (!enrollment) {
      return NextResponse.json(null, { status: 404 })
    }

    return NextResponse.json(enrollment)
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const kelas = await prisma.kelas.findUnique({
      where: { id: params.id },
      include: {
        _count: { select: { enrollments: true } },
      },
    })

    if (!kelas) {
      return NextResponse.json(
        { error: 'Kelas tidak ditemukan' },
        { status: 404 }
      )
    }

    if (kelas.status !== 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Kelas belum dibuka untuk pendaftaran' },
        { status: 400 }
      )
    }

    if (kelas._count.enrollments >= kelas.kuota) {
      return NextResponse.json(
        { error: 'Kuota kelas sudah penuh' },
        { status: 400 }
      )
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_kelasId: {
          userId: user.id,
          kelasId: params.id,
        },
      },
    })

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'Anda sudah terdaftar di kelas ini' },
        { status: 400 }
      )
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: user.id,
        kelasId: params.id,
        paymentStatus: kelas.htm === 0 ? 'PAID' : 'PENDING',
        paidAt: kelas.htm === 0 ? new Date() : null,
      },
    })

    // Send confirmation email
    try {
      await sendEnrollmentConfirmation(user.email, user.name, kelas.nama)
    } catch (emailError) {
      console.error('Email error:', emailError)
    }

    return NextResponse.json(enrollment, { status: 201 })
  } catch (error) {
    console.error('Enroll error:', error)
    return NextResponse.json(
      { error: 'Gagal mendaftar kelas' },
      { status: 500 }
    )
  }
}
