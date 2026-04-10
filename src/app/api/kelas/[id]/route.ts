import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const kelas = await prisma.kelas.findUnique({
      where: { id: params.id },
      include: {
        mataKuliah: { select: { id: true, nama: true, kode: true } },
        tutor: { select: { id: true, name: true, email: true } },
        enrollments: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        _count: { select: { enrollments: true } },
      },
    })

    if (!kelas) {
      return NextResponse.json(
        { error: 'Kelas tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if current user is enrolled
    const user = await getCurrentUser()
    let enrollment = null
    if (user) {
      enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_kelasId: {
            userId: user.id,
            kelasId: params.id,
          },
        },
        select: {
          id: true,
          paymentStatus: true,
          transactionId: true,
          paidAt: true,
        },
      })
    }

    // Hide protected content if not paid
    const response = {
      ...kelas,
      meetLink: enrollment?.paymentStatus === 'PAID' ? kelas.meetLink : null,
      materiLink: enrollment?.paymentStatus === 'PAID' ? kelas.materiLink : null,
      rangkuman: enrollment?.paymentStatus === 'PAID' ? kelas.rangkuman : null,
      userEnrollment: enrollment,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Get kelas detail error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data kelas' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    const kelas = await prisma.kelas.update({
      where: { id: params.id },
      data: {
        ...body,
        jadwal: body.jadwal ? new Date(body.jadwal) : undefined,
      },
      include: {
        mataKuliah: true,
        tutor: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(kelas)
  } catch (error) {
    console.error('Update kelas error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate kelas' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.kelas.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Kelas berhasil dihapus' })
  } catch (error) {
    console.error('Delete kelas error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus kelas' },
      { status: 500 }
    )
  }
}
