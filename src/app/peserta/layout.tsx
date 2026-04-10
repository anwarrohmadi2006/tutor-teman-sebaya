import DashboardLayout from '@/components/layout/DashboardLayout'

export default function PesertaLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="PESERTA" title="Dashboard Peserta">
      {children}
    </DashboardLayout>
  )
}
