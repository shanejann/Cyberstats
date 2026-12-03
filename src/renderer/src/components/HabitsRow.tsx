import { useEffect, useState, type ReactNode } from 'react'
import { RunnerIcon, ShirtIcon, ShowerIcon, ToothbrushIcon } from './icons'
import { HABITS, UNDO_MS, canUndoHabit, type Day, type HabitId } from '../lib/model'

const ICONS: Record<HabitId, ReactNode> = {
  brush: <ToothbrushIcon />,
  exercise: <RunnerIcon />,
  shower: <ShowerIcon />,
  dress: <ShirtIcon />
}

const fmt = (n: number): string => `${n > 0 ? '+' : '−'}${Math.abs(n)}`

interface Props {
  day: Day
  readOnly: boolean
  late: boolean
  onComplete: (id: HabitId) => void
  onUndo: (id: HabitId) => void
}

export function HabitsRow({ day, readOnly, late, onComplete, onUndo }: Props): React.JSX.Element {
  const habits = day.habits ?? {}
  const all = HABITS.every((h) => habits[h.id])
  const undoAt = day.habitUndo?.at
  const [, rerender] = useState(0)

  // re-render the moment the undo window closes so the button locks
  useEffect(() => {
    if (undoAt === undefined) return
    const ms = undoAt + UNDO_MS - Date.now()
    if (ms <= 0) return
    const id = window.setTimeout(() => rerender((n) => n + 1), ms + 30)
    return () => window.clearTimeout(id)
  }, [undoAt])

  return (
    <section className="section">
      <div className={`habits ${all ? 'all-done' : ''}`}>
        {HABITS.map((h) => {
          const done = !!habits[h.id]
          const undoable = !readOnly && done && canUndoHabit(day, h.id, Date.now())
          const effect = `${fmt(h.energy)}% energy, +${h.mood} status`
          return (
            <button
              key={h.id}
              type="button"
              className={`habit ${done ? 'done' : ''} ${undoable ? 'undoable' : ''} ${late && !done ? 'at-risk' : ''}`}
              style={undoable ? { ['--elapsed' as string]: `-${Date.now() - day.habitUndo!.at}ms` } : undefined}
              title={undoable ? `${h.label} — click to undo` : `${h.label} — ${effect}${done ? ' (done today)' : ''}`}
              aria-label={undoable ? `Undo ${h.label}` : h.label}
              aria-pressed={done}
              disabled={readOnly || (done && !undoable)}
              onClick={() => (undoable ? onUndo(h.id) : onComplete(h.id))}
            >
              {ICONS[h.id]}
            </button>
          )
        })}
      </div>
    </section>
  )
}
