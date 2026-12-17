import { addDays, differenceInDays, format, parseISO } from 'date-fns'
import type { Challenge, DailyActivity } from './types'
import { effectiveMiles } from './progress'

// ============================================================
// The challenge ends the day Ryan reaches the target (or on
// end_date if he doesn't). Everything after that is excluded,
// so the record stays fixed once he's finished.
// ============================================================

export interface FinishInfo {
  finished: boolean
  finishDate: string | null     // yyyy-MM-dd the target was crossed
  daysEarly: number | null      // days before end_date
  cutoffDate: string | null     // last day that counts (finish day or end_date)
}

export function todayPacific(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date())
}

/** Drop activity outside the challenge window and work out the finish */
export function lockToChallenge(
  activities: DailyActivity[],
  challenge: Challenge,
  today = todayPacific()
): { activities: DailyActivity[]; finish: FinishInfo } {
  const sorted = [...activities]
    .filter((a) => a.activity_date >= challenge.start_date)
    .sort((a, b) => a.activity_date.localeCompare(b.activity_date))

  let running = 0
  let finishDate: string | null = null
  for (const a of sorted) {
    running += effectiveMiles(a)
    if (running >= challenge.target_miles) {
      finishDate = a.activity_date
      break
    }
  }

  const cutoffDate = finishDate ?? (today > challenge.end_date ? challenge.end_date : null)
  const counted = cutoffDate ? sorted.filter((a) => a.activity_date <= cutoffDate) : sorted

  return {
    activities: counted,
    finish: {
      finished: finishDate !== null,
      finishDate,
      daysEarly: finishDate ? differenceInDays(parseISO(challenge.end_date), parseISO(finishDate)) : null,
      cutoffDate,
    },
  }
}

/**
 * Local testing only: pad the real history with made-up walking days
 * until the target is crossed, so finished screens can be checked early.
 */
export function withPreviewFinish(activities: DailyActivity[], challenge: Challenge): DailyActivity[] {
  if (process.env.NODE_ENV === 'production' || process.env.FINISH_PREVIEW !== '1') return activities
  const out = [...activities].sort((a, b) => a.activity_date.localeCompare(b.activity_date))
  let running = out.reduce((sum, a) => sum + effectiveMiles(a), 0)
  let day = out.length ? parseISO(out[out.length - 1].activity_date) : parseISO(challenge.start_date)
  while (running < challenge.target_miles + 3) {
    day = addDays(day, 1)
    const miles = 9.5
    running += miles
    out.push({
      id: `preview-${format(day, 'yyyy-MM-dd')}`,
      challenge_id: challenge.id,
      activity_date: format(day, 'yyyy-MM-dd'),
      miles,
      steps: Math.round(miles * 2000),
      source_priority: 'healthkit_miles',
      synced_at: new Date().toISOString(),
    })
  }
  return out
}
