/** Dates are stored as local `YYYY-MM-DD` strings so an entry stays on the day it was written. */

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayISO = () => toISODate(new Date())

export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

/** The last `n` days, oldest first, ending today. */
export function lastNDays(n: number): string[] {
  const today = todayISO()
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1))
}

/** Consecutive days with an entry, counting back from today (or yesterday, if today is still blank). */
export function computeStreak(days: Set<string>): number {
  let day = todayISO()
  if (!days.has(day)) day = addDays(day, -1)
  let count = 0
  while (days.has(day)) {
    count++
    day = addDays(day, -1)
  }
  return count
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  parseISODate(iso).toLocaleDateString(undefined, opts)

export const formatLong = (iso: string) =>
  fmt(iso, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export const formatMonth = (iso: string) => fmt(iso, { month: 'long', year: 'numeric' })

export const formatWeekday = (iso: string) => fmt(iso, { weekday: 'short' })

export const formatDayShort = (iso: string) => fmt(iso, { weekday: 'short', month: 'short', day: 'numeric' })

export const formatTimestamp = (isoDateTime: string) =>
  new Date(isoDateTime).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
