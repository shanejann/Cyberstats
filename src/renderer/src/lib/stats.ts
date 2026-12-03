import { type Store, SCORE_LIMIT, allHabitsDone, dateKey, dayKey, isComplete, parseKey, score } from './model'

export const HAPPINESS_DAYS = 14
const MAX_LOOKBACK = 800

/** Date keys for `now` and the days before it, newest first. */
function lookback(now: number, n: number): string[] {
  const t = parseKey(dayKey(now))
  return Array.from({ length: n }, (_, i) => dateKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i)))
}

/**
 * Consecutive days with all four habits done. Today is still in progress, so it extends
 * the streak when complete but never breaks it. A day with no record breaks it.
 */
export function habitStreak(store: Store, now: number): number {
  let count = 0
  const keys = lookback(now, MAX_LOOKBACK)
  for (let i = 0; i < keys.length; i++) {
    const day = store.days[keys[i]]
    if (day && allHabitsDone(day)) count++
    else if (i === 0) continue
    else break
  }
  return count
}

export interface TaskStreak {
  kind: 'success' | 'failure' | null
  days: number
}

/**
 * Run of consecutive days that were all-tasks-complete (success) or not (failure), newest first.
 * Finished days always count. Today counts only once it has tasks and they are all done.
 */
export function taskStreak(store: Store, now: number): TaskStreak {
  let kind: TaskStreak['kind'] = null
  let days = 0
  const keys = lookback(now, MAX_LOOKBACK)
  for (let i = 0; i < keys.length; i++) {
    const day = store.days[keys[i]]
    if (!day) {
      if (i === 0) continue
      break
    }
    let outcome: 'success' | 'failure'
    if (i === 0) {
      if (day.todos.length === 0 || !isComplete(day)) continue
      outcome = 'success'
    } else {
      outcome = isComplete(day) ? 'success' : 'failure'
    }
    if (kind === null) kind = outcome
    if (outcome !== kind) break
    days++
  }
  return { kind, days }
}

/** -20…+20 → 0…100 */
export const scoreToPct = (s: number): number => ((s + SCORE_LIMIT) / (2 * SCORE_LIMIT)) * 100

/** Average happiness % over the last two weeks (days with records only); null if there are none. */
export function happiness(store: Store, now: number): number | null {
  const pcts = lookback(now, HAPPINESS_DAYS)
    .map((k) => store.days[k])
    .filter((d) => !!d)
    .map((d) => scoreToPct(score(d)))
  return pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : null
}

export type Tone = 'bad' | 'warn' | 'ok' | 'good'

export const happinessTone = (pct: number): Tone => (pct < 33 ? 'bad' : pct < 50 ? 'warn' : pct < 80 ? 'ok' : 'good')

/** The last two weeks, oldest first, with null where a day has no record. */
export function trendSeries(store: Store, now: number): { key: string; score: number | null }[] {
  return lookback(now, HAPPINESS_DAYS)
    .map((key) => ({ key, score: store.days[key] ? score(store.days[key]) : null }))
    .reverse()
}
