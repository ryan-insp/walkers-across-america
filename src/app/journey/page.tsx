import type { Metadata } from 'next'
import { format, parseISO } from 'date-fns'
import { loadSiteData } from '@/lib/site-data'
import { generateMilestones } from '@/lib/milestones'
import Nav from '@/components/Nav'

export const revalidate = 300

export const metadata: Metadata = {
  title: "Ryan's Walk — The Journey",
  description: 'Month by month, from Playa Vista to Manhattan.',
}

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

type Event =
  | { kind: 'city'; date: string; city: string; state: string; mile: number; photoUrl: string }
  | { kind: 'milestone'; date: string; title: string; body: string }
  | { kind: 'finish'; date: string; daysEarly: number | null }

export default async function JourneyPage() {
  const { challenge, activities, routePoints, postcards, summary, finish } = await loadSiteData()

  // City arrivals come from postcards; other milestones are derived the same way sync does
  const events: Event[] = [
    ...postcards.map((p) => ({ kind: 'city' as const, date: p.date, city: p.city, state: p.state, mile: p.mile, photoUrl: p.photoUrl })),
    ...generateMilestones(activities, challenge, routePoints)
      .filter((m) => m.milestone_type !== 'checkpoint' && !(m.milestone_type === 'percent_10' && m.trigger_value === 100))
      .map((m) => ({ kind: 'milestone' as const, date: m.milestone_date, title: m.title, body: m.body })),
    ...(finish.finishDate ? [{ kind: 'finish' as const, date: finish.finishDate, daysEarly: finish.daysEarly }] : []),
  ].sort((a, b) => a.date.localeCompare(b.date) || order(a) - order(b))

  const maxMonth = Math.max(1, ...summary.months.map((m) => m.miles))

  return (
    <main style={{ minHeight: '100vh', background: '#0B0B0C' }}>
      <Nav complete={finish.finished} />
      <section style={{ maxWidth: 'var(--site-max)', margin: '0 auto', padding: '48px var(--site-gutter) 24px' }}>
        <div className="section-label" style={{ color: '#EE4417' }}>Playa Vista → Manhattan · {challenge.year}</div>
        <h1 className="font-display" style={{ fontSize: 'clamp(2.25rem, 6vw, 4rem)', fontWeight: 800, letterSpacing: '-0.035em', color: '#F4F1EA', margin: '0 0 12px', lineHeight: 1 }}>
          The Journey
        </h1>
        <p style={{ color: '#ABA69C', fontSize: 'clamp(1rem, 2vw, 1.15rem)', margin: 0, maxWidth: 640, lineHeight: 1.5 }}>
          {fmt(summary.totalMiles)} miles, month by month: every city reached and every milestone along the way.
        </p>
      </section>

      <section style={{ maxWidth: 'var(--site-max)', margin: '0 auto', padding: '24px var(--site-gutter) 96px' }}>
        <ol className="timeline">
          {summary.months.map((m) => {
            const monthEvents = events.filter((e) => e.date.startsWith(m.month))
            return (
              <li key={m.month} className="tl-month">
                <div className="tl-head">
                  <h2 className="font-display">{format(parseISO(`${m.month}-01`), 'MMMM')}</h2>
                  <div className="tl-miles">
                    <span>{fmt(m.miles)} mi</span>
                    <span className="tl-bar"><span style={{ width: `${(m.miles / maxMonth) * 100}%` }} /></span>
                    <span className="tl-steps">{fmt(m.steps)} steps</span>
                  </div>
                </div>
                <ul className="tl-events">
                  {monthEvents.map((e, i) => (
                    <li key={i} className={`tl-event tl-${e.kind}`}>
                      <span className="tl-date">{format(parseISO(e.date), 'MMM d')}</span>
                      {e.kind === 'city' && (
                        <div className="tl-city">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={e.photoUrl} alt="" loading="lazy" />
                          <div>
                            <strong>Arrived in {e.city}, {e.state}</strong>
                            <span>Mile {fmt(e.mile)}</span>
                          </div>
                        </div>
                      )}
                      {e.kind === 'milestone' && (
                        <div>
                          <strong>{e.title}</strong>
                          {e.body && e.body !== e.title && <span>{e.body}</span>}
                        </div>
                      )}
                      {e.kind === 'finish' && (
                        <div>
                          <strong>🏁 Finished in Manhattan</strong>
                          <span>
                            {fmt(challenge.target_miles)} miles from Playa Vista
                            {e.daysEarly ? ` · ${e.daysEarly} ${e.daysEarly === 1 ? 'day' : 'days'} early` : ''}
                          </span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 40 }}>
          <a href="/wrapped" className="hero-cta">See {challenge.year} Wrapped →</a>
          <a href="/#postcards" className="hero-link">All postcards</a>
          {finish.finished && <a href="/certificate" className="hero-link">Certificate</a>}
        </div>
      </section>
    </main>
  )
}

/** Same-day ordering: city, then milestones, then the finish */
function order(e: Event): number {
  return e.kind === 'city' ? 0 : e.kind === 'milestone' ? 1 : 2
}
