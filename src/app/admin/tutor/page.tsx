'use client'

import { useEffect, useState } from 'react'
import { Users, Plus } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import Modal from '@/components/ui/Modal'
import TutorForm from '@/components/forms/TutorForm'
import toast from 'react-hot-toast'

interface Tutor {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  _count: { tutorKelas: number }
}

export default function AdminTutorPage() {
  const [tutors, setTutors] = useState<Tutor[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => { fetchTutors() }, [])

  const fetchTutors = async () => {
    try {
      const res = await fetch('/api/admin/tutors')
      const data = await res.json()
      setTutors(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner size="lg" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Kelola Tutor</h2>
          <p className="text-gray-500 mt-1">Tambah dan kelola akun tutor</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> Tambah Tutor
        </Button>
      </div>

      {tutors.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Tutor</h3>
          <p className="text-gray-500 mb-6">Mulai dengan menambahkan tutor pertama</p>
          <Button onClick={() => setShowModal(true)}>Tambah Tutor</Button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Nama</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Role</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Kelas Diampu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tutors.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{t.name}</td>
                    <td className="px-4 py-3 text-gray-600">{t.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={t.role === 'ADMIN' ? 'danger' : 'info'}>
                        {t.role === 'ADMIN' ? 'Admin' : 'Tutor'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{t._count.tutorKelas} kelas</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Tutor">
        <TutorForm onSuccess={() => { setShowModal(false); fetchTutors() }} />
      </Modal>
    </div>
  )
}
