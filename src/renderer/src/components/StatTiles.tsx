import { habitStreak, happiness, happinessTone, taskStreak, type Tone } from '../lib/stats'
import type { Store } from '../lib/model'

function Tile({ label, value, sub, tone, big }: { label: string; value: string; sub: string; tone: Tone; big?: boolean }): React.JSX.Element {
  return (
    <div className={`stat tone-${tone} ${big ? 'big' : ''}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  )
}

const days = (n: number): string => `${n} ${n === 1 ? 'DAY' : 'DAYS'}`

/** Whole-history stats; deliberately independent of the day selected in the calendar. */
export function StatTiles({ store, now }: { store: Store; now: number }): React.JSX.Element {
  const habits = habitStreak(store, now)
  const tasks = taskStreak(store, now)
  const avg = happiness(store, now)

  return (
    <div className="stats">
      <Tile label="HABIT STREAK" value={days(habits)} sub="ALL 4 HABITS" tone={habits > 0 ? 'good' : 'ok'} />
      <Tile
        big
        label="HAPPINESS"
        value={avg === null ? '—' : `${Math.round(avg)}%`}
        sub="2-WEEK AVERAGE"
        tone={avg === null ? 'ok' : happinessTone(avg)}
      />
      <Tile
        label={tasks.kind === 'failure' ? 'TASK FAIL STREAK' : 'TASK STREAK'}
        value={tasks.kind ? days(tasks.days) : '—'}
        sub={tasks.kind === 'failure' ? 'TASKS LEFT UNDONE' : 'ALL TASKS DONE'}
        tone={tasks.kind === 'failure' ? 'bad' : tasks.kind === 'success' ? 'good' : 'ok'}
      />
    </div>
  )
}
