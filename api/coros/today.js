import { DBS, queryAll, P, send } from '../../server/notion.js'

// GET /api/coros/today  →  today's live health metrics.
//
// The Coros data used during development comes through an Anthropic MCP connector
// that a deployed server cannot call. So this endpoint resolves in three tiers:
//   1. COROS_BRIDGE_URL env  → your own live Coros bridge (returns the JSON shape below).
//   2. newest row in the Notion "📊 Coros Wellness-Daten" DB (freshest server-side data).
//   3. a real snapshot captured on 2026-07-04 as a last resort.
//
// To wire live Coros, deploy a small bridge that returns:
//   { steps, sleepScore, recovery, restingHr, hrv, activeKcal, stress, sleepHours, date }
// and set COROS_BRIDGE_URL to its URL. Nothing else changes.

const SNAPSHOT = {
  date: '2026-07-04',
  steps: 639,
  sleepScore: 74,
  recovery: 100,
  restingHr: 46,
  hrv: 42,
  activeKcal: 56,
  stress: 16,
  sleepHours: 8.8,
  source: 'snapshot',
}

export default async function handler(req, res) {
  // Tier 1 – live bridge
  const bridge = process.env.COROS_BRIDGE_URL
  if (bridge) {
    try {
      const r = await fetch(bridge, { headers: { Accept: 'application/json' } })
      if (r.ok) return send(res, 200, { ...(await r.json()), source: 'bridge' })
    } catch { /* fall through */ }
  }

  // Tier 2 – newest Notion Coros row
  try {
    if (process.env.NOTION_TOKEN) {
      const rows = await queryAll(DBS.coros, { sorts: [{ property: 'Datum', direction: 'descending' }], max: 1 })
      if (rows[0]) {
        const r = rows[0]
        return send(res, 200, {
          date: P.date(r.properties['Datum']),
          steps: P.num(r.properties['Schritte']),
          sleepScore: P.num(r.properties['Sleep Score']),
          recovery: P.num(r.properties['Recovery (%)']),
          restingHr: P.num(r.properties['Ruhepuls']),
          hrv: P.num(r.properties['HRV']),
          activeKcal: null,
          stress: P.num(r.properties['Stress Level']),
          sleepHours: P.num(r.properties['Schlaf (Std)']),
          source: 'notion-latest',
        })
      }
    }
  } catch { /* fall through */ }

  // Tier 3 – snapshot
  return send(res, 200, SNAPSHOT)
}
