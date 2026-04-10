import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import KelasDetail from '@/components/kelas/KelasDetail'

export const dynamic = 'force-dynamic'

export default async function KelasDetailPage({ params }: { params: { id: string } }) {
  const kelas = await prisma.kelas.findUnique({
    where: { id: params.id },
    include: {
      mataKuliah: { select: { id: true, nama: true, kode: true } },
      tutor: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true } },
    },
  })

  if (!kelas) notFound()

  const user = await getCurrentUser()
  let enrollment = null

  if (user) {
    const dbEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_kelasId: {
          userId: user.id,
          kelasId: params.id,
        },
      },
      select: {
        id: true,
        paymentStatus: true,
      },
    })
    enrollment = dbEnrollment
  }

  // Hide protected content
  const safeKelas = {
    ...kelas,
    jadwal: kelas.jadwal.toISOString(),
    createdAt: kelas.createdAt.toISOString(),
    updatedAt: kelas.updatedAt.toISOString(),
    mataKuliah: kelas.mataKuliah,
    tutor: kelas.tutor,
    meetLink: enrollment?.paymentStatus === 'PAID' ? kelas.meetLink : null,
    materiLink: enrollment?.paymentStatus === 'PAID' ? kelas.materiLink : null,
    rangkuman: enrollment?.paymentStatus === 'PAID' ? kelas.rangkuman : null,
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <KelasDetail kelas={safeKelas as any} enrollment={enrollment as any} />
      </div>

      <Footer />
    </div>
  )
}
