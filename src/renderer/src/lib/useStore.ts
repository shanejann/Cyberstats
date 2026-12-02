import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type Day, type HabitId, type MeterChange, type Mood, type Store,
  changeMeters, completeHabit, setScore, dateKey, emptyStore, ensureToday, normalizeStore, uid, undoHabit
} from './model'

declare global {
  interface Window {
    api: {
      load: () => Promise<unknown>
      save: (data: unknown) => Promise<void>
      reveal: () => Promise<void>
      exportData: (data: unknown) => Promise<boolean>
    }
  }
}

const TICK_MS = 30_000

export function useStore() {
  const [store, setStore] = useState<Store | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const loaded = useRef(false)

  useEffect(() => {
    window.api.load().then((raw) => {
      const t = Date.now()
      setNow(t)
      setStore(ensureToday(normalizeStore(raw ?? emptyStore()), t))
      loaded.current = true
    })
  }, [])

  // clock tick: drives meter decay and midnight rollover
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      setStore((s) => (s ? ensureToday(s, t) : s))
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  // debounced persistence
  useEffect(() => {
    if (!store || !loaded.current) return
    const id = window.setTimeout(() => void window.api.save(store), 250)
    return () => window.clearTimeout(id)
  }, [store])

  const today = dateKey(now)

  const updateToday = useCallback((fn: (d: Day) => Day) => {
    const t = Date.now()
    setNow(t)
    setStore((s) => {
      if (!s) return s
      const withToday = ensureToday(s, t)
      const key = dateKey(t)
      return { ...withToday, days: { ...withToday.days, [key]: fn(withToday.days[key]) } }
    })
  }, [])

  const actions = {
    adjustMeters: (change: MeterChange) => updateToday((d) => changeMeters(d, Date.now(), change)),
    completeHabit: (id: HabitId) => updateToday((d) => completeHabit(d, id, Date.now())),
    undoHabit: (id: HabitId) => updateToday((d) => undoHabit(d, id, Date.now())),
    overrideMood: (target: number) => updateToday((d) => setScore(d, target)),
    addEvent: (text: string, mood: Mood) =>
      updateToday((d) => ({ ...d, events: [{ id: uid(), at: Date.now(), text, mood }, ...d.events] })),
    addTodo: (text: string) => updateToday((d) => ({ ...d, todos: [...d.todos, { id: uid(), text, done: false }] })),
    toggleTodo: (id: string) =>
      updateToday((d) => ({ ...d, todos: d.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
    removeTodo: (id: string) => updateToday((d) => ({ ...d, todos: d.todos.filter((t) => t.id !== id) }))
  }

  return { store, now, today, actions }
}

export type Actions = ReturnType<typeof useStore>['actions']
