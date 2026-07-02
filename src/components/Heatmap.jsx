const WEEKS = 26
const LEVEL_COLORS = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function dateKey(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function level(count) {
  if (count === 0) return 0
  if (count === 1) return 1
  if (count <= 3) return 2
  if (count <= 5) return 3
  return 4
}

export default function Heatmap({ phrases, selectedDay, onSelectDay }) {
  const counts = {}
  for (const p of phrases) {
    const key = p.date.slice(0, 10)
    counts[key] = (counts[key] ?? 0) + 1
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayKey = dateKey(today)

  // Start on the Sunday of the week WEEKS-1 weeks ago, like GitHub's grid.
  const start = new Date(today)
  start.setDate(start.getDate() - start.getDay() - (WEEKS - 1) * 7)

  const weeks = []
  const monthLabels = []
  let lastMonth = -1
  for (let w = 0; w < WEEKS; w++) {
    const days = []
    for (let d = 0; d < 7; d++) {
      const date = new Date(start)
      date.setDate(start.getDate() + w * 7 + d)
      days.push(date)
    }
    weeks.push(days)
    const firstDay = days[0]
    if (firstDay.getMonth() !== lastMonth && firstDay.getDate() <= 14) {
      monthLabels.push({ week: w, label: MONTHS[firstDay.getMonth()] })
      lastMonth = firstDay.getMonth()
    }
  }

  return (
    <div className="heatmap">
      <div className="heatmap-months">
        {monthLabels.map((m) => (
          <span key={m.week} style={{ gridColumnStart: m.week + 2 }}>
            {m.label}
          </span>
        ))}
      </div>
      <div className="heatmap-body">
        <div className="heatmap-day-labels">
          {DAY_LABELS.map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </div>
        {weeks.map((days, w) => (
          <div key={w} className="heatmap-week">
            {days.map((date) => {
              const key = dateKey(date)
              const future = key > todayKey
              const count = counts[key] ?? 0
              return (
                <button
                  key={key}
                  className={
                    'heatmap-cell' + (key === selectedDay ? ' selected' : '') + (future ? ' future' : '')
                  }
                  style={{ background: future ? 'transparent' : LEVEL_COLORS[level(count)] }}
                  title={future ? '' : `${count} phrase(s) on ${key}`}
                  disabled={future}
                  onClick={() => onSelectDay(key)}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        {LEVEL_COLORS.map((c) => (
          <span key={c} className="heatmap-cell" style={{ background: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}
