import { useState } from 'react'
import { COWORKER_COLORS, newId } from '../storage.js'

export default function CoworkersPage({ coworkers, setCoworkers, phrases, setPhrases }) {
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    if (editingId) {
      setCoworkers(coworkers.map((c) => (c.id === editingId ? { ...c, name: trimmed } : c)))
      setEditingId(null)
    } else {
      setCoworkers([
        ...coworkers,
        {
          id: newId(),
          name: trimmed,
          color: COWORKER_COLORS[coworkers.length % COWORKER_COLORS.length],
        },
      ])
    }
    setName('')
  }

  function startEdit(coworker) {
    setEditingId(coworker.id)
    setName(coworker.name)
  }

  function cancelEdit() {
    setEditingId(null)
    setName('')
  }

  function remove(coworker) {
    const count = phrases.filter((p) => p.coworkerId === coworker.id).length
    const msg = count
      ? `Delete ${coworker.name} and their ${count} phrase(s)?`
      : `Delete ${coworker.name}?`
    if (!window.confirm(msg)) return
    setCoworkers(coworkers.filter((c) => c.id !== coworker.id))
    setPhrases(phrases.filter((p) => p.coworkerId !== coworker.id))
    if (editingId === coworker.id) cancelEdit()
  }

  return (
    <section>
      <h2>Coworkers</h2>

      <form className="card form-row" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Coworker name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="primary">
          {editingId ? 'Save' : 'Add coworker'}
        </button>
        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      {coworkers.length === 0 ? (
        <p className="empty">No coworkers yet. Add the first victim above. 😄</p>
      ) : (
        <ul className="list">
          {coworkers.map((c) => (
            <li key={c.id} className="card list-item">
              <span className="avatar" style={{ background: c.color }}>
                {c.name.charAt(0).toUpperCase()}
              </span>
              <span className="grow">
                <strong>{c.name}</strong>
                <small>{phrases.filter((p) => p.coworkerId === c.id).length} phrase(s)</small>
              </span>
              <button onClick={() => startEdit(c)}>Edit</button>
              <button className="danger" onClick={() => remove(c)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
