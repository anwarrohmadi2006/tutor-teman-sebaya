import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth'

export async function GET() {
  try {
    await requireRole(['ADMIN'])

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      totalKelas,
      totalPeserta,
      totalTutor,
      pembayaranPaid,
      kelasBulanIni,
      pesertaBulanIni,
    ] = await Promise.all([
      prisma.kelas.count(),
      prisma.user.count({ where: { role: 'PESERTA' } }),
      prisma.user.count({ where: { role: 'TUTOR' } }),
      prisma.pembayaran.aggregate({
        where: { status: 'PAID' },
        _sum: { amount: true },
      }),
      prisma.kelas.count({
        where: { createdAt: { gte: startOfMonth } },
      }),
      prisma.user.count({
        where: {
          role: 'PESERTA',
          createdAt: { gte: startOfMonth },
        },
      }),
    ])

    return NextResponse.json({
      totalKelas,
      totalPeserta,
      totalTutor,
      totalPendapatan: pembayaranPaid._sum.amount || 0,
      kelasBulanIni,
      pesertaBulanIni,
    })
  } catch (error) {
    if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
      return NextResponse.json({ error: (error as Error).message }, { status: 403 })
    }
    console.error('Get stats error:', error)
    return NextResponse.json({ error: 'Gagal mengambil statistik' }, { status: 500 })
  }
}
