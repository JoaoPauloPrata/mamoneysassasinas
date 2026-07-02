import { useMemo, useState } from 'react'
import Heatmap, { dateKey } from '../components/Heatmap.jsx'

export default function Dashboard({ coworkers, phrases }) {
  const [selectedCoworkerId, setSelectedCoworkerId] = useState('all')
  const [selectedDay, setSelectedDay] = useState(() => dateKey(new Date()))

  const coworkerById = Object.fromEntries(coworkers.map((c) => [c.id, c]))

  const filtered = useMemo(
    () =>
      selectedCoworkerId === 'all'
        ? phrases
        : phrases.filter((p) => p.coworkerId === selectedCoworkerId),
    [phrases, selectedCoworkerId],
  )

  const todayKey = dateKey(new Date())
  const todayCount = filtered.filter((p) => p.date.slice(0, 10) === todayKey).length

  const topCoworker = useMemo(() => {
    const counts = {}
    for (const p of phrases) counts[p.coworkerId] = (counts[p.coworkerId] ?? 0) + 1
    const [id, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] ?? []
    return id ? { name: coworkerById[id]?.name ?? 'Unknown', count } : null
  }, [phrases, coworkers])

  const dayPhrases = filtered
    .filter((p) => p.date.slice(0, 10) === selectedDay)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <section>
      <h2>Dashboard</h2>

      <div className="stats">
        <div className="card stat">
          <span className="stat-value">{filtered.length}</span>
          <span className="stat-label">total phrases</span>
        </div>
        <div className="card stat">
          <span className="stat-value">{todayCount}</span>
          <span className="stat-label">today</span>
        </div>
        <div className="card stat">
          <span className="stat-value">{topCoworker ? topCoworker.name : '—'}</span>
          <span className="stat-label">
            {topCoworker ? `top talker (${topCoworker.count})` : 'top talker'}
          </span>
        </div>
      </div>

      <div className="chips">
        <button
          className={selectedCoworkerId === 'all' ? 'chip active' : 'chip'}
          onClick={() => setSelectedCoworkerId('all')}
        >
          Everyone
        </button>
        {coworkers.map((c) => (
          <button
            key={c.id}
            className={selectedCoworkerId === c.id ? 'chip active' : 'chip'}
            style={{ '--chip-color': c.color }}
            onClick={() => setSelectedCoworkerId(c.id)}
          >
            <span className="dot" style={{ background: c.color }} />
            {c.name}
          </button>
        ))}
      </div>

      <div className="card">
        <Heatmap phrases={filtered} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
      </div>

      <h3>
        {new Date(selectedDay + 'T00:00').toLocaleDateString(undefined, {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </h3>
      {dayPhrases.length === 0 ? (
        <p className="empty">Nothing memorable was said this day. Suspiciously quiet. 🤫</p>
      ) : (
        <ul className="list">
          {dayPhrases.map((p) => {
            const c = coworkerById[p.coworkerId]
            return (
              <li key={p.id} className="card list-item">
                <span className="avatar" style={{ background: c?.color ?? '#999' }}>
                  {(c?.name ?? '?').charAt(0).toUpperCase()}
                </span>
                <span className="grow">
                  <em>“{p.text}”</em>
                  <small>
                    {c?.name ?? 'Unknown'} ·{' '}
                    {new Date(p.date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </small>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
