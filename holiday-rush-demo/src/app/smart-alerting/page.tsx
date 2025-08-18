import SmartAlertingDemo from '@/components/SmartAlertingDemo'
import Header from '@/components/Header'

export default function SmartAlertingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8">
        <SmartAlertingDemo />
      </main>
    </div>
  )
}

export const metadata = {
  title: 'Smart Alerting Demo - Holiday Rush Demo',
  description: 'Test different error scenarios and see how smart alerting handles them during holiday traffic.',
}