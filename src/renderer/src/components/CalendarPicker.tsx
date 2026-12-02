import { useState } from 'react'
import { dateKey, parseKey } from '../lib/model'
import { ChevronIcon } from './icons'

interface Props {
  /** dates (YYYY-MM-DD) that have archived data; all others are disabled */
  available: Set<string>
  selected: string | null
  /** latest selectable date (yesterday); nothing after this can be picked */
  max: string
  onSelect: (key: string) => void
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function CalendarPicker({ available, selected, max, onSelect }: Props): React.JSX.Element {
  const initial = parseKey(selected ?? max)
  const [view, setView] = useState({ y: initial.getFullYear(), m: initial.getMonth() })

  const earliest = [...available].sort()[0]
  const minDate = earliest ? parseKey(earliest) : parseKey(max)
  const maxDate = parseKey(max)
  const canPrev = view.y * 12 + view.m > minDate.getFullYear() * 12 + minDate.getMonth()
  const canNext = view.y * 12 + view.m < maxDate.getFullYear() * 12 + maxDate.getMonth()

  const shift = (delta: number): void => {
    const d = new Date(view.y, view.m + delta, 1)
    setView({ y: d.getFullYear(), m: d.getMonth() })
  }

  const first = new Date(view.y, view.m, 1)
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate()
  const cells: (string | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => dateKey(new Date(view.y, view.m, i + 1)))
  ]

  return (
    <div className="calendar">
      <div className="cal-head">
        <button type="button" className="icon-btn" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month">
          <ChevronIcon dir="left" />
        </button>
        <span className="cal-title">
          {first.toLocaleDateString([], { month: 'long', year: 'numeric' }).toUpperCase()}
        </span>
        <button type="button" className="icon-btn" onClick={() => shift(1)} disabled={!canNext} aria-label="Next month">
          <ChevronIcon dir="right" />
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((w, i) => (
          <span key={i} className="cal-dow">
            {w}
          </span>
        ))}
        {cells.map((key, i) =>
          key === null ? (
            <span key={`b${i}`} />
          ) : (
            <button
              key={key}
              type="button"
              className={`cal-day ${key === selected ? 'selected' : ''} ${available.has(key) ? 'has-data' : ''}`}
              disabled={key > max || !available.has(key)}
              onClick={() => onSelect(key)}
              aria-label={key}
              aria-pressed={key === selected}
            >
              {Number(key.slice(8))}
            </button>
          )
        )}
      </div>
    </div>
  )
}
