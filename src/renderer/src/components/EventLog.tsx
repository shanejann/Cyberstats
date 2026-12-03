import { useRef, useState } from 'react'
import { MOODS, type LogEvent, type Mood } from '../lib/model'
import { Typed } from './Typed'

export function useFreshIds(items: { id: string }[]): (id: string) => boolean {
  const initial = useRef<Set<string> | null>(null)
  if (initial.current === null) initial.current = new Set(items.map((i) => i.id))
  return (id) => !initial.current!.has(id)
}

const fmtTime = (at: number): string =>
  new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

interface Props {
  events: LogEvent[]
  readOnly: boolean
  onAdd: (text: string, mood: Mood) => void
}

export function EventLog({ events, readOnly, onAdd }: Props): React.JSX.Element {
  const [text, setText] = useState('')
  const [mood, setMood] = useState<Mood>(0)
  const isFresh = useFreshIds(events)

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    onAdd(t, mood)
    setText('')
    setMood(0)
  }

  return (
    <section className="section grow">
      <h2 className="section-title">
        <Typed text="EVENT LOG" animate={!readOnly} />
      </h2>
      {!readOnly && (
        <form className="entry-form" onSubmit={submit}>
          <input
            className="field grow"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What happened?"
            aria-label="Event description"
            maxLength={200}
          />
          <select
            className="field mood-select"
            value={mood}
            onChange={(e) => setMood(Number(e.target.value) as Mood)}
            aria-label="How did it make you feel?"
          >
            {MOODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.symbol}
              </option>
            ))}
          </select>
          <button type="submit" className="btn" disabled={!text.trim()}>
            LOG
          </button>
        </form>
      )}
      <ul className="log">
        {events.length === 0 && <li className="empty">{readOnly ? 'No events recorded.' : 'Nothing logged yet today.'}</li>}
        {events.map((ev) => {
          const m = MOODS.find((x) => x.value === ev.mood)!
          return (
            <li key={ev.id} className="log-item">
              <span className={`mood-chip mood-${ev.mood}`} title={m.label}>
                {m.symbol}
              </span>
              <span className="log-time">{fmtTime(ev.at)}</span>
              <span className="log-text">
                <Typed text={ev.text} animate={!readOnly && isFresh(ev.id)} />
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
