import { readFile } from 'fs/promises'
import path from 'path'
import { ImageResponse } from 'next/og'
import { loadSiteData } from '@/lib/site-data'
import { splitRoute } from '@/lib/route-data'
import { routeProjector } from '@/lib/route-sketch'
import { CERT_NAME, certDate } from '@/lib/certificate'

// Downloadable finisher certificate (letter landscape at 150 dpi)
export const revalidate = 300
const W = 1650
const H = 1275

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export async function GET() {
  const { challenge, progress, finish, summary, routePoints } = await loadSiteData()
  if (!finish.finished || !finish.finishDate) {
    return new Response('The certificate unlocks when the walk is finished.', { status: 404 })
  }

  const mark = `data:image/png;base64,${(await readFile(path.join(process.cwd(), 'public/brand/mark.png'))).toString('base64')}`
  const { toPath } = routeProjector(1000, 200, 6)
  const route = routePoints.length > 1 ? splitRoute(progress.total_miles, routePoints) : null
  const red = '#B5300E'
  const ink = '#2A241C'

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#F6EFDD', padding: 40 }}>
        <div
          style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            border: `4px solid ${red}`, padding: '60px 110px', color: ink, fontFamily: 'sans-serif',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={mark} height={70} width={Math.round((70 * 832) / 464)} />
          <div style={{ display: 'flex', fontSize: 24, letterSpacing: 8, color: red, marginTop: 18, textTransform: 'uppercase' }}>
            {`Ryan's Walk · ${challenge.year}`}
          </div>
          <div style={{ display: 'flex', fontSize: 76, fontWeight: 800, marginTop: 16 }}>Certificate of Completion</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#4A4136', marginTop: 34 }}>This certifies that</div>
          <div style={{ display: 'flex', fontSize: 110, color: red, fontStyle: 'italic', marginTop: 6 }}>{CERT_NAME}</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#4A4136', textAlign: 'center', marginTop: 12, maxWidth: 1200, lineHeight: 1.45 }}>
            {`walked ${fmt(challenge.target_miles)} miles on foot from Playa Vista, Los Angeles to Manhattan, New York, between ${certDate(challenge.start_date)} and ${certDate(finish.finishDate)}.`}
          </div>
          {route && (
            <svg width={1000} height={210} viewBox="0 0 1000 210" style={{ marginTop: 28 }}>
              <path d={toPath(route.walked)} fill="none" stroke={red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <div style={{ display: 'flex', gap: 80, marginTop: 24 }}>
            {[
              ['Steps', fmt(summary.totalSteps)],
              ['States', String(summary.states.length)],
              ['Cities', String(summary.citiesPassed)],
              ['Days early', String(finish.daysEarly ?? 0)],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: 20, letterSpacing: 4, color: '#7A6A55', textTransform: 'uppercase' }}>{label}</span>
                <span style={{ fontSize: 44, fontWeight: 800 }}>{value}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: 'auto', fontSize: 20, letterSpacing: 4, color: '#7A6A55', textTransform: 'uppercase' }}>
            <span>{`Finished ${certDate(finish.finishDate)}`}</span>
            <span>ryanswalk.com</span>
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { 'Content-Disposition': 'inline; filename="ryans-walk-certificate.png"' },
    }
  )
}
