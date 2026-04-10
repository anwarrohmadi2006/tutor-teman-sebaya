import { Role, KelasStatus, PaymentStatus } from '@prisma/client'

export type { Role, KelasStatus, PaymentStatus }

export interface UserSession {
  id: string
  email: string
  name: string
  role: Role
  image?: string | null
}

export interface KelasWithRelations {
  id: string
  nama: string
  deskripsi: string | null
  mataKuliahId: string
  tutorId: string
  jadwal: string | Date
  durasi: number
  htm: number
  kuota: number
  status: KelasStatus
  meetLink: string | null
  materiLink: string | null
  rangkuman: string | null
  calendarEventId: string | null
  createdAt: string | Date
  updatedAt: string | Date
  mataKuliah: {
    id: string
    nama: string
    kode: string | null
  }
  tutor: {
    id: string
    name: string
    email: string
  }
  enrollments: EnrollmentWithUser[]
  _count?: {
    enrollments: number
  }
}

export interface EnrollmentWithUser {
  id: string
  userId: string
  kelasId: string
  paymentStatus: PaymentStatus
  transactionId: string | null
  paidAt: string | Date | null
  createdAt: string | Date
  user: {
    id: string
    name: string
    email: string
  }
  kelas?: KelasWithRelations
}

export interface PembayaranWithRelations {
  id: string
  orderId: string
  userId: string
  kelasId: string
  amount: number
  status: PaymentStatus
  midtransToken: string | null
  midtransData: any
  createdAt: string | Date
  updatedAt: string | Date
}

export interface StatsData {
  totalKelas: number
  totalPeserta: number
  totalTutor: number
  totalPendapatan: number
  kelasBulanIni: number
  pesertaBulanIni: number
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
