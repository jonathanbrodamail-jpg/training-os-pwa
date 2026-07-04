import { DBS, notion, send } from '../../server/notion.js'

const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

function dayLabel(iso) {
  const d = new Date(iso + 'T12:00:00')
  return `${WD[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`
}

// POST /api/notion/create
// body: { db: 'gewicht', date: '2026-07-04', weight: 80.4, note?: '' }
//       { db: 'kalorien', date, consumed, goal?, protein?, note? }
export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return send(res, 405, { error: 'method not allowed' })
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const { db, date } = body
    if (!DBS[db] || !date) return send(res, 400, { error: 'db and date required' })

    let properties
    if (db === 'gewicht') {
      if (typeof body.weight !== 'number') return send(res, 400, { error: 'weight required' })
      properties = {
        Tag: { title: [{ text: { content: dayLabel(date) } }] },
        Datum: { date: { start: date } },
        'Gewicht (kg)': { number: body.weight },
        ...(body.note ? { Notizen: { rich_text: [{ text: { content: body.note } }] } } : {}),
      }
    } else if (db === 'kalorien') {
      if (typeof body.consumed !== 'number') return send(res, 400, { error: 'consumed required' })
      properties = {
        Tag: { title: [{ text: { content: dayLabel(date) } }] },
        Datum: { date: { start: date } },
        'Kalorien konsumiert': { number: body.consumed },
        ...(typeof body.goal === 'number' ? { Ziel: { number: body.goal } } : {}),
        ...(typeof body.protein === 'number' ? { 'Protein (g)': { number: body.protein } } : {}),
        ...(body.note ? { Notizen: { rich_text: [{ text: { content: body.note } }] } } : {}),
      }
    } else {
      return send(res, 400, { error: 'only gewicht and kalorien support create' })
    }

    const page = await notion('pages', { method: 'POST', body: { parent: { database_id: DBS[db] }, properties } })
    return send(res, 200, { ok: true, id: page.id })
  } catch (e) {
    return send(res, e.status || 500, { error: e.message, detail: e.notion })
  }
}
