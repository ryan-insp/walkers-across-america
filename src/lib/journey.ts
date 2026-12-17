import { format, parseISO, startOfWeek, addDays } from 'date-fns'
import type { DailyActivity, RoutePoint } from './types'
import { effectiveMiles } from './progress'
import routeStates from './route-states.json'

// ============================================================
// Derived journey data: checkpoint arrival dates and daily
// activity stats. Computed from daily_activity on each render,
// so past arrivals are backdated automatically.
// ============================================================

export interface CheckpointArrival {
  order_index: number
  name: string
  mile: number
  date: string // yyyy-MM-dd
}

/** Date each checkpoint (excluding the start) was first reached */
export function checkpointArrivals(activities: DailyActivity[], routePoints: RoutePoint[]): CheckpointArrival[] {
  const sorted = [...activities].sort((a, b) => a.activity_date.localeCompare(b.activity_date))
  const checkpoints = [...routePoints]
    .filter((p) => p.point_type !== 'start')
    .sort((a, b) => a.cumulative_mile_marker - b.cumulative_mile_marker)

  const arrivals: CheckpointArrival[] = []
  let running = 0
  let next = 0
  for (const a of sorted) {
    running += effectiveMiles(a)
    while (next < checkpoints.length && running >= checkpoints[next].cumulative_mile_marker) {
      const cp = checkpoints[next]
      arrivals.push({ order_index: cp.order_index, name: cp.name, mile: cp.cumulative_mile_marker, date: a.activity_date })
      next++
    }
  }
  return arrivals
}

export interface ActivityDay {
  date: string // yyyy-MM-dd
  miles: number
}

export interface ActivityStats {
  days: ActivityDay[]
  bestDay: ActivityDay | null
  bestWeek: { start: string; miles: number } | null
  goalDays: number
  longestGoalStreak: number
  currentGoalStreak: number
}

/** Per-day miles plus best day/week and streaks of days at or above the daily goal */
export function activityStats(activities: DailyActivity[], dailyGoalMiles: number): ActivityStats {
  const days = [...activities]
    .sort((a, b) => a.activity_date.localeCompare(b.activity_date))
    .map((a) => ({ date: a.activity_date, miles: effectiveMiles(a) }))

  let bestDay: ActivityDay | null = null
  const weeks: Record<string, number> = {}
  let goalDays = 0
  let streak = 0
  let longestGoalStreak = 0
  let prevDate: string | null = null

  for (const d of days) {
    if (!bestDay || d.miles > bestDay.miles) bestDay = d

    const weekKey = format(startOfWeek(parseISO(d.date), { weekStartsOn: 1 }), 'yyyy-MM-dd')
    weeks[weekKey] = (weeks[weekKey] ?? 0) + d.miles

    // A missing day breaks the streak
    const consecutive = prevDate !== null && format(addDays(parseISO(prevDate), 1), 'yyyy-MM-dd') === d.date
    if (d.miles >= dailyGoalMiles) {
      goalDays++
      streak = consecutive || prevDate === null ? streak + 1 : 1
      longestGoalStreak = Math.max(longestGoalStreak, streak)
    } else {
      streak = 0
    }
    prevDate = d.date
  }

  // Today's partial day shouldn't break the current streak
  const last = days[days.length - 1]
  let currentGoalStreak = streak
  if (last && last.miles < dailyGoalMiles) {
    currentGoalStreak = 0
    for (let i = days.length - 2; i >= 0 && days[i].miles >= dailyGoalMiles; i--) currentGoalStreak++
  }

  const bestWeekEntry = Object.entries(weeks).reduce<[string, number] | null>(
    (best, e) => (!best || e[1] > best[1] ? e : best),
    null
  )

  return {
    days,
    bestDay,
    bestWeek: bestWeekEntry ? { start: bestWeekEntry[0], miles: bestWeekEntry[1] } : null,
    goalDays,
    longestGoalStreak,
    currentGoalStreak,
  }
}

// ── Year summary (Wrapped, By the Numbers, certificate) ────

const STATE_NAMES: Record<string, string> = {
  CA: 'California', AZ: 'Arizona', NM: 'New Mexico', TX: 'Texas', OK: 'Oklahoma', KS: 'Kansas',
  MO: 'Missouri', IL: 'Illinois', IN: 'Indiana', OH: 'Ohio', PA: 'Pennsylvania', NJ: 'New Jersey', NY: 'New York',
}

/** State the route is in at a given mile marker */
export function stateAtMile(mile: number): string {
  let state = routeStates[0].state
  for (const s of routeStates) if (s.from_mile <= mile) state = s.state
  return state
}

export interface StateStat { code: string; name: string; miles: number; days: number }
export interface MonthStat { month: string; miles: number; steps: number } // month = yyyy-MM

export interface YearSummary {
  totalMiles: number
  totalSteps: number
  daysWalked: number
  avgMilesPerDay: number
  marathons: number          // 26.2 mi each
  centralParkLoops: number   // 6.1 mi full loop
  states: StateStat[]        // in route order, only those reached
  months: MonthStat[]
  bestMonth: MonthStat | null
  citiesPassed: number
}

export function yearSummary(activities: DailyActivity[], cityCount: number): YearSummary {
  const days = [...activities].sort((a, b) => a.activity_date.localeCompare(b.activity_date))
  const totalMiles = days.reduce((s, a) => s + effectiveMiles(a), 0)
  const totalSteps = days.reduce((s, a) => s + (a.steps ?? 0), 0)

  // Miles per state from the route's state boundaries
  const states: StateStat[] = []
  routeStates.forEach((s, i) => {
    const end = routeStates[i + 1]?.from_mile ?? Infinity
    const miles = Math.max(0, Math.min(totalMiles, end) - s.from_mile)
    if (s.from_mile <= totalMiles) {
      states.push({ code: s.state, name: STATE_NAMES[s.state] ?? s.state, miles, days: 0 })
    }
  })
  // Days: which state each day ended in
  let running = 0
  for (const a of days) {
    running += effectiveMiles(a)
    const st = states.find((s) => s.code === stateAtMile(running))
    if (st) st.days++
  }

  const byMonth = new Map<string, MonthStat>()
  for (const a of days) {
    const month = a.activity_date.slice(0, 7)
    const m = byMonth.get(month) ?? { month, miles: 0, steps: 0 }
    m.miles += effectiveMiles(a)
    m.steps += a.steps ?? 0
    byMonth.set(month, m)
  }
  const months = Array.from(byMonth.values())

  return {
    totalMiles,
    totalSteps,
    daysWalked: days.filter((a) => effectiveMiles(a) > 0).length,
    avgMilesPerDay: days.length ? totalMiles / days.length : 0,
    marathons: totalMiles / 26.2,
    centralParkLoops: totalMiles / 6.1,
    states,
    months,
    bestMonth: months.reduce<MonthStat | null>((b, m) => (!b || m.miles > b.miles ? m : b), null),
    citiesPassed: cityCount,
  }
}
