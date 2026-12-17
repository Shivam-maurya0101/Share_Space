import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AvailabilityCalendar } from '@/components/resources/AvailabilityCalendar'
import { ResourceGallery } from '@/components/resources/ResourceGallery'
import { ResourceSpecifications } from '@/components/resources/ResourceSpecifications'
import { EligibilityBadge, ResourceStatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { PageSkeleton } from '@/components/ui/LoadingSkeleton'
import { ErrorState } from '@/components/ui/ErrorState'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { api, ApiError } from '@/services/api'
import type { Resource, TimeSlot } from '@/data/types'
import { formatDateTime, formatMoney } from '@/utils/format'

export function ResourceDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [resource, setResource] = useState<Resource | null>(null)
  const [error, setError] = useState('')
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [purpose, setPurpose] = useState('')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    void api
      .getResource(id)
      .then((item) => {
        setResource(item)
        if (user) void api.markViewed(item.id, user.id)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load resource.'))
  }, [id, user])

  if (error) return <ErrorState body={error} />
  if (!resource) return <PageSkeleton />

  const listing = resource
  const days = api.calendar(listing)
  const eligible =
    user?.role !== 'student' ||
    listing.trainingRequired.every((item) => user.training.includes(item))

  async function submit() {
    if (!user) {
      navigate('/login')
      return
    }
    if (!slot) return
    if (purpose.trim().length < 8) return
    setLoading(true)
    try {
      const booking = await api.createBooking({
        resourceId: listing.id,
        userId: user.id,
        start: slot.start,
        end: slot.end,
        purpose,
      })
      push({ tone: 'success', title: 'Request submitted', body: `Reference ${booking.reference}` })
      navigate(`/booking/${booking.id}`)
    } catch (err) {
      push({
        tone: 'error',
        title: 'Booking failed',
        body: err instanceof ApiError ? err.message : 'Could not submit the request.',
      })
    } finally {
      setLoading(false)
    }
  }

  async function waitlist() {
    if (!user) {
      navigate('/login')
      return
    }
    const entry = await api.joinWaitlist(listing.id, user.id)
    push({ tone: 'info', title: 'Added to waitlist', body: `You are in position ${entry.position}.` })
    if (user.role === 'student') navigate('/waiting-list')
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs
        items={[
          { label: 'Explore', to: '/explore' },
          { label: resource.name },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <ResourceGallery images={resource.images} name={resource.name} />
          <div className="mt-4 border-2 border-ink bg-white p-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/50">{resource.category}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="font-display text-4xl">{resource.name}</h1>
              <ResourceStatusBadge status={resource.status} />
            </div>
            <p className="mt-3 text-ink/80">{resource.description}</p>
            <p className="mt-3 text-sm">
              {resource.location} · {resource.building} · {resource.campusZone}
            </p>
            <p className="mt-1 text-sm">
              Owner {resource.ownerName} · {resource.department}
            </p>
          </div>
          <div className="mt-4">
            <h2 className="mb-2 font-display text-2xl">Specifications</h2>
            <ResourceSpecifications specs={resource.specs} />
          </div>
          <div className="mt-4 border-2 border-ink bg-white p-4">
            <h2 className="font-display text-2xl">Usage instructions</h2>
            <p className="mt-2 text-sm text-ink/80">{resource.usageInstructions}</p>
            {resource.deposit ? (
              <p className="mt-3 border-2 border-ink bg-cream px-3 py-2 text-sm">
                Refundable deposit {formatMoney(resource.deposit)} held against the student account until return.
              </p>
            ) : null}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="border-2 border-ink bg-white p-4 shadow-hard">
            <h2 className="font-display text-2xl">Eligibility</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {resource.eligibility.map((item) => (
                <EligibilityBadge key={item} ok label={item} />
              ))}
            </div>
            {resource.trainingRequired.length ? (
              <ul className="mt-3 list-disc pl-4 text-sm">
                {resource.trainingRequired.map((item) => (
                  <li key={item}>
                    Training: {item}{' '}
                    {user?.training.includes(item) ? (
                      <span className="font-semibold text-success">on file</span>
                    ) : (
                      <span className="font-semibold text-orange">missing</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink/70">No additional training required.</p>
            )}
          </div>

          <div className="border-2 border-ink bg-cream p-4">
            <p className="font-mono text-[11px] uppercase tracking-widest">Booking · step {step} of 6</p>
            <h2 className="font-display text-2xl">Request this resource</h2>
            <ol className="mt-3 space-y-1 font-mono text-[11px] uppercase text-ink/50">
              <li className={step >= 1 ? 'text-ink' : ''}>1. Select date</li>
              <li className={step >= 2 ? 'text-ink' : ''}>2. Select time slot</li>
              <li className={step >= 3 ? 'text-ink' : ''}>3. Purpose</li>
              <li className={step >= 4 ? 'text-ink' : ''}>4. Eligibility</li>
              <li className={step >= 5 ? 'text-ink' : ''}>5. Review</li>
              <li className={step >= 6 ? 'text-ink' : ''}>6. Submit</li>
            </ol>

            <div className="mt-4 max-h-80 overflow-y-auto bg-white p-2">
              <AvailabilityCalendar
                days={days}
                selected={slot}
                onSelect={(next) => {
                  setSlot(next)
                  setStep(Math.max(step, 2))
                }}
              />
            </div>

            <div className="mt-3">
              <Textarea
                label="Purpose"
                name="purpose"
                value={purpose}
                onChange={(event) => {
                  setPurpose(event.target.value)
                  setStep(Math.max(step, 3))
                }}
              />
            </div>

            <div className="mt-3 border-2 border-ink bg-white p-3 text-sm">
              <p className="font-semibold">Eligibility check</p>
              <p className={eligible ? 'text-success' : 'text-orange'}>
                {eligible
                  ? 'Your training record covers this listing.'
                  : 'You can still submit. A lab manager must verify training before approval.'}
              </p>
            </div>

            {slot ? (
              <div className="mt-3 border-2 border-ink bg-white p-3 text-sm">
                <p className="font-semibold">Review</p>
                <p>
                  {formatDateTime(slot.start)} — {formatDateTime(slot.end)}
                </p>
                <p>{purpose || 'Purpose not entered yet.'}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink/60">Unavailable slots cannot be selected.</p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <Button
                loading={loading}
                disabled={!slot || purpose.trim().length < 8}
                onClick={() => {
                  setStep(6)
                  void submit()
                }}
              >
                Submit request
              </Button>
              <Button variant="ghost" onClick={() => void waitlist()}>
                Join waiting list
              </Button>
              {!user ? (
                <p className="text-xs">
                  <Link to="/login" className="font-semibold text-cobalt">
                    Log in
                  </Link>{' '}
                  to complete a booking.
                </p>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
