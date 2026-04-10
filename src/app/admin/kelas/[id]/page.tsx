'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Users, Calendar, Clock, CreditCard, ExternalLink, FileText } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Modal from '@/components/ui/Modal'
import KelasForm from '@/components/forms/KelasForm'
import MeetLinkForm from '@/components/forms/MeetLinkForm'
import MateriForm from '@/components/forms/MateriForm'
import RangkumanForm from '@/components/forms/RangkumanForm'
import { formatCurrency, formatDate, getKelasStatusLabel, getPaymentStatusLabel } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function AdminKelasDetailPage() {
  const params = useParams()
  const [kelas, setKelas] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [modalType, setModalType] = useState<string | null>(null)
  const [mataKuliah, setMataKuliah] = useState<any[]>([])
  const [tutors, setTutors] = useState<any[]>([])

  useEffect(() => {
    fetchKelas()
    fetchOptions()
  }, [params.id])

  const fetchKelas = async () => {
    try {
      const res = await fetch(`/api/kelas/${params.id}`)
      const data = await res.json()
      setKelas(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchOptions = async () => {
    try {
      const [mkRes, tutorRes] = await Promise.all([
        fetch('/api/admin/mata-kuliah'),
        fetch('/api/admin/tutors'),
      ])
      const mk = await mkRes.json()
      const tutors = await tutorRes.json()
      setMataKuliah(mk)
      setTutors(tutors)
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return <Spinner size="lg" />
  if (!kelas) return <div>Kelas tidak ditemukan</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/kelas">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-royal-800 to-royal-700 p-6">
          <div className="flex items-center gap-3 mb-3">
            <Badge variant={kelas.status === 'PUBLISHED' ? 'success' : 'warning'}>
              {getKelasStatusLabel(kelas.status)}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-white">{kelas.nama}</h1>
          <p className="text-royal-200 mt-1">{kelas.mataKuliah.nama}</p>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
              <div className="bg-gray-50 rounded-lg p-3">
                <Calendar className="h-5 w-5 text-royal-600 mb-1" />
                <p className="text-xs text-gray-500">Jadwal</p>
                <p className="text-sm font-medium">{formatDate(kelas.jadwal)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <Clock className="h-5 w-5 text-royal-600 mb-1" />
                <p className="text-xs text-gray-500">Durasi</p>
                <p className="text-sm font-medium">{kelas.durasi} menit</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <Users className="h-5 w-5 text-royal-600 mb-1" />
                <p className="text-xs text-gray-500">Peserta</p>
                <p className="text-sm font-medium">{kelas._count?.enrollments || 0}/{kelas.kuota}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <CreditCard className="h-5 w-5 text-royal-600 mb-1" />
                <p className="text-xs text-gray-500">HTM</p>
                <p className="text-sm font-medium">{kelas.htm === 0 ? 'Gratis' : formatCurrency(kelas.htm)}</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => setModalType('edit')}>
              Edit Kelas
            </Button>
          </div>

          {kelas.deskripsi && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Deskripsi</h3>
              <p className="text-gray-600 text-sm">{kelas.deskripsi}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <ExternalLink className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-gray-900">Google Meet</h3>
              </div>
              {kelas.meetLink ? (
                <a href={kelas.meetLink} target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:underline break-all">
                  {kelas.meetLink}
                </a>
              ) : (
                <p className="text-sm text-gray-500">Belum diatur</p>
              )}
              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setModalType('meet')}>
                {kelas.meetLink ? 'Edit' : 'Tambah'} Link
              </Button>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Materi</h3>
              </div>
              <p className="text-sm text-gray-500">{kelas.materiLink ? 'Tersedia' : 'Belum diatur'}</p>
              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setModalType('materi')}>
                {kelas.materiLink ? 'Edit' : 'Tambah'} Materi
              </Button>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">Rangkuman</h3>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2">{kelas.rangkuman || 'Belum ada'}</p>
              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setModalType('rangkuman')}>
                {kelas.rangkuman ? 'Edit' : 'Tambah'} Rangkuman
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Peserta */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Daftar Peserta ({kelas.enrollments?.length || 0})</h3>
        {kelas.enrollments?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-2 text-left font-semibold text-gray-600">Nama</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-600">Status Bayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {kelas.enrollments.map((en: any) => (
                  <tr key={en.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium">{en.user.name}</td>
                    <td className="px-4 py-2 text-gray-500">{en.user.email}</td>
                    <td className="px-4 py-2">
                      <Badge variant={en.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                        {getPaymentStatusLabel(en.paymentStatus)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">Belum ada peserta</p>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={modalType === 'edit'} onClose={() => setModalType(null)} title="Edit Kelas" size="lg">
        <KelasForm
          mataKuliahOptions={mataKuliah.map(m => ({ value: m.id, label: m.nama }))}
          tutorOptions={tutors.map(t => ({ value: t.id, label: t.name }))}
          initialData={kelas}
          isEdit
        />
      </Modal>
      <Modal isOpen={modalType === 'meet'} onClose={() => setModalType(null)} title="Link Google Meet">
        <MeetLinkForm kelasId={kelas.id} currentLink={kelas.meetLink} onSuccess={() => { setModalType(null); fetchKelas() }} />
      </Modal>
      <Modal isOpen={modalType === 'materi'} onClose={() => setModalType(null)} title="Link Materi">
        <MateriForm kelasId={kelas.id} currentLink={kelas.materiLink} onSuccess={() => { setModalType(null); fetchKelas() }} />
      </Modal>
      <Modal isOpen={modalType === 'rangkuman'} onClose={() => setModalType(null)} title="Rangkuman Kelas">
        <RangkumanForm kelasId={kelas.id} currentRangkuman={kelas.rangkuman} onSuccess={() => { setModalType(null); fetchKelas() }} />
      </Modal>
    </div>
  )
}
