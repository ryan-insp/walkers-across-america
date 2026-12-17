import type { YearSummary } from '@/lib/journey'

type ByTheNumbersProps = {
  summary: YearSummary
  goalDays: number
  finished: boolean
}

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

export default function ByTheNumbers({ summary, goalDays, finished }: ByTheNumbersProps) {
  const tiles = [
    { value: fmt(summary.totalSteps), label: 'steps' },
    { value: fmt(summary.marathons, 1), label: 'marathons’ worth' },
    { value: fmt(summary.centralParkLoops), label: 'Central Park loops' },
    { value: fmt(summary.avgMilesPerDay, 1), label: 'miles a day, on average' },
    { value: fmt(summary.states.length), label: summary.states.length === 1 ? 'state' : 'states' },
    { value: fmt(summary.citiesPassed), label: 'cities passed' },
    { value: fmt(goalDays), label: 'days at goal pace' },
    { value: fmt(summary.daysWalked), label: 'days walked' },
  ]
  const maxStateMiles = Math.max(1, ...summary.states.map((s) => s.miles))

  return (
    <section id="numbers" style={{ maxWidth: 'var(--site-max)', margin: '0 auto', padding: '0 var(--site-gutter) 56px' }}>
      <div className="section-label">{finished ? 'By the Numbers' : 'By the Numbers, So Far'}</div>

      <div className="numbers-grid">
        {tiles.map((t) => (
          <div key={t.label} className="numbers-tile">
            <div className="font-display numbers-value">{t.value}</div>
            <div className="numbers-label">{t.label}</div>
          </div>
        ))}
      </div>

      <div className="numbers-states">
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8A867E', marginBottom: 14 }}>
          Miles by state
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {summary.states.map((s) => (
            <div key={s.code} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 64px', alignItems: 'center', gap: 12, fontSize: 13 }}>
              <span style={{ color: '#F4F1EA' }}>{s.name}</span>
              <span style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <span style={{ display: 'block', height: '100%', width: `${(s.miles / maxStateMiles) * 100}%`, background: '#2EFF8B', borderRadius: 4 }} />
              </span>
              <span style={{ color: '#ABA69C', textAlign: 'right' }}>{fmt(s.miles)} mi</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
