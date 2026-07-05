import { DBS, queryAll, P, send } from '../../server/notion.js'
import { fetchCorosLive } from '../../server/coros.js'

// GET /api/coros/today  →  today's health metrics, merged per field:
//   live COROS  >  newest Notion "📊 Coros Wellness-Daten" row  >  snapshot
//
// Live source (recovery / resting HR / HRV) comes from COROS's web API via
// COROS_EMAIL + COROS_PASSWORD (server-side env, see server/coros.js), or from
// your own COROS_BRIDGE_URL if you host one. Steps/sleep/stress are topped up
// from Notion (whose daily sync is one day behind but current enough).

const SNAPSHOT = {
  steps: 639, sleepScore: 74, recovery: 100, restingHr: 46,
  hrv: 42, activeKcal: 56, stress: 16, sleepHours: 8.8,
}

const pick = (...vals) => { for (const v of vals) if (v != null) return v; return null }

export default async function handler(req, res) {
  // --- live COROS (internal creds, then optional external bridge) ---
  let live = await fetchCorosLive()
  const bridge = process.env.COROS_BRIDGE_URL
  if (bridge) {
    try {
      const r = await fetch(bridge, { headers: { Accept: 'application/json' } })
      if (r.ok) live = { ...(live || {}), ...(await r.json()) }
    } catch { /* ignore */ }
  }

  // --- newest Notion Coros row ---
  let notion = null
  let notionDate = null
  try {
    if (process.env.NOTION_TOKEN) {
      const rows = await queryAll(DBS.coros, { sorts: [{ property: 'Datum', direction: 'descending' }], max: 1 })
      const r = rows[0]
      if (r) {
        notionDate = P.date(r.properties['Datum'])
        notion = {
          steps: P.num(r.properties['Schritte']),
          sleepScore: P.num(r.properties['Sleep Score']),
          recovery: P.num(r.properties['Recovery (%)']),
          restingHr: P.num(r.properties['Ruhepuls']),
          hrv: P.num(r.properties['HRV']),
          stress: P.num(r.properties['Stress Level']),
          sleepHours: P.num(r.properties['Schlaf (Std)']),
        }
      }
    }
  } catch { /* ignore */ }

  const L = live || {}
  const N = notion || {}
  const merged = {
    date: new Date().toISOString().slice(0, 10),
    steps: pick(L.steps, N.steps, SNAPSHOT.steps),
    sleepScore: pick(L.sleepScore, N.sleepScore, SNAPSHOT.sleepScore),
    recovery: pick(L.recovery, N.recovery, SNAPSHOT.recovery),
    restingHr: pick(L.restingHr, N.restingHr, SNAPSHOT.restingHr),
    hrv: pick(L.hrv, N.hrv, SNAPSHOT.hrv),
    stress: pick(L.stress, N.stress, SNAPSHOT.stress),
    sleepHours: pick(L.sleepHours, N.sleepHours, SNAPSHOT.sleepHours),
    activeKcal: pick(L.activeKcal, SNAPSHOT.activeKcal),
    source: live ? 'coros-live' : notion ? 'notion-latest' : 'snapshot',
    notionDate,
  }
  return send(res, 200, merged)
}
