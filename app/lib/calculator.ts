import type { Trip, Rule } from './types'
import { parseDate, addDays, diffInDays, formatDate } from './dates'

export function tripEffectiveLastDay(
  trip: Trip,
  /** For calendar graphic purposes only - override the exitCounts flag */
  exitCounts = false,
): Date {
  const exit = parseDate(trip.exit)
  if (exitCounts) return exit
  return trip.exitCounts ? exit : addDays(exit, -1)
}

export function isDayInTrip(dateStr: string, trip: Trip): boolean {
  const d = parseDate(dateStr)
  const entry = parseDate(trip.entry)
  const last = tripEffectiveLastDay(trip)
  return d >= entry && d <= last
}

// Count days present in the rolling window that ends on windowEnd (inclusive).
export function calcDaysUsedInWindow(
  trips: Trip[],
  windowDays: number,
  windowEnd: Date,
): number {
  const windowStart = addDays(windowEnd, -(windowDays - 1))
  let count = 0
  for (const trip of trips) {
    const entry = parseDate(trip.entry)
    const last = tripEffectiveLastDay(trip)
    if (last < windowStart || entry > windowEnd) continue
    const start = entry > windowStart ? entry : windowStart
    const end = last < windowEnd ? last : windowEnd
    count += diffInDays(end, start) + 1
  }
  return count
}

// If entering today, what is the latest exit day that keeps every rolling
// window along the way at or below rule.maxDays?
// Returns null if even today alone would exceed the limit.
export function calcMaxStayFrom(
  trips: Trip[],
  rule: Rule,
  today: Date,
): { days: number; until: Date } | null {
  const MAX_SCAN = 366
  let lastSafe: Date | null = null

  for (let n = 0; n < MAX_SCAN; n++) {
    const stayDay = addDays(today, n)
    // Hypothetical trip: entered today, present on stayDay
    const hypo: Trip = {
      id: "__hypo",
      zoneId: "",
      entry: formatDate(today),
      exit: formatDate(stayDay),
      exitCounts: true,
    }
    const used = calcDaysUsedInWindow([...trips, hypo], rule.windowDays, stayDay)
    if (used > rule.maxDays) break
    lastSafe = stayDay
  }

  if (!lastSafe) return null
  return { days: diffInDays(lastSafe, today) + 1, until: lastSafe }
}

export function isDayInWindow(
  dateStr: string,
  windowDays: number,
  today: Date,
): boolean {
  const d = parseDate(dateStr)
  const start = addDays(today, -(windowDays - 1))
  return d >= start && d <= today
}
