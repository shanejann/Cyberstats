import { type Day, DAY_START_HOUR, meters, score } from '../lib/model'
import type { Actions } from '../lib/useStore'
import { EmotionalStatus } from './EmotionalStatus'
import { EventLog } from './EventLog'
import { HabitsRow } from './HabitsRow'
import { HealthSection } from './HealthSection'
import { TodoList } from './TodoList'

interface Props {
  day: Day
  now: number
  /** present only for today's editable view */
  actions?: Actions
}

export function StatusView({ day, now, actions }: Props): React.JSX.Element {
  const readOnly = !actions
  const m = meters(day, now)
  // after 5pm, anything still undone puts today's streaks at risk
  const hour = new Date(now).getHours()
  const late = !readOnly && (hour >= 17 || hour < DAY_START_HOUR)
  const noop = (): void => {}
  return (
    <div className={`status-grid${readOnly ? '' : ' fill'}`}>
      <div className="col-left">
        <HabitsRow day={day} readOnly={readOnly} late={late} onComplete={actions?.completeHabit ?? noop} onUndo={actions?.undoHabit ?? noop} />
        <HealthSection food={m.food} energy={m.energy} readOnly={readOnly} onAdjust={actions?.adjustMeters ?? noop} />
        <EventLog events={day.events} readOnly={readOnly} onAdd={actions?.addEvent ?? noop} />
      </div>
      <div className="col-right">
        <EmotionalStatus score={score(day)} readOnly={readOnly} onOverride={actions?.overrideMood ?? noop} />
        <TodoList
          todos={day.todos}
          readOnly={readOnly}
          late={late}
          onAdd={actions?.addTodo ?? noop}
          onToggle={actions?.toggleTodo ?? noop}
          onRemove={actions?.removeTodo ?? noop}
        />
      </div>
    </div>
  )
}
