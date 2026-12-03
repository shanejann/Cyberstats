import { describe, expect, it } from 'vitest'
import { type Day, setScore, completeHabit, undoHabit, UNDO_MS, COFFEE, MEAL, RUN, SNACK, changeMeters, createDay, ensureToday, resumeMeters, meters, score, emptyStore, dateKey, dayKey } from './model'
import { MOOD_OPTIONS, moodPhrase } from './mood'
import { habitStreak, happiness, happinessTone, taskStreak } from './stats'

const T0 = new Date(2026, 5, 10, 9, 0).getTime()
const base = (over: Partial<Day> = {}): Day => ({ ...createDay('2026-06-10', T0), ...over })

describe('score', () => {
  it('sums events, +1 per done todo, +2 bonus only when all done', () => {
    let d = base({ todos: [{ id: 'a', text: 'a', done: true }, { id: 'b', text: 'b', done: false }] })
    expect(score(d)).toBe(1)
    d = { ...d, todos: d.todos.map((t) => ({ ...t, done: true })) }
    expect(score(d)).toBe(2 + 2)
    d = { ...d, todos: [...d.todos, { id: 'c', text: 'c', done: false }] }
    expect(score(d)).toBe(2)
    d = { ...d, events: [{ id: 'e', at: T0, text: 'x', mood: -3 }] }
    expect(score(d)).toBe(-1)
  })
  it('clamps to ±20 and has no bonus without todos', () => {
    expect(score(base({ startMood: -19, events: [{ id: 'e', at: 0, text: '', mood: -3 }] }))).toBe(-20)
    expect(score(base())).toBe(0)
  })
})

describe('meters', () => {
  it('starts at 25 and decays 10/12 per hour', () => {
    const d = base()
    expect(meters(d, T0)).toEqual({ food: 25, energy: 25 })
    const m = meters(d, T0 + 1 * 3_600_000)
    expect(m.food).toBeCloseTo(15)
    expect(m.energy).toBeCloseTo(13)
  })
  it('applies actions on top of decayed value, clamped', () => {
    const later = T0 + 3_600_000
    expect(changeMeters(base(), later, MEAL()).food).toBeCloseTo(15 + 60)
    expect(changeMeters(base({ food: 80 }), T0, MEAL()).food).toBe(100)
    expect(changeMeters(base(), later, SNACK()).food).toBeCloseTo(15 + 25)
    expect(changeMeters(base({ energy: 80 }), T0, COFFEE()).energy).toBe(100)
    expect(changeMeters(base(), later, RUN()).energy).toBeCloseTo(13 + 25)
  })
  it('stops decaying at 10pm and keeps those values on past days', () => {
    const d = base({ food: 50, energy: 60, metersAt: new Date(2026, 5, 10, 19).getTime() })
    const at10 = meters(d, new Date(2026, 5, 10, 22).getTime())
    expect(at10.food).toBeCloseTo(20)
    expect(at10.energy).toBeCloseTo(24)
    expect(meters(d, new Date(2026, 5, 11, 1).getTime())).toEqual(at10)
    expect(meters(d, new Date(2026, 5, 15).getTime())).toEqual(at10)
  })
  it('holds a day created unfocused at its start values until resumed', () => {
    const created = createDay('2026-06-11', new Date(2026, 5, 11, 4, 5).getTime(), undefined, false)
    const wake = new Date(2026, 5, 11, 8, 30).getTime()
    expect(meters(created, wake)).toEqual({ food: 25, energy: 25 })
    const resumed = resumeMeters(created, wake)
    expect(resumed.awaitingFocus).toBeUndefined()
    expect(meters(resumed, wake + 3_600_000).food).toBeCloseTo(15)
    expect(resumeMeters(resumed, wake + 5)).toBe(resumed)
  })
})

describe('rollover', () => {
  it('compounds -3 while incomplete, carries todos, resets after a complete day', () => {
    const day = (date: string, done: boolean, startMood: number): Day => ({
      ...createDay(date, T0), date, startMood, todos: [{ id: date, text: 't', done }]
    })
    const s = { version: 1 as const, days: { '2026-06-08': day('2026-06-08', false, 0) } }
    const d9 = ensureToday(s, new Date(2026, 5, 9, 8).getTime()).days['2026-06-09']
    expect(d9.startMood).toBe(-3)
    expect(d9.todos).toHaveLength(1)
    expect(d9.todos[0].done).toBe(false)
    const d10 = ensureToday({ ...s, days: { ...s.days, '2026-06-09': d9 } }, T0).days['2026-06-10']
    expect(d10.startMood).toBe(-6)
    const done = { ...d10, todos: d10.todos.map((t) => ({ ...t, done: true })) }
    const d11 = ensureToday({ ...s, days: { '2026-06-10': done } }, new Date(2026, 5, 11, 8).getTime()).days['2026-06-11']
    expect(d11.startMood).toBe(0)
    expect(d11.todos).toHaveLength(0)
  })
  it('creates fresh day with no history and is idempotent', () => {
    const s = ensureToday(emptyStore(), T0)
    expect(s.days[dateKey(T0)].startMood).toBe(0)
    expect(ensureToday(s, T0)).toBe(s)
  })
  it('does not roll over until 4am; the late-night hours still belong to the previous day', () => {
    const night = new Date(2026, 5, 11, 1, 30).getTime()
    expect(dayKey(night)).toBe('2026-06-10')
    expect(dayKey(new Date(2026, 5, 11, 3, 59).getTime())).toBe('2026-06-10')
    expect(dayKey(new Date(2026, 5, 11, 4).getTime())).toBe('2026-06-11')
    const s = ensureToday(emptyStore(), T0)
    expect(ensureToday(s, night, false)).toBe(s)
  })
  it('creates the new day unfocused overnight, then starts decay on first focus', () => {
    const s = ensureToday(emptyStore(), T0)
    const at4 = new Date(2026, 5, 11, 4, 1).getTime()
    const s2 = ensureToday(s, at4, false)
    expect(s2.days['2026-06-11'].awaitingFocus).toBe(true)
    expect(ensureToday(s2, at4 + 60_000, false)).toBe(s2)
    const wake = new Date(2026, 5, 11, 8, 30).getTime()
    const s3 = ensureToday(s2, wake, true)
    expect(s3.days['2026-06-11'].awaitingFocus).toBeUndefined()
    expect(s3.days['2026-06-11'].metersAt).toBe(wake)
    expect(meters(s3.days['2026-06-11'], wake + 3_600_000).food).toBeCloseTo(15)
  })
  it('starts decaying immediately when created while focused', () => {
    const s = ensureToday(emptyStore(), new Date(2026, 5, 11, 4, 1).getTime(), true)
    expect(s.days['2026-06-11'].awaitingFocus).toBeUndefined()
  })
})

describe('phrases', () => {
  it('buckets every 5 points', () => {
    expect(moodPhrase(0)).toMatch(/OK/)
    expect(moodPhrase(-20)).toMatch(/fuming/)
    expect(moodPhrase(8)).toMatch(/solid/)
  })
})

describe('habits', () => {
  it('applies energy and score once; cannot be repeated', () => {
    let d = base({ energy: 50, metersAt: T0 })
    d = completeHabit(d, 'exercise', T0)
    expect(d.energy).toBe(35)
    expect(score(d)).toBe(3)
    expect(completeHabit(d, 'exercise', T0)).toBe(d)
  })
  it('clamps energy at 0 and gives +1 bonus when all four are done (total 9)', () => {
    let d = base({ energy: 5, metersAt: T0 })
    d = completeHabit(d, 'exercise', T0)
    expect(d.energy).toBe(0)
    for (const id of ['brush', 'shower', 'dress'] as const) d = completeHabit(d, id, T0)
    expect(score(d)).toBe(1 + 3 + 3 + 1 + 1)
  })
  it('resets on a new day and tolerates old data without habits', () => {
    const done = completeHabit(base(), 'brush', T0)
    const next = ensureToday({ version: 1, days: { '2026-06-10': done } }, new Date(2026, 5, 11, 8).getTime())
    expect(next.days['2026-06-11'].habits).toEqual({})
    const { habits: _h, ...legacy } = base()
    expect(score(legacy as Day)).toBe(0)
  })
})

describe('habit undo', () => {
  it('restores exact meters within 5s, even when the energy was clamped', () => {
    const d0 = base({ energy: 5, metersAt: T0 })
    const done = completeHabit(d0, 'exercise', T0)
    expect(done.energy).toBe(0)
    const undone = undoHabit(done, 'exercise', T0 + UNDO_MS - 1)
    expect(undone.energy).toBe(5)
    expect(undone.metersAt).toBe(T0)
    expect(undone.habits?.exercise).toBeUndefined()
    expect(score(undone)).toBe(0)
  })
  it('locks after 5s or once other meter changes happen', () => {
    const done = completeHabit(base(), 'brush', T0)
    expect(undoHabit(done, 'brush', T0 + UNDO_MS)).toBe(done)
    const coffee = changeMeters(done, T0 + 1000, COFFEE())
    expect(undoHabit(coffee, 'brush', T0 + 2000)).toBe(coffee)
  })
})

describe('stats', () => {
  const NOW = new Date(2026, 5, 10, 12).getTime()
  const mk = (date: string, over: Partial<Day> = {}): Day => ({ ...createDay(date, NOW), date, ...over })
  const allHabits = { brush: true, exercise: true, shower: true, dress: true }
  const store = (days: Day[]) => ({ version: 1 as const, days: Object.fromEntries(days.map((d) => [d.date, d])) })

  it('habit streak counts consecutive full days; unfinished today does not break it', () => {
    const s = store([mk('2026-06-10'), mk('2026-06-09', { habits: allHabits }), mk('2026-06-08', { habits: allHabits }), mk('2026-06-06', { habits: allHabits })])
    expect(habitStreak(s, NOW)).toBe(2)
    const s2 = store([mk('2026-06-10', { habits: allHabits }), mk('2026-06-09', { habits: allHabits })])
    expect(habitStreak(s2, NOW)).toBe(2)
    expect(habitStreak(store([mk('2026-06-10'), mk('2026-06-09')]), NOW)).toBe(0)
  })
  it('task streak: success run, failure run, and pending today', () => {
    const done = [{ id: 'a', text: 'a', done: true }]
    const open = [{ id: 'b', text: 'b', done: false }]
    const fail = store([mk('2026-06-10', { todos: open }), mk('2026-06-09', { todos: open }), mk('2026-06-08', { todos: open }), mk('2026-06-07', { todos: done })])
    expect(taskStreak(fail, NOW)).toEqual({ kind: 'failure', days: 2 })
    const win = store([mk('2026-06-10', { todos: done }), mk('2026-06-09', { todos: done }), mk('2026-06-08', { todos: open })])
    expect(taskStreak(win, NOW)).toEqual({ kind: 'success', days: 2 })
    expect(taskStreak(store([mk('2026-06-10')]), NOW)).toEqual({ kind: null, days: 0 })
  })
  it('happiness maps -20..20 to 0..100 over 14 days and picks tones', () => {
    expect(happiness(store([mk('2026-06-10', { startMood: -20 })]), NOW)).toBe(0)
    expect(happiness(store([mk('2026-06-10', { startMood: 20 })]), NOW)).toBe(100)
    const s = store([mk('2026-06-10', { startMood: 20 }), mk('2026-06-09', { startMood: -20 }), mk('2026-05-01', { startMood: -20 })])
    expect(happiness(s, NOW)).toBe(50)
    expect(happiness(store([]), NOW)).toBeNull()
    expect([10, 40, 60, 80, 95].map(happinessTone)).toEqual(['bad', 'warn', 'ok', 'good', 'good'])
  })
})

describe('mood override', () => {
  it('sets the score exactly while keeping logged events', () => {
    let d = base({ events: [{ id: 'e', at: T0, text: 'x', mood: 3 }], todos: [{ id: 't', text: 't', done: true }] })
    expect(score(d)).toBe(6)
    d = setScore(d, -10)
    expect(score(d)).toBe(-10)
    expect(d.events).toHaveLength(1)
    d = setScore(d, 20)
    expect(score(d)).toBe(20)
  })
  it('stays exact when the raw total exceeds the clamp, and later events still apply', () => {
    const d = setScore(base({ startMood: 20, events: [{ id: 'e', at: T0, text: 'x', mood: 3 }] }), 0)
    expect(score(d)).toBe(0)
    expect(score({ ...d, events: [...d.events, { id: 'f', at: T0, text: 'y', mood: -1 }] })).toBe(-1)
  })
  it('offers nine canned phrases that map back to themselves', () => {
    expect(MOOD_OPTIONS).toHaveLength(9)
    for (const o of MOOD_OPTIONS) expect(moodPhrase(o.score)).toBe(o.phrase)
    expect(MOOD_OPTIONS[0].score).toBe(20)
  })
})
