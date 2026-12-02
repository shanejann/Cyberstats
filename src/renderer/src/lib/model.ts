export type Mood = -3 | -1 | 0 | 1 | 3

export interface LogEvent {
  id: string
  at: number
  text: string
  mood: Mood
}

export interface Todo {
  id: string
  text: string
  done: boolean
}

export type HabitId = 'brush' | 'exercise' | 'shower' | 'dress'

export interface Day {
  date: string
  food: number
  energy: number
  /** epoch ms at which `food` / `energy` were valid (decay is applied from here) */
  metersAt: number
  startMood: number
  events: LogEvent[]
  todos: Todo[]
  /** one-off daily habits; absent on days saved before habits existed */
  habits?: Partial<Record<HabitId, boolean>>
  /** snapshot taken when the latest habit was completed, so it can be undone for UNDO_MS */
  habitUndo?: { id: HabitId; at: number; food: number; energy: number; metersAt: number }
}

export interface Store {
  version: 1
  days: Record<string, Day>
}

export const MOODS: { value: Mood; symbol: string; label: string }[] = [
  { value: 3, symbol: '↑ ↑', label: 'Very Positive' },
  { value: 1, symbol: '↑', label: 'Positive' },
  { value: 0, symbol: '-', label: 'Neutral' },
  { value: -1, symbol: '↓', label: 'Negative' },
  { value: -3, symbol: '↓ ↓', label: 'Very Negative' }
]

export const START_LEVEL = 25
export const FOOD_DECAY_PER_HOUR = 7
export const ENERGY_DECAY_PER_HOUR = 10
export const CARRY_PENALTY = 3
export const SCORE_LIMIT = 20
export const ALL_DONE_BONUS = 2

const HOUR = 3_600_000

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

const pad = (n: number): string => String(n).padStart(2, '0')

export function dateKey(d: Date | number): string {
  const x = new Date(d)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function endOfDay(key: string): number {
  const d = parseKey(key)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()
}

export const emptyStore = (): Store => ({ version: 1, days: {} })

/** Meter values at `now`, with linear decay. Past days are frozen at the end of their day. */
export function meters(day: Day, now: number): { food: number; energy: number } {
  const at = Math.min(now, endOfDay(day.date))
  const hours = Math.max(0, at - day.metersAt) / HOUR
  return {
    food: clamp(day.food - FOOD_DECAY_PER_HOUR * hours, 0, 100),
    energy: clamp(day.energy - ENERGY_DECAY_PER_HOUR * hours, 0, 100)
  }
}

export type MeterChange = { food?: (v: number) => number; energy?: (v: number) => number }

/** Re-bases both meters at `now` (so decay so far is locked in), then applies the change. */
export function changeMeters(day: Day, now: number, change: MeterChange): Day {
  const cur = meters(day, now)
  return {
    ...day,
    food: clamp(change.food ? change.food(cur.food) : cur.food, 0, 100),
    energy: clamp(change.energy ? change.energy(cur.energy) : cur.energy, 0, 100),
    metersAt: now
  }
}

export const MEAL = (): MeterChange => ({ food: () => 100 })
export const SNACK = (): MeterChange => ({ food: (v) => v + 33 })
export const COFFEE = (): MeterChange => ({ energy: (v) => v + 50 })
export const RUN = (): MeterChange => ({ energy: (v) => v + 50 })

export const HABITS: { id: HabitId; label: string; energy: number; mood: number }[] = [
  { id: 'brush', label: 'Brush teeth', energy: 5, mood: 1 },
  { id: 'exercise', label: 'Exercise', energy: -15, mood: 3 },
  { id: 'shower', label: 'Shower', energy: 10, mood: 3 },
  { id: 'dress', label: 'Put on work clothes', energy: 5, mood: 1 }
]
export const ALL_HABITS_BONUS = 1

export const allHabitsDone = (day: Day): boolean => HABITS.every((h) => day.habits?.[h.id])

export const UNDO_MS = 5000

/** Only the latest habit can be undone, and only while nothing else has touched the meters since. */
export function canUndoHabit(day: Day, id: HabitId, now: number): boolean {
  const u = day.habitUndo
  return !!u && u.id === id && !!day.habits?.[id] && now - u.at < UNDO_MS && day.metersAt === u.at
}

/** Marks a habit done and applies its energy effect. Idempotent: a done habit is returned unchanged. */
export function completeHabit(day: Day, id: HabitId, now: number): Day {
  const habit = HABITS.find((h) => h.id === id)
  if (!habit || day.habits?.[id]) return day
  const next = changeMeters(day, now, { energy: (v) => v + habit.energy })
  return {
    ...next,
    habits: { ...day.habits, [id]: true },
    habitUndo: { id, at: now, food: day.food, energy: day.energy, metersAt: day.metersAt }
  }
}

/** Reverts a just-completed habit, restoring the exact meter state from before it (within UNDO_MS). */
export function undoHabit(day: Day, id: HabitId, now: number): Day {
  const u = day.habitUndo
  if (!u || !canUndoHabit(day, id, now)) return day
  const habits = { ...day.habits }
  delete habits[id]
  return { ...day, food: u.food, energy: u.energy, metersAt: u.metersAt, habits, habitUndo: undefined }
}

export function allDone(todos: Todo[]): boolean {
  return todos.every((t) => t.done)
}

/** A day with no todos counts as complete. */
export const isComplete = (day: Day): boolean => allDone(day.todos)

/** Everything logged today that moves the score (excludes startMood), unclamped. */
function earned(day: Day): number {
  const events = day.events.reduce((sum, e) => sum + e.mood, 0)
  const done = day.todos.filter((t) => t.done).length
  const bonus = day.todos.length > 0 && allDone(day.todos) ? ALL_DONE_BONUS : 0
  const habits =
    HABITS.reduce((sum, h) => sum + (day.habits?.[h.id] ? h.mood : 0), 0) + (allHabitsDone(day) ? ALL_HABITS_BONUS : 0)
  return events + done + bonus + habits
}

/** Hidden emotional score, always derived from the day's data. */
export function score(day: Day): number {
  return clamp(day.startMood + earned(day), -SCORE_LIMIT, SCORE_LIMIT)
}

/** Manual override: moves startMood so the score is exactly `target`; logged events are kept. */
export function setScore(day: Day, target: number): Day {
  return { ...day, startMood: clamp(target, -SCORE_LIMIT, SCORE_LIMIT) - earned(day) }
}

export function createDay(date: string, now: number, prev?: Day): Day {
  const startMood = prev && !isComplete(prev) ? Math.max(-SCORE_LIMIT, prev.startMood - CARRY_PENALTY) : 0
  return {
    date,
    food: START_LEVEL,
    energy: START_LEVEL,
    metersAt: now,
    startMood,
    events: [],
    habits: {},
    todos: (prev?.todos ?? []).filter((t) => !t.done).map((t) => ({ id: uid(), text: t.text, done: false }))
  }
}

/** Returns the same store object if today already exists. */
export function ensureToday(store: Store, now: number): Store {
  const key = dateKey(now)
  if (store.days[key]) return store
  const prevKey = Object.keys(store.days)
    .filter((k) => k < key)
    .sort()
    .pop()
  return { ...store, days: { ...store.days, [key]: createDay(key, now, prevKey ? store.days[prevKey] : undefined) } }
}

export function normalizeStore(raw: unknown): Store {
  if (!raw || typeof raw !== 'object' || !('days' in raw)) return emptyStore()
  const days = (raw as Store).days
  return days && typeof days === 'object' ? { version: 1, days } : emptyStore()
}
