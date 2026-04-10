export const runtime = 'edge'

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Providers from './layout.client'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Tutor Teman Sebaya - Belajar Bareng, Lebih Mudah!',
  description: 'Platform bimbingan belajar peer-to-peer untuk mahasiswa. Daftar kelas, bayar HTM, dan belajar bareng teman sebaya.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-gray-50`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

