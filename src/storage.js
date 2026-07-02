const COWORKERS_KEY = 'phrase-tracker:coworkers'
const PHRASES_KEY = 'phrase-tracker:phrases'

export const COWORKER_COLORS = [
  '#e05252', '#e0a552', '#52a852', '#52a8a8',
  '#5279e0', '#8b52e0', '#d152b8', '#7a8b3d',
]

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadCoworkers() {
  return load(COWORKERS_KEY)
}

export function saveCoworkers(coworkers) {
  save(COWORKERS_KEY, coworkers)
}

export function loadPhrases() {
  return load(PHRASES_KEY)
}

export function savePhrases(phrases) {
  save(PHRASES_KEY, phrases)
}

export function newId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
