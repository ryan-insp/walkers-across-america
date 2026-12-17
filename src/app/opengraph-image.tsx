import { readFile } from 'fs/promises'
import path from 'path'
import { ImageResponse } from 'next/og'
import { loadSiteData } from '@/lib/site-data'
import { splitRoute } from '@/lib/route-data'
import { routeProjector } from '@/lib/route-sketch'

// Link preview card for texts and social posts — refreshed with the page
export const revalidate = 300
export const alt = "Ryan's Walk — live progress from Playa Vista to Manhattan"
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const SKETCH = { w: 1060, h: 200 }

export default async function Image() {
  const { progress, challenge, routePoints, finish } = await loadSiteData()
  const { project, toPath } = routeProjector(SKETCH.w, SKETCH.h)

  const { walked, remaining, position } = routePoints.length > 1
    ? splitRoute(progress.total_miles, routePoints)
    : { walked: [], remaining: [], position: { lat: 33.9752, lng: -118.425 } }
  const [px, py] = project([position.lng, position.lat])
  const pct = Math.min(100, progress.percent_complete)
  const lockup = `data:image/png;base64,${(await readFile(path.join(process.cwd(), 'public/brand/lockup.png'))).toString('base64')}`
  const location = progress.current_location_name.split(',').slice(0, 2).join(',')
  const finishedOn = finish.finishDate
    ? new Date(`${finish.finishDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : null

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#0B0B0C',
          color: '#F4F1EA',
          padding: '48px 70px 40px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={lockup} height={52} width={Math.round((52 * 858) / 126)} />
          {finish.finished ? (
            <span style={{ display: 'flex', fontSize: 22, fontWeight: 700, letterSpacing: 3, color: '#2EFF8B', border: '2px solid #2EFF8B', borderRadius: 999, padding: '6px 18px', textTransform: 'uppercase' }}>
              Finished
            </span>
          ) : (
            <span style={{ fontSize: 20, letterSpacing: 4, color: '#EE4417', textTransform: 'uppercase' }}>
              Playa Vista → Manhattan
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 34 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 6 }}>
            <span style={{ fontSize: 108, fontWeight: 800, color: '#2EFF8B', letterSpacing: -4, lineHeight: 1 }}>
              {Math.round(finish.finished ? challenge.target_miles : progress.total_miles).toLocaleString('en-US')}
            </span>
            <span style={{ fontSize: 34, color: '#A0A7A4', marginLeft: 14 }}>
              {finish.finished ? 'miles on foot' : `of ${challenge.target_miles.toLocaleString('en-US')} miles`}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginBottom: 8 }}>
            <span style={{ fontSize: 20, letterSpacing: 3, color: '#8A867E', textTransform: 'uppercase' }}>
              {finish.finished ? `Arrived ${finishedOn}` : 'Now in'}
            </span>
            <span style={{ fontSize: 40, fontWeight: 700 }}>{finish.finished ? 'Manhattan, NY' : location}</span>
          </div>
        </div>

        <div style={{ display: 'flex', width: '100%', height: 12, background: 'rgba(255,255,255,0.08)', borderRadius: 6, marginTop: 22 }}>
          <div style={{ display: 'flex', width: `${pct}%`, height: 12, background: '#2EFF8B', borderRadius: 6 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: '#8A867E', marginTop: 8 }}>
          <span>
            {finish.finished
              ? `Playa Vista → Manhattan${finish.daysEarly ? ` · ${finish.daysEarly} ${finish.daysEarly === 1 ? 'day' : 'days'} early` : ''}`
              : `${pct.toFixed(1)}% complete`}
          </span>
          <span>ryanswalk.com</span>
        </div>

        <div style={{ display: 'flex', marginTop: 10 }}>
          <svg width={SKETCH.w} height={SKETCH.h + 20} viewBox={`0 0 ${SKETCH.w} ${SKETCH.h + 20}`}>
            {remaining.length > 1 && (
              <path d={toPath(remaining)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={4} strokeDasharray="8 10" strokeLinecap="round" />
            )}
            <path d={toPath(walked)} fill="none" stroke="#2EFF8B" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            {routePoints.map((p) => {
              const [cx, cy] = project([p.lng, p.lat])
              return <circle key={p.order_index} cx={cx} cy={cy} r={5} fill={p.cumulative_mile_marker <= progress.total_miles ? '#2EFF8B' : 'rgba(255,255,255,0.35)'} />
            })}
            <circle cx={px} cy={py} r={17} fill="rgba(238,68,23,0.3)" />
            <circle cx={px} cy={py} r={9} fill="#EE4417" stroke="#0B0B0C" strokeWidth={3} />
          </svg>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: '#8A867E', marginTop: -6 }}>
          <span>Los Angeles</span>
          <span>New York</span>
        </div>
      </div>
    ),
    size
  )
}
