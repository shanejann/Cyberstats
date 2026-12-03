import { useMemo, useState } from 'react'
import { type Store, dateKey, dayKey, parseKey } from '../lib/model'
import { CalendarPicker } from './CalendarPicker'
import { StatTiles } from './StatTiles'
import { StatusView } from './StatusView'
import { Typed } from './Typed'

export function HistoryView({ store, now }: { store: Store; now: number }): React.JSX.Element {
  const today = dayKey(now)
  const yesterday = dateKey(new Date(parseKey(today).getTime() - 12 * 3_600_000))
  const past = useMemo(() => Object.keys(store.days).filter((k) => k < today).sort(), [store, today])
  const available = useMemo(() => new Set(past), [past])
  const [selected, setSelected] = useState<string | null>(past[past.length - 1] ?? null)

  const day = selected ? store.days[selected] : undefined
  const [exported, setExported] = useState(false)

  const doExport = async (): Promise<void> => {
    if (await window.api.exportData(store)) {
      setExported(true)
      window.setTimeout(() => setExported(false), 2500)
    }
  }

  return (
    <>
    <div className="history-top">
      <button type="button" className="btn" onClick={() => void doExport()}>
        {exported ? 'EXPORTED ✓' : 'EXPORT DATA'}
      </button>
    </div>
    <div className="history">
      <aside className="history-side">
        <h2 className="section-title">
          <Typed text="ARCHIVE" />
        </h2>
        <CalendarPicker available={available} selected={selected} max={yesterday} onSelect={setSelected} />
        <p className="hint">Read-only records of past days. Only days with data can be opened.</p>
      </aside>
      <div className="history-main">
        <StatTiles store={store} now={now} />
        {day ? (
          <>
            <div className="history-banner">
              <span className="pill">READ ONLY</span>
              {parseKey(day.date).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <StatusView key={day.date} day={day} now={now} />
          </>
        ) : (
          <p className="empty big">No archived days yet. Check back tomorrow.</p>
        )}
      </div>
    </div>
    </>
  )
}
