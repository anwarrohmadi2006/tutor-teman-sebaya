import DashboardLayout from '@/components/layout/DashboardLayout'

export default function TutorLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="TUTOR" title="Dashboard Tutor">
      {children}
    </DashboardLayout>
  )
}
