import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import PhrasesPage from './pages/PhrasesPage.jsx'
import CoworkersPage from './pages/CoworkersPage.jsx'
import { loadCoworkers, loadPhrases, saveCoworkers, savePhrases } from './storage.js'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'phrases', label: 'Phrases' },
  { id: 'coworkers', label: 'Coworkers' },
]

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [coworkers, setCoworkers] = useState(loadCoworkers)
  const [phrases, setPhrases] = useState(loadPhrases)

  useEffect(() => saveCoworkers(coworkers), [coworkers])
  useEffect(() => savePhrases(phrases), [phrases])

  return (
    <div className="app">
      <header className="app-header">
        <h1>💬 Phrase Tracker</h1>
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
