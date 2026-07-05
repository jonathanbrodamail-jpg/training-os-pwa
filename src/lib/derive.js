import { isoDate, startOfWeek, DAYS_SHORT, parseISO } from './format.js'

export const MUSCLE_ORDER = ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Beine', 'Bauch', 'Ganzkörper']

export const CARDIO_ICON = {
  Laufen: 'directions_run',
  Radfahren: 'directions_bike',
  Schwimmen: 'pool',
  Volleyball: 'sports_volleyball',
  Sonstiges: 'self_improvement',
}

// cardio color: endurance sports = orange, the rest = blue (matches the design)
export function cardioTheme(sport) {
  const orange = ['Laufen', 'Radfahren', 'Schwimmen'].includes(sport)
  return orange
    ? { fg: '#ff9150', tint: 'rgba(255,145,80,.14)' }
    : { fg: '#7ab4ff', tint: 'rgba(120,180,255,.14)' }
}

export const STRENGTH_THEME = { fg: '#c9f23a', tint: 'rgba(201,242,58,.14)', icon: 'exercise' }

function groupBy(rows, keyFn) {
  const m = new Map()
  for (const r of rows) {
    const k = keyFn(r)
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(r)
  }
  return m
}

// Build the strength "session" for one date from Kraft-Sätze rows.
export function strengthSessionForDate(kraft, iso) {
  const rows = kraft.filter((r) => r.date === iso)
  if (!rows.length) return null
  const byEx = groupBy(rows, (r) => r.exercise)
  const exercises = [...byEx.entries()].map(([name, sets]) => {
    const ordered = [...sets].sort((a, b) => (a.set || 0) - (b.set || 0))
    return {
      name,
      muscles: [...new Set(sets.flatMap((s) => s.muscles || []))],
      sets: ordered.map((s, i) => ({ n: s.set || i + 1, reps: s.reps, weight: s.weight })),
    }
  })
  const setCount = rows.length
  return {
    type: 'strength',
    date: iso,
    name: 'Krafttraining',
    icon: STRENGTH_THEME.icon,
    fg: STRENGTH_THEME.fg,
    tint: STRENGTH_THEME.tint,
    exercises,
    meta: `${exercises.length} Übungen · ${setCount} Sätze`,
    sub: `${exercises.length} Übungen · ${setCount} Sätze`,
  }
}

export function cardioSessionForRow(r) {
  const t = cardioTheme(r.sport)
  const parts = []
  if (r.distance) parts.push(`${r.distance} km`)
  if (r.duration) parts.push(`${r.duration} min`)
  return {
    type: 'cardio',
    date: r.date,
    name: r.unit || r.sport || 'Cardio',
    sport: r.sport,
    icon: CARDIO_ICON[r.sport] || 'directions_run',
    fg: t.fg,
    tint: t.tint,
    stats: r,
    meta: [r.sport, parts.join(' · ')].filter(Boolean).join(' · '),
    sub: parts.join(' · ') || r.sport || '',
  }
}

// All sessions on a given date (strength + cardio).
export function sessionsForDate(kraft, cardio, iso) {
  const out = []
  const s = strengthSessionForDate(kraft, iso)
  if (s) out.push(s)
  for (const r of cardio.filter((c) => c.date === iso)) out.push(cardioSessionForRow(r))
  return out
}

// 7-day Monday..Sunday model for the week containing refDate.
export function weekModel(kraft, cardio, refDate = new Date()) {
  const monday = startOfWeek(refDate)
  const todayIso = isoDate(refDate)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(d.getDate() + i)
    const iso = isoDate(d)
    return {
      iso,
      dayShort: DAYS_SHORT[d.getDay()],
      dateNum: d.getDate(),
      isToday: iso === todayIso,
      sessions: sessionsForDate(kraft, cardio, iso),
    }
  })
}

// Weekly volume per muscle group for the week containing refDate.
export function weeklyVolume(kraft, refDate = new Date()) {
  const monday = startOfWeek(refDate)
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 7)
  const counts = new Map()
  for (const r of kraft) {
    const d = parseISO(r.date)
    if (d >= monday && d < sunday) {
      for (const m of r.muscles || []) counts.set(m, (counts.get(m) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([group, sets]) => ({ group, sets }))
    .sort((a, b) => b.sets - a.sets || MUSCLE_ORDER.indexOf(a.group) - MUSCLE_ORDER.indexOf(b.group))
}

// The most recent value at or before refIso; else the latest overall.
export function pickForDate(rows, iso) {
  return rows.find((r) => r.date === iso) || null
}
export function latest(rows) {
  return rows.length ? rows[rows.length - 1] : null
}

// The current calorie goal = the goal ("Ziel") of the most recent Notion entry
// that actually has one set. Falls back to 2400 only if no entry ever set a goal.
export function currentGoal(calories, fallback = 2400) {
  for (let i = calories.length - 1; i >= 0; i--) {
    if (calories[i]?.goal != null) return calories[i].goal
  }
  return fallback
}
