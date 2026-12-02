import { useEffect, useRef, useState } from 'react'
import { FaceIcon } from './icons'
import { Typed } from './Typed'
import { MOOD_OPTIONS, moodBucket, moodFace, moodPhrase, moodTone } from '../lib/mood'

interface Props {
  score: number
  readOnly: boolean
  onOverride: (score: number) => void
}

export function EmotionalStatus({ score, readOnly, onOverride }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = moodBucket(score) * 5

  return (
    <section className="section emotional">
      <div className="emotion-head">
        <h2 className="section-title">
          <Typed text="EMOTIONAL STATUS" animate={!readOnly} />
        </h2>
        {!readOnly && (
          <div className="override" ref={ref}>
            <button
              type="button"
              className="btn override-btn"
              aria-haspopup="listbox"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              OVERRIDE
            </button>
            {open && (
              <ul className="override-menu" role="listbox" aria-label="Set emotional status">
                {MOOD_OPTIONS.map((o) => (
                  <li key={o.score} role="option" aria-selected={o.score === current}>
                    <button
                      type="button"
                      className={`override-opt${o.score === current ? ' current' : ''}`}
                      onClick={() => {
                        onOverride(o.score)
                        setOpen(false)
                      }}
                    >
                      {o.phrase}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <div className={`emotion tone-${moodTone(score)}`}>
        <FaceIcon face={moodFace(score)} className="emotion-icon" />
        <Typed className="emotion-text" text={moodPhrase(score)} animate={!readOnly} speed={34} />
      </div>
    </section>
  )
}
