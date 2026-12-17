import type { Metadata } from 'next'
import { format, parseISO } from 'date-fns'
import { loadSiteData } from '@/lib/site-data'
import ShareButton from '@/components/ShareButton'

export const revalidate = 300

export const metadata: Metadata = {
  title: "Ryan's Walk — 2026 Wrapped",
  description: 'A year of walking from Playa Vista to Manhattan, by the numbers.',
}

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

export default async function WrappedPage() {
  const { challenge, progress, finish, summary, stats, postcards } = await loadSiteData()
  const year = challenge.year
  const topState = [...summary.states].sort((a, b) => b.miles - a.miles)[0]
  const maxMonth = Math.max(1, ...summary.months.map((m) => m.miles))
  const finishedOn = finish.finishDate ? format(parseISO(finish.finishDate), 'MMMM d') : null
  const totalCities = 14

  return (
    <main className="wrapped">
      <header className="wrapped-top">
        <a href="/" aria-label="Back to Ryan's Walk">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.png" alt="" style={{ height: 22 }} />
        </a>
        <span>{year} Wrapped</span>
        <a href="/" className="wrapped-close" aria-label="Close">×</a>
      </header>

      <Slide tone="orange">
        <p className="w-kicker">Ryan&apos;s Walk</p>
        <h1 className="w-huge">{year}<br />Wrapped</h1>
        <p className="w-sub">
          {finish.finished ? 'Playa Vista to Manhattan. One year. Let’s look back.' : 'The year so far. Let’s look back.'}
        </p>
        <p className="w-hint">Scroll ↓</p>
      </Slide>

      <Slide tone="dark">
        <p className="w-kicker">You walked</p>
        <h2 className="w-big w-text-green">{fmt(summary.totalMiles, 1)}</h2>
        <p className="w-unit">miles</p>
        <p className="w-sub">That&apos;s {fmt(summary.totalSteps)} steps.</p>
      </Slide>

      {finish.finished ? (
        <Slide tone="green">
          <p className="w-kicker">On {finishedOn}</p>
          <h2 className="w-big">You made it<br />to Manhattan</h2>
          {finish.daysEarly !== null && finish.daysEarly > 0 && (
            <p className="w-sub">{finish.daysEarly} {finish.daysEarly === 1 ? 'day' : 'days'} ahead of the December 31 goal.</p>
          )}
        </Slide>
      ) : (
        <Slide tone="green">
          <p className="w-kicker">Still going</p>
          <h2 className="w-big">{fmt(challenge.target_miles - summary.totalMiles)}</h2>
          <p className="w-unit">miles to Manhattan</p>
        </Slide>
      )}

      {stats.bestDay && (
        <Slide tone="dark">
          <p className="w-kicker">Your biggest day</p>
          <h2 className="w-big w-text-orange">{fmt(stats.bestDay.miles, 1)} mi</h2>
          <p className="w-sub">{format(parseISO(stats.bestDay.date), 'EEEE, MMMM d')}</p>
        </Slide>
      )}

      {summary.bestMonth && (
        <Slide tone="dark">
          <p className="w-kicker">Your strongest month</p>
          <h2 className="w-big">{format(parseISO(`${summary.bestMonth.month}-01`), 'MMMM')}</h2>
          <p className="w-sub">{fmt(summary.bestMonth.miles)} miles</p>
          <div className="w-months" aria-label="Miles per month">
            {summary.months.map((m) => (
              <div key={m.month} className="w-month">
                <div
                  className={`w-bar${m.month === summary.bestMonth!.month ? ' w-bar-best' : ''}`}
                  style={{ height: `${(m.miles / maxMonth) * 100}%` }}
                  title={`${fmt(m.miles)} mi`}
                />
                <span>{format(parseISO(`${m.month}-01`), 'MMMMM')}</span>
              </div>
            ))}
          </div>
        </Slide>
      )}

      <Slide tone="orange">
        <p className="w-kicker">Longest streak at goal pace</p>
        <h2 className="w-big">{stats.longestGoalStreak} days</h2>
        <p className="w-sub">
          {stats.goalDays} days at {fmt(progress.target_pace_miles_per_day, 1)}+ miles. Best week: {stats.bestWeek ? `${fmt(stats.bestWeek.miles, 1)} mi` : '—'}.
        </p>
      </Slide>

      <Slide tone="dark">
        <p className="w-kicker">Across</p>
        <h2 className="w-big w-text-green">{summary.states.length} states</h2>
        {topState && <p className="w-sub">Most miles in {topState.name}: {fmt(topState.miles)}.</p>}
        <p className="w-states">{summary.states.map((s) => s.code).join(' · ')}</p>
      </Slide>

      <Slide tone="green">
        <p className="w-kicker">That&apos;s the same as</p>
        <h2 className="w-big">{fmt(summary.marathons, 0)} marathons</h2>
        <p className="w-sub">or {fmt(summary.centralParkLoops)} laps of Central Park.</p>
      </Slide>

      <Slide tone="dark">
        <p className="w-kicker">Postcards collected</p>
        <h2 className="w-big w-text-orange">{postcards.length} of {totalCities}</h2>
        <p className="w-states">{[...postcards].reverse().map((p) => p.city).join(' → ')}</p>
      </Slide>

      <Slide tone="orange">
        <h2 className="w-big">{finish.finished ? 'What a year.' : 'Keep going.'}</h2>
        <p className="w-sub">Share it with someone who cheered you on.</p>
        <div className="w-actions">
          <ShareButton
            className="w-btn w-btn-primary"
            url="https://www.ryanswalk.com/wrapped"
            title={`Ryan's Walk — ${year} Wrapped`}
            text={`${fmt(summary.totalMiles)} miles on foot${finish.finished ? ', Playa Vista to Manhattan' : ' so far'}.`}
          />
          <a className="w-btn" href="/journey">The journey</a>
          {finish.finished && <a className="w-btn" href="/certificate">Certificate</a>}
          <a className="w-btn" href="/">Home</a>
        </div>
      </Slide>
    </main>
  )
}

function Slide({ tone, children }: { tone: 'orange' | 'green' | 'dark'; children: React.ReactNode }) {
  return (
    <section className={`w-slide w-${tone}`}>
      <div className="w-inner">{children}</div>
    </section>
  )
}
