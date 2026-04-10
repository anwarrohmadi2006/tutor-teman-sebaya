import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'ADMIN' && user.role !== 'TUTOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { materiLink } = body

    const kelas = await prisma.kelas.update({
      where: { id: params.id },
      data: { materiLink: materiLink || null },
    })

    return NextResponse.json(kelas)
  } catch (error) {
    console.error('Update materi error:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate materi' },
      { status: 500 }
    )
  }
}
