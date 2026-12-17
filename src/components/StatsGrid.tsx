'use client'

type StatsGridProps = {
  totalMiles?: number
  totalSteps?: number
  percentComplete?: number
  paceDeltaText?: string
  isAhead?: boolean
  targetPace?: string
  actualPace?: string
  etaShort?: string | null
  targetDate?: string
  currentPositionTitle?: string
  currentPositionSubtitle?: string
  nextCheckpointName?: string | null
  milesToNextCheckpoint?: number | null
  finishedOn?: string | null // e.g. "Dec 30" once finished
}

export default function StatsGrid({
  totalMiles = 0,
  totalSteps = 0,
  percentComplete = 0,
  paceDeltaText = 'On pace',
  isAhead = true,
  targetPace = '8.2 mi/day',
  actualPace = '0.0 mi/day',
  etaShort = null,
  targetDate = 'December 31, 2026',
  currentPositionTitle = 'Playa Vista',
  currentPositionSubtitle = 'Los Angeles, CA',
  nextCheckpointName = null,
  milesToNextCheckpoint = null,
  finishedOn = null,
}: StatsGridProps) {
  const cardStyle: React.CSSProperties = {
    background: '#151517',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 20,
    padding: 24,
    minHeight: 168,
    boxShadow: '0 10px 24px rgba(0,0,0,0.18)'
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 12,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: '#8A867E',
    fontWeight: 600,
    marginBottom: 18
  }

  const valueStyle: React.CSSProperties = {
    fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
    fontSize: 'clamp(2rem, 4vw, 2.5rem)',
    lineHeight: 1,
    letterSpacing: '-0.04em',
    fontWeight: 700,
    color: '#F4F1EA',
    marginBottom: 12
  }

  const subStyle: React.CSSProperties = {
    fontSize: 16,
    lineHeight: 1.45,
    color: '#ABA69C'
  }

  return (
    <section
      id="stats"
      style={{
        maxWidth: 'var(--site-max)',
        margin: '0 auto',
        padding: '8px var(--site-gutter) 48px var(--site-gutter)'
      }}
    >
      <div className="section-label">
        2026 Stats
      </div>

      <div
        className="stats-grid"
      >
        {/* Miles Walked */}
        <div style={cardStyle}>
          <div style={labelStyle}>Miles Walked</div>
          <div style={valueStyle}>{totalMiles.toFixed(1)}</div>
          <div style={subStyle}>Target: 3,000 mi</div>
        </div>

        {/* Steps Taken */}
        <div style={cardStyle}>
          <div style={labelStyle}>Steps Taken</div>
          <div style={valueStyle}>{totalSteps.toLocaleString()}</div>
          <div style={subStyle}>Target: 6,000,000 steps</div>
        </div>

        {/* Complete */}
        <div style={cardStyle}>
          <div style={labelStyle}>Complete</div>
          <div style={valueStyle}>{percentComplete.toFixed(1)}%</div>
          <div style={subStyle}>Progress of full route</div>
        </div>

        {/* Pace vs Goal */}
        <div style={cardStyle}>
          <div style={labelStyle}>Pace vs Goal</div>
          <div
            style={{
              fontSize: 'clamp(1.75rem, 3.6vw, 2rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              fontWeight: 700,
              color: '#F4F1EA',
              marginBottom: 10
            }}
          >
            {paceDeltaText}
          </div>
          <div
            style={{
              fontSize: 15,
              lineHeight: 1.45,
              color: isAhead ? '#4ADE80' : '#F87171'
            }}
          >
            {finishedOn ? 'Final margin vs goal pace' : isAhead ? 'Ahead of target pace' : 'Behind target pace'}
          </div>
          <div
            style={{
              fontSize: 15,
              lineHeight: 1.45,
              color: '#ABA69C',
              marginTop: 6
            }}
          >
            Target: {targetPace} · Actual: {actualPace}
          </div>
        </div>

        {/* Est. Arrival */}
        <div style={cardStyle}>
          <div style={labelStyle}>{finishedOn ? 'Arrived' : 'Est. Arrival'}</div>
          <div style={valueStyle}>{finishedOn ?? etaShort ?? '—'}</div>
          <div style={subStyle}>Target: {targetDate}</div>
        </div>

        {/* Current Position */}
        <div style={cardStyle}>
          <div style={labelStyle}>{finishedOn ? 'Finished In' : 'Current Position'}</div>
          <div
            style={{
              fontSize: 'clamp(2rem, 4vw, 2.25rem)',
              lineHeight: 1,
              letterSpacing: '-0.04em',
              fontWeight: 700,
              color: '#F4F1EA',
              marginBottom: 10
            }}
          >
            {currentPositionTitle}
          </div>
          <div style={subStyle}>{currentPositionSubtitle}</div>
          {nextCheckpointName && milesToNextCheckpoint !== null && (
            <div style={{ fontSize: 13, color: '#8A867E', marginTop: 8 }}>
              {milesToNextCheckpoint.toFixed(0)} mi to {nextCheckpointName}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
