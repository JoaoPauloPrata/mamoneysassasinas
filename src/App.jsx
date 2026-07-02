import { useEffect, useRef, useState } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import PhrasesPage from './pages/PhrasesPage.jsx'
import CoworkersPage from './pages/CoworkersPage.jsx'
import {
  fetchRemote,
  loadCoworkers,
  loadPhrases,
  pushRemote,
  saveCoworkers,
  savePhrases,
} from './storage.js'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'phrases', label: 'Phrases' },
  { id: 'coworkers', label: 'Coworkers' },
]

const SYNC_LABELS = {
  loading: '⏳ loading…',
  ok: '☁️ synced',
  saving: '☁️ saving…',
  local: '💾 local only',
  error: '⚠️ sync failed',
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [coworkers, setCoworkers] = useState(loadCoworkers)
  const [phrases, setPhrases] = useState(loadPhrases)
  const [sync, setSync] = useState('loading')
  // Blocks the save effect from pushing local data over the server copy
  // before the initial fetch has answered.
  const remoteReady = useRef(false)

  useEffect(() => {
    fetchRemote()
      .then((data) => {
        setCoworkers(Array.isArray(data.coworkers) ? data.coworkers : [])
        setPhrases(Array.isArray(data.phrases) ? data.phrases : [])
        remoteReady.current = true
        setSync('ok')
      })
      .catch(() => setSync('local'))
  }, [])

  useEffect(() => {
    saveCoworkers(coworkers)
    savePhrases(phrases)
    if (!remoteReady.current) return
    setSync('saving')
    const timer = setTimeout(() => {
      pushRemote({ coworkers, phrases })
        .then(() => setSync('ok'))
        .catch(() => setSync('error'))
    }, 800)
    return () => clearTimeout(timer)
  }, [coworkers, phrases])

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          💬 Phrase Tracker <span className="sync-badge">{SYNC_LABELS[sync]}</span>
        </h1>
        <nav>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? 'tab active' : 'tab'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {tab === 'dashboard' && <Dashboard coworkers={coworkers} phrases={phrases} />}
        {tab === 'phrases' && (
          <PhrasesPage
            coworkers={coworkers}
            phrases={phrases}
            setPhrases={setPhrases}
            goToCoworkers={() => setTab('coworkers')}
          />
        )}
        {tab === 'coworkers' && (
          <CoworkersPage
            coworkers={coworkers}
            setCoworkers={setCoworkers}
            phrases={phrases}
            setPhrases={setPhrases}
          />
        )}
      </main>
    </div>
  )
}
