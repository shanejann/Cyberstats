import { useState } from 'react'
import type { Todo } from '../lib/model'
import { CloseIcon } from './icons'
import { useFreshIds } from './EventLog'
import { Typed } from './Typed'

interface Props {
  todos: Todo[]
  readOnly: boolean
  late: boolean
  onAdd: (text: string) => void
  onToggle: (id: string) => void
  onRemove: (id: string) => void
}

export function TodoList({ todos, readOnly, late, onAdd, onToggle, onRemove }: Props): React.JSX.Element {
  const [text, setText] = useState('')
  const isFresh = useFreshIds(todos)
  const done = todos.filter((t) => t.done).length

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    onAdd(t)
    setText('')
  }

  return (
    <section className="section grow">
      <h2 className="section-title">
        <Typed text="TO-DO" animate={!readOnly} />
        {todos.length > 0 && (
          <span className="count">
            {done}/{todos.length}
          </span>
        )}
      </h2>
      {!readOnly && (
        <form className="entry-form" onSubmit={submit}>
          <input
            className="field grow"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a task…"
            aria-label="New task"
            maxLength={200}
          />
          <button type="submit" className="btn" disabled={!text.trim()}>
            ADD
          </button>
        </form>
      )}
      <ul className="todos">
        {todos.length === 0 && <li className="empty">{readOnly ? 'No tasks.' : 'No tasks. Enjoy it.'}</li>}
        {todos.map((t) => (
          <li key={t.id} className={`todo ${t.done ? 'done' : ''} ${late && !t.done ? 'at-risk' : ''}`}>
            <label className="check">
              <input type="checkbox" checked={t.done} disabled={readOnly} onChange={() => onToggle(t.id)} />
              <span className="box" />
              <span className="todo-text">
                <Typed text={t.text} animate={!readOnly && isFresh(t.id)} />
              </span>
            </label>
            {!readOnly && (
              <button type="button" className="icon-btn" title="Remove task" aria-label={`Remove ${t.text}`} onClick={() => onRemove(t.id)}>
                <CloseIcon />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
