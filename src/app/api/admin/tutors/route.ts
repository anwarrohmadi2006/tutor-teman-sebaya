import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getCurrentUser, requireRole } from '@/lib/auth'

export async function GET() {
  try {
    await requireRole(['ADMIN'])

    const tutors = await prisma.user.findMany({
      where: { role: { in: ['TUTOR', 'ADMIN'] } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        _count: { select: { tutorKelas: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(tutors)
  } catch (error) {
    if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
      return NextResponse.json({ error: (error as Error).message }, { status: 403 })
    }
    console.error('Get tutors error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data tutor' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(['ADMIN'])

    const { email, name, role } = await req.json()

    if (!email || !name) {
      return NextResponse.json({ error: 'Email dan nama wajib diisi' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 400 })
    }

    const tempPassword = Math.random().toString(36).substring(2, 10)
    const hashedPassword = await bcrypt.hash(tempPassword, 12)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: role || 'TUTOR',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })

    return NextResponse.json({
      ...user,
      tempPassword,
      message: `Password sementara: ${tempPassword}`,
    }, { status: 201 })
  } catch (error) {
    if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
      return NextResponse.json({ error: (error as Error).message }, { status: 403 })
    }
    console.error('Create tutor error:', error)
    return NextResponse.json({ error: 'Gagal menambahkan tutor' }, { status: 500 })
  }
}
