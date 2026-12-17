import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface Props {
  onScan: (code: string) => Promise<void> | void
  loading?: boolean
}

export function QRScanner({ onScan, loading }: Props) {
  const [manual, setManual] = useState('')
  const [scanning, setScanning] = useState(false)

  const [scanError, setScanError] = useState('')

  async function simulate() {
    const code = manual.trim()
    if (!code) {
      setScanError('Enter a booking reference before scanning.')
      return
    }
    setScanError('')
    setScanning(true)
    await new Promise((resolve) => setTimeout(resolve, import.meta.env.MODE === 'test' ? 0 : 900))
    setScanning(false)
    await onScan(code)
  }

  return (
    <div className="border-2 border-ink bg-ink p-4 text-paper">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Camera viewfinder</p>
      <div className="relative mt-3 aspect-square max-h-64 overflow-hidden border-2 border-lime bg-[#111]">
        <div className="absolute inset-8 border-2 border-lime/80" />
        <div className={`absolute inset-x-8 h-0.5 bg-lime ${scanning ? 'animate-pulse top-1/2' : 'top-10'}`} />
        <p className="absolute inset-x-0 bottom-3 text-center font-mono text-[11px] text-lime">
          {scanning ? 'Reading code…' : 'Align the booking QR inside the frame'}
        </p>
      </div>
      <div className="mt-4 space-y-3 bg-paper p-3 text-ink">
        <Input
          label="Or enter booking reference"
          name="qr"
          value={manual}
          error={scanError}
          onChange={(event) => setManual(event.target.value)}
          placeholder="SS-20418-19"
        />
        <div className="flex flex-wrap gap-2">
          <Button loading={scanning || loading} onClick={() => void simulate()}>
            Scan code
          </Button>
          <Button
            variant="ink"
            loading={loading}
            onClick={() => {
              if (manual.trim()) void onScan(manual.trim())
            }}
          >
            Submit reference
          </Button>
        </div>
      </div>
    </div>
  )
}
