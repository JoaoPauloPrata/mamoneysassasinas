import { useState } from 'react'
import { newId } from '../storage.js'

function nowLocal() {
  const d = new Date()
  d.setSeconds(0, 0)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function PhrasesPage({ coworkers, phrases, setPhrases, goToCoworkers }) {
  const [text, setText] = useState('')
  const [coworkerId, setCoworkerId] = useState('')
  const [date, setDate] = useState(nowLocal)
  const [editingId, setEditingId] = useState(null)

  const coworkerById = Object.fromEntries(coworkers.map((c) => [c.id, c]))

  function resetForm() {
    setText('')
    setCoworkerId('')
    setDate(nowLocal())
    setEditingId(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed || !coworkerId) return

    if (editingId) {
      setPhrases(
        phrases.map((p) =>
          p.id === editingId ? { ...p, text: trimmed, coworkerId, date } : p,
        ),
      )
    } else {
      setPhrases([...phrases, { id: newId(), text: trimmed, coworkerId, date }])
    }
    resetForm()
  }

  function startEdit(phrase) {
    setEditingId(phrase.id)
    setText(phrase.text)
    setCoworkerId(phrase.coworkerId)
    setDate(phrase.date)
  }

  function remove(phrase) {
    if (!window.confirm('Delete this phrase?')) return
    setPhrases(phrases.filter((p) => p.id !== phrase.id))
    if (editingId === phrase.id) resetForm()
  }

  if (coworkers.length === 0) {
    return (
      <section>
        <h2>Phrases</h2>
        <p className="empty">
          You need at least one coworker before recording phrases.{' '}
          <button className="link" onClick={goToCoworkers}>
            Add a coworker first →
          </button>
        </p>
      </section>
    )
  }

  const sorted = [...phrases].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <section>
      <h2>Phrases</h2>

      <form className="card form-col" onSubmit={handleSubmit}>
        <textarea
          placeholder='"I never said that." — someone who definitely said that'
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
        />
        <div className="form-row">
          <select value={coworkerId} onChange={(e) => setCoworkerId(e.target.value)}>
            <option value="">Who said it?</option>
            {coworkers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button type="submit" className="primary">
            {editingId ? 'Save' : 'Record phrase'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {sorted.length === 0 ? (
        <p className="empty">No phrases recorded yet. Ears open. 👂</p>
      ) : (
        <ul className="list">
          {sorted.map((p) => {
            const c = coworkerById[p.coworkerId]
            return (
              <li key={p.id} className="card list-item">
                <span className="avatar" style={{ background: c?.color ?? '#999' }}>
                  {(c?.name ?? '?').charAt(0).toUpperCase()}
                </span>
                <span className="grow">
                  <em>“{p.text}”</em>
                  <small>
                    {c?.name ?? 'Unknown'} · {new Date(p.date).toLocaleString()}
                  </small>
                </span>
                <button onClick={() => startEdit(p)}>Edit</button>
                <button className="danger" onClick={() => remove(p)}>
                  Delete
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
