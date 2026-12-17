import type { Metadata } from 'next'
import { loadSiteData } from '@/lib/site-data'
import { splitRoute } from '@/lib/route-data'
import { routeProjector } from '@/lib/route-sketch'
import { CERT_NAME, certDate } from '@/lib/certificate'
import Nav from '@/components/Nav'
import PrintButton from '@/components/PrintButton'

export const revalidate = 300

export const metadata: Metadata = {
  title: "Ryan's Walk — Certificate",
  description: 'Certificate of completion: 3,000 miles on foot from Playa Vista to Manhattan.',
}

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

export default async function CertificatePage() {
  const { challenge, progress, finish, summary, routePoints } = await loadSiteData()
  const { toPath } = routeProjector(600, 130, 4)
  const route = routePoints.length > 1 ? splitRoute(progress.total_miles, routePoints) : null

  return (
    <main style={{ minHeight: '100vh', background: '#0B0B0C' }}>
      <div className="no-print"><Nav complete={finish.finished} /></div>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '40px var(--site-gutter) 80px' }}>
        {finish.finished && finish.finishDate ? (
          <>
            <article className="cert" aria-label="Certificate of completion">
              <div className="cert-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/mark.png" alt="" className="cert-mark" />
                <p className="cert-kicker">Ryan&apos;s Walk · {challenge.year}</p>
                <h1 className="cert-title">Certificate of Completion</h1>
                <p className="cert-text">This certifies that</p>
                <p className="cert-name">{CERT_NAME}</p>
                <p className="cert-text">
                  walked <strong>{fmt(challenge.target_miles)} miles</strong> on foot, from Playa Vista, Los Angeles
                  to Manhattan, New York, between {certDate(challenge.start_date)} and {certDate(finish.finishDate)}.
                </p>

                {route && (
                  <svg viewBox="0 0 600 140" className="cert-route" aria-hidden>
                    <path d={toPath(route.walked)} fill="none" stroke="#B5300E" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}

                <dl className="cert-stats">
                  <div><dt>Steps</dt><dd>{fmt(summary.totalSteps)}</dd></div>
                  <div><dt>States</dt><dd>{summary.states.length}</dd></div>
                  <div><dt>Cities</dt><dd>{summary.citiesPassed}</dd></div>
                  <div><dt>Days early</dt><dd>{finish.daysEarly ?? 0}</dd></div>
                </dl>

                <div className="cert-foot">
                  <span>Finished {certDate(finish.finishDate)}</span>
                  <span>ryanswalk.com</span>
                </div>
              </div>
            </article>

            <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 28 }}>
              <a href="/certificate/image" download="ryans-walk-certificate.png" className="hero-cta">Download image</a>
              <PrintButton className="hero-link" />
              <a href="/wrapped" className="hero-link">{challenge.year} Wrapped</a>
            </div>
          </>
        ) : (
          <div className="cert cert-locked">
            <div className="cert-inner">
              <p className="cert-kicker">Certificate of Completion</p>
              <h1 className="cert-title">Unlocks in Manhattan</h1>
              <p className="cert-text">
                {fmt(Math.max(0, challenge.target_miles - progress.total_miles), 1)} miles to go. The certificate appears
                here the day Ryan crosses {fmt(challenge.target_miles)} miles.
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
