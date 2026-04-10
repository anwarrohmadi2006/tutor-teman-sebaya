import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const myEnrollments = searchParams.get('myEnrollments')
    const tutorClasses = searchParams.get('tutorClasses')

    // Peserta: get my enrollments
    if (myEnrollments && user) {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: user.id },
        include: {
          kelas: {
            include: {
              mataKuliah: { select: { id: true, nama: true, kode: true } },
              tutor: { select: { id: true, name: true, email: true } },
              _count: { select: { enrollments: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
      return NextResponse.json(enrollments)
    }

    // Tutor: get my classes
    if (tutorClasses && user) {
      const kelas = await prisma.kelas.findMany({
        where: { tutorId: user.id },
        include: {
          mataKuliah: { select: { id: true, nama: true, kode: true } },
          tutor: { select: { id: true, name: true, email: true } },
          _count: { select: { enrollments: true } },
        },
        orderBy: { jadwal: 'asc' },
      })
      return NextResponse.json(kelas)
    }

    // Admin: return all kelas (no filter)
    if (user && user.role === 'ADMIN') {
      const kelas = await prisma.kelas.findMany({
        where: status ? { status: status as any } : undefined,
        include: {
          mataKuliah: { select: { id: true, nama: true, kode: true } },
          tutor: { select: { id: true, name: true, email: true } },
          _count: { select: { enrollments: true } },
        },
        orderBy: { jadwal: 'asc' },
      })
      return NextResponse.json(kelas)
    }

    // Public: only published
    const kelas = await prisma.kelas.findMany({
      where: { status: status ? (status as any) : 'PUBLISHED' },
      include: {
        mataKuliah: { select: { id: true, nama: true, kode: true } },
        tutor: { select: { id: true, name: true, email: true } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { jadwal: 'asc' },
    })

    return NextResponse.json(kelas)
  } catch (error) {
    console.error('Get kelas error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data kelas' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'ADMIN' && user.role !== 'TUTOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { nama, deskripsi, mataKuliahId, tutorId, jadwal, durasi, htm, kuota } = body

    if (!nama || !mataKuliahId || !tutorId || !jadwal) {
      return NextResponse.json(
        { error: 'Field wajib tidak lengkap' },
        { status: 400 }
      )
    }

    const kelas = await prisma.kelas.create({
      data: {
        nama,
        deskripsi: deskripsi || null,
        mataKuliahId,
        tutorId,
        jadwal: new Date(jadwal),
        durasi: durasi || 90,
        htm: htm || 0,
        kuota: kuota || 30,
        status: 'DRAFT',
      },
      include: {
        mataKuliah: true,
        tutor: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(kelas, { status: 201 })
  } catch (error) {
    console.error('Create kelas error:', error)
    return NextResponse.json(
      { error: 'Gagal membuat kelas' },
      { status: 500 }
    )
  }
}
