import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRScanner } from '@/components/accountability/QRScanner'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { api, ApiError } from '@/services/api'

export function CheckInPage() {
  const { user } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'in' | 'out'>('in')
  const [loading, setLoading] = useState(false)

  async function handle(code: string) {
    if (!user) return
    setLoading(true)
    try {
      const booking = mode === 'in' ? await api.checkIn(code, user) : await api.checkOut(code, user)
      push({
        tone: 'success',
        title:
          mode === 'in'
            ? 'Check-in recorded'
            : booking.status === 'completed'
              ? 'Return confirmed'
              : 'Return submitted',
        body: booking.reference,
      })
      navigate(`/booking/${booking.id}`)
    } catch (error) {
      push({
        tone: 'error',
        title: 'Scan failed',
        body: error instanceof ApiError ? error.message : 'Could not read that code.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl">
      <Breadcrumbs items={[{ label: 'QR handover' }]} />
      <h1 className="font-display text-4xl">Collection and return</h1>
      <p className="mt-2 text-sm text-ink/70">
        This scanner is a mock camera. Use Scan to simulate a read, or type a booking reference such as SS-20418-19.
      </p>
      <div className="mt-4 flex gap-2">
        <Button variant={mode === 'in' ? 'primary' : 'ghost'} onClick={() => setMode('in')}>
          Check in
        </Button>
        <Button variant={mode === 'out' ? 'ink' : 'ghost'} onClick={() => setMode('out')}>
          Return
        </Button>
      </div>
      <div className="mt-4">
        <QRScanner onScan={handle} loading={loading} />
      </div>
    </div>
  )
}
