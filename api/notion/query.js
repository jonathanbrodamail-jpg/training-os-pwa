import { DBS, queryAll, P, send } from '../../server/notion.js'

// GET /api/notion/query?db=<gewicht|kalorien|kraft|cardio|coros>&limit=200
// Returns normalized rows sorted by Datum ascending.
export default async function handler(req, res) {
  try {
    const db = String(req.query.db || '')
    const limit = Math.min(Number(req.query.limit) || 200, 400)
    if (!DBS[db]) return send(res, 400, { error: 'unknown db' })

    const rows = await queryAll(DBS[db], {
      sorts: [{ property: 'Datum', direction: 'ascending' }],
      max: limit,
    })
    return send(res, 200, { rows: rows.map(MAP[db]) })
  } catch (e) {
    return send(res, e.status || 500, { error: e.message, detail: e.notion })
  }
}

const MAP = {
  gewicht: (r) => ({
    id: r.id,
    date: P.date(r.properties['Datum']),
    weight: P.num(r.properties['Gewicht (kg)']),
    note: P.text(r.properties['Notizen']),
  }),
  kalorien: (r) => ({
    id: r.id,
    date: P.date(r.properties['Datum']),
    consumed: P.num(r.properties['Kalorien konsumiert']),
    burned: P.num(r.properties['Kalorien verbrannt']),
    protein: P.num(r.properties['Protein (g)']),
    goal: P.num(r.properties['Ziel']),
    note: P.text(r.properties['Notizen']),
  }),
  kraft: (r) => ({
    id: r.id,
    date: P.date(r.properties['Datum']),
    exercise: P.title(r.properties['Übung']),
    set: P.num(r.properties['Satz']),
    reps: P.num(r.properties['Wiederholungen']),
    weight: P.num(r.properties['Gewicht (kg)']),
    muscles: P.multi(r.properties['Muskelgruppe']),
    rpe: P.num(r.properties['RPE']),
    source: P.select(r.properties['Quelle']),
  }),
  cardio: (r) => ({
    id: r.id,
    date: P.date(r.properties['Datum']),
    unit: P.title(r.properties['Einheit']),
    sport: P.select(r.properties['Sportart']),
    duration: P.num(r.properties['Dauer (min)']),
    distance: P.num(r.properties['Distanz (km)']),
    calories: P.num(r.properties['Kalorien']),
    avgHr: P.num(r.properties['Ø Puls']),
    maxHr: P.num(r.properties['Max Puls']),
  }),
  coros: (r) => ({
    id: r.id,
    date: P.date(r.properties['Datum']),
    steps: P.num(r.properties['Schritte']),
    sleepScore: P.num(r.properties['Sleep Score']),
    restingHr: P.num(r.properties['Ruhepuls']),
    recovery: P.num(r.properties['Recovery (%)']),
    hrv: P.num(r.properties['HRV']),
    sleepHours: P.num(r.properties['Schlaf (Std)']),
    stress: P.num(r.properties['Stress Level']),
  }),
}
