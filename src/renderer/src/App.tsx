import { useState } from 'react'
import { HistoryView } from './components/HistoryView'
import { StatusView } from './components/StatusView'
import { TrendView } from './components/TrendView'
import { parseKey } from './lib/model'
import { useStore } from './lib/useStore'

type Tab = 'status' | 'history' | 'trend'

export default function App(): React.JSX.Element {
  const { store, now, today, actions } = useStore()
  const [tab, setTab] = useState<Tab>('status')

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" />
          STATUS<span className="slash">//</span>TODO
        </div>
        <nav className="tabs" role="tablist">
          {(['status', 'history', 'trend'] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </nav>
        <span className="today">
          {parseKey(today).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
        </span>
      </header>
      <main className={`content${store && tab === 'status' ? ' fill' : ''}`}>
        {!store ? (
          <p className="empty big">INITIALISING…</p>
        ) : tab === 'status' ? (
          <StatusView day={store.days[today]} now={now} actions={actions} />
        ) : tab === 'history' ? (
          <HistoryView store={store} now={now} />
        ) : (
          <TrendView store={store} now={now} />
        )}
      </main>
      <footer className="footer">
        <button type="button" className="link" onClick={() => void window.api.reveal()}>
          OPEN DATA FOLDER
        </button>
      </footer>
    </div>
  )
}
