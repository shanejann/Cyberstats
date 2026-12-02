import type { ReactNode } from 'react'
import { BoltIcon, BurgerIcon, CoffeeIcon, ForkKnifeIcon, ShoeIcon, SnackIcon } from './icons'
import { Typed } from './Typed'
import { COFFEE, MEAL, RUN, SNACK, type MeterChange } from '../lib/model'

const R = 44
const C = 2 * Math.PI * R

export const meterTone = (pct: number): 'ok' | 'warn' | 'crit' => (pct < 10 ? 'crit' : pct < 33 ? 'warn' : 'ok')

function RingMeter({ label, value, icon }: { label: string; value: number; icon: ReactNode }): React.JSX.Element {
  const pct = Math.round(value)
  return (
    <div className={`ring tone-${meterTone(value)}`} role="meter" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <svg viewBox="0 0 100 100">
        <circle className="ring-track" cx="50" cy="50" r={R} />
        <circle
          className="ring-fill"
          cx="50"
          cy="50"
          r={R}
          strokeDasharray={C}
          strokeDashoffset={C * (1 - value / 100)}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className="ring-icon">{icon}</div>
      <div className="ring-pct">{pct}%</div>
    </div>
  )
}

function ActionButton({
  title,
  onClick,
  disabled,
  children
}: {
  title: string
  onClick: () => void
  disabled: boolean
  children: ReactNode
}): React.JSX.Element {
  return (
    <button type="button" className="btn action" title={title} aria-label={title} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

interface Props {
  food: number
  energy: number
  readOnly: boolean
  onAdjust: (c: MeterChange) => void
}

export function HealthSection({ food, energy, readOnly, onAdjust }: Props): React.JSX.Element {
  return (
    <section className="section">
      <h2 className="section-title">
        <Typed text="HEALTH" animate={!readOnly} />
      </h2>
      <div className="meters">
        <div className="meter-group">
          <RingMeter label="Food" value={food} icon={<ForkKnifeIcon />} />
          <div className="meter-actions">
            <ActionButton title="Meal — fills food to max" onClick={() => onAdjust(MEAL())} disabled={readOnly}>
              <BurgerIcon />
            </ActionButton>
            <ActionButton title="Snack — +33% food" onClick={() => onAdjust(SNACK())} disabled={readOnly}>
              <SnackIcon />
            </ActionButton>
          </div>
        </div>
        <div className="meter-group">
          <RingMeter label="Energy" value={energy} icon={<BoltIcon />} />
          <div className="meter-actions">
            <ActionButton title="Coffee — +50% energy" onClick={() => onAdjust(COFFEE())} disabled={readOnly}>
              <CoffeeIcon />
            </ActionButton>
            <ActionButton title="Run / walk — +50% energy" onClick={() => onAdjust(RUN())} disabled={readOnly}>
              <ShoeIcon />
            </ActionButton>
          </div>
        </div>
      </div>
    </section>
  )
}
