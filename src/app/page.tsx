import Link from 'next/link'
import { BookOpen, Users, GraduationCap, CreditCard, ArrowRight, CheckCircle } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export default function HomePage() {
  const steps = [
    {
      number: '01',
      title: 'Daftar',
      description: 'Buat akun gratis dengan email kampus kamu. Proses cepat, langsung bisa akses semua kelas.',
      icon: CheckCircle,
    },
    {
      number: '02',
      title: 'Pilih Kelas',
      description: 'Jelajahi berbagai mata kuliah yang tersedia. Pilih sesuai kebutuhan dan jadwal kamu.',
      icon: GraduationCap,
    },
    {
      number: '03',
      title: 'Bayar & Belajar',
      description: 'Selesaikan pembayaran (jika ada HTM) dan akses materi serta Google Meet untuk belajar bareng.',
      icon: CreditCard,
    },
  ]

  const stats = [
    { value: '50+', label: 'Kelas Aktif' },
    { value: '200+', label: 'Peserta Terdaftar' },
    { value: '30+', label: 'Tutor Berpengalaman' },
    { value: '15+', label: 'Mata Kuliah' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-royal-800 via-royal-700 to-royal-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-6">
              <BookOpen className="h-4 w-4 text-lime-400" />
              <span className="text-sm font-medium text-lime-300">Platform Bimbingan Belajar</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Belajar Bareng,
              <span className="text-lime-400 block">Lebih Mudah!</span>
            </h1>
            <p className="text-lg sm:text-xl text-royal-200 leading-relaxed mb-8 max-w-2xl">
              Platform bimbingan belajar peer-to-peer yang menghubungkan mahasiswa
              untuk saling membantu dalam perkuliahan. Dikelola oleh HMPS Informatika.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/kelas"
                className="bg-lime-500 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-lime-600 transition-colors flex items-center justify-center gap-2"
              >
                Lihat Kelas <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/register"
                className="bg-white/10 backdrop-blur text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-white/20 transition-colors flex items-center justify-center"
              >
                Daftar Gratis
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl sm:text-4xl font-bold text-royal-800">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Cara Bergabung
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Tiga langkah mudah untuk mulai belajar bareng
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.number}
                  className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg hover:border-royal-200 transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-royal-800 text-white w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg">
                      {step.number}
                    </div>
                    <Icon className="h-6 w-6 text-lime-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-royal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Siap Mulai Belajar?
          </h2>
          <p className="text-royal-200 max-w-xl mx-auto mb-8">
            Bergabung dengan ratusan mahasiswa lainnya dan tingkatkan pemahamanmu bersama tutor teman sebaya.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-lime-500 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-lime-600 transition-colors"
          >
            Daftar Sekarang <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
