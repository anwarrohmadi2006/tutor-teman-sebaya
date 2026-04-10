import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth'

export async function GET() {
  try {
    await requireRole(['ADMIN', 'TUTOR'])

    const mataKuliah = await prisma.mataKuliah.findMany({
      include: { _count: { select: { kelas: true } } },
      orderBy: { nama: 'asc' },
    })

    return NextResponse.json(mataKuliah)
  } catch (error) {
    if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
      return NextResponse.json({ error: (error as Error).message }, { status: 403 })
    }
    console.error('Get mata kuliah error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(['ADMIN'])

    const { nama, kode, deskripsi } = await req.json()

    if (!nama) {
      return NextResponse.json({ error: 'Nama mata kuliah wajib diisi' }, { status: 400 })
    }

    if (kode) {
      const existing = await prisma.mataKuliah.findUnique({ where: { kode } })
      if (existing) {
        return NextResponse.json({ error: 'Kode mata kuliah sudah ada' }, { status: 400 })
      }
    }

    const mk = await prisma.mataKuliah.create({
      data: {
        nama,
        kode: kode || null,
        deskripsi: deskripsi || null,
      },
    })

    return NextResponse.json(mk, { status: 201 })
  } catch (error) {
    if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
      return NextResponse.json({ error: (error as Error).message }, { status: 403 })
    }
    console.error('Create mata kuliah error:', error)
    return NextResponse.json({ error: 'Gagal menambahkan mata kuliah' }, { status: 500 })
  }
}
