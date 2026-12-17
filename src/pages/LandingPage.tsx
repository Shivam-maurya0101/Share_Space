import { Link } from 'react-router-dom'
import { HERO_IMAGE } from '@/data/seed'
import { getStore } from '@/services/mockStore'

const steps = [
  { n: '01', title: 'Discover', body: 'Search equipment, laboratories, and rooms still sitting idle on campus.' },
  { n: '02', title: 'Request', body: 'Pick a live slot, state a purpose, and run eligibility against your training record.' },
  { n: '03', title: 'Get approved', body: 'Owners and lab managers decide — approve, reject, or waitlist — with a written note.' },
  { n: '04', title: 'Use', body: 'Collect with a QR handover and a before-use condition report.' },
  { n: '05', title: 'Return', body: 'Scan out, photograph the final state, and close the audit trail.' },
]

export function LandingPage() {
  const store = getStore()
  const available = store.resources.filter((item) => item.status === 'available').length

  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-0 px-4 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-14">
        <div className="border-2 border-ink bg-white p-6 shadow-harder sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-cobalt">Riverside College · SHARESPACE</p>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-6xl">Make more of what we already have.</h1>
          <p className="mt-5 max-w-xl text-lg text-ink/75">
            Cameras sit in cages. Labs sit empty after 18:00. Seminar rooms go unused between teaching blocks.
            SHARESPACE is the controlled layer that lets students use them — with owners still in charge of access,
            safety, and return.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex h-12 items-center border-2 border-ink bg-cobalt px-5 font-semibold text-white shadow-hard"
            >
              Explore Resources
            </Link>
            <Link
              to="/register"
              className="inline-flex h-12 items-center border-2 border-ink bg-white px-5 font-semibold shadow-hard"
            >
              List a Resource
            </Link>
          </div>
          <p className="mt-6 inline-block border-2 border-ink bg-lime px-3 py-1 font-mono text-xs uppercase">
            {available} resources open for request right now
          </p>
        </div>
        <div className="relative border-2 border-ink lg:border-l-0">
          <img
            src={HERO_IMAGE}
            alt="University makerspace with benches, tools, and fabrication equipment"
            className="h-full min-h-80 w-full object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4 border-2 border-ink bg-paper p-3 shadow-hard">
            <p className="font-mono text-[11px] uppercase tracking-widest">Live cage board</p>
            <p className="font-display text-xl">Media Lab · Computer Lab 3 · Seminar A</p>
          </div>
        </div>
      </section>

      <section className="border-y-2 border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">The problem</p>
            <h2 className="mt-3 font-display text-4xl">Underused inventory is still locked inventory.</h2>
            <p className="mt-4 text-paper/75">
              Most campus resources are already purchased, insured, and stored. The failure is access: paper logs,
              unclear eligibility, no condition record, and no one accountable when something comes back late or damaged.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">The control layer</p>
            <h2 className="mt-3 font-display text-4xl">Sharing without losing the keys.</h2>
            <p className="mt-4 text-paper/75">
              Students request. Owners approve. Managers verify training for restricted labs. Every handover is a QR
              scan plus photographs. The history is an audit trail, not a spreadsheet in a shared drive.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-cobalt">What moves</p>
        <h2 className="mt-2 font-display text-4xl">Three kinds of campus resource.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Equipment',
              body: 'DSLRs, workstations, projectors, electronics kits — items that leave a store and must come back.',
              to: '/explore?category=equipment',
            },
            {
              title: 'Laboratories',
              body: 'Computer, electronics, and robotics labs. Restricted rooms stay gated by training and supervision.',
              to: '/explore?category=laboratory',
            },
            {
              title: 'Spaces',
              body: 'Seminar rooms, classrooms, meeting rooms released between the teaching timetable.',
              to: '/explore?category=space',
            },
          ].map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="border-2 border-ink bg-white p-5 text-ink no-underline shadow-hard hover:translate-x-px hover:translate-y-px"
            >
              <h3 className="font-display text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{item.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-t-2 border-ink bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-4xl">How it works</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-5">
            {steps.map((step) => (
              <div key={step.n} className="border-2 border-ink bg-white p-4">
                <p className="font-mono text-xs text-cobalt">{step.n}</p>
                <h3 className="mt-2 font-display text-2xl">{step.title}</h3>
                <p className="mt-2 text-sm text-ink/70">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-4xl">Trust is operational, not decorative.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'Verified users', body: 'College email, student ID, and department on every account.' },
            { title: 'Controlled access', body: 'Owners decide. Restricted labs need a manager’s training check.' },
            { title: 'QR handover', body: 'Collection and return are scans against a booking reference, not a handshake.' },
            { title: 'Condition reports', body: 'Before and after photographs sit on the same timeline as approvals.' },
          ].map((item) => (
            <div key={item.title} className="border-2 border-ink bg-white p-4">
              <div className="mb-3 h-2 w-10 bg-lime" />
              <h3 className="font-display text-xl">{item.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
