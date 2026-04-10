import { prisma } from '@/lib/prisma'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import KelasList from '@/components/kelas/KelasList'

export const dynamic = 'force-dynamic'

export default async function KelasPage() {
  const kelas = await prisma.kelas.findMany({
    where: { status: 'PUBLISHED' },
    include: {
      mataKuliah: { select: { id: true, nama: true, kode: true } },
      tutor: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: { jadwal: 'asc' },
  })

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex-1">
        <div className="bg-royal-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-white">Daftar Kelas</h1>
            <p className="text-royal-200 mt-2">
              Pilih kelas yang sesuai dengan kebutuhan belajar kamu
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <KelasList kelas={kelas as any} />
        </div>
      </div>

      <Footer />
    </div>
  )
}
