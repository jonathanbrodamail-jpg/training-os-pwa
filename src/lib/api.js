// Client data layer. Talks to the Vercel Serverless Functions under /api.
// If the API is unreachable (local `vite dev`, offline, or tokens not yet set)
// it transparently falls back to bundled demo data so the UI always renders.
import { demoWeight, demoCalories, demoCoros, demoCorosToday, demoKraft, demoCardio } from './demo.js'

async function get(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`${url} → ${res.status}`)
  return res.json()
}

async function query(db) {
  const { rows } = await get(`/api/notion/query?db=${db}&limit=400`)
  return rows
}

// Returns { weight, calories, coros, corosToday, kraft, cardio, live }.
// `live` is false when any part fell back to demo data.
export async function loadAll() {
  const parts = await Promise.allSettled([
    query('gewicht'),
    query('kalorien'),
    query('coros'),
    get('/api/coros/today'),
    query('kraft'),
    query('cardio'),
  ])

  const [w, c, co, ct, k, cd] = parts
  const ok = parts.every((p) => p.status === 'fulfilled')

  return {
    live: ok,
    weight: w.status === 'fulfilled' && w.value.length ? w.value : demoWeight,
    calories: c.status === 'fulfilled' && c.value.length ? c.value : demoCalories,
    coros: co.status === 'fulfilled' && co.value.length ? co.value : demoCoros,
    corosToday: ct.status === 'fulfilled' ? ct.value : demoCorosToday,
    kraft: k.status === 'fulfilled' && k.value.length ? k.value : demoKraft,
    cardio: cd.status === 'fulfilled' && cd.value.length ? cd.value : demoCardio,
  }
}

export async function createEntry(payload) {
  const res = await fetch('/api/notion/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || 'Speichern fehlgeschlagen')
  return json
}
