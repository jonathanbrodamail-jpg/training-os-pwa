// Server-side Notion helper. Runs only in Vercel Serverless Functions,
// so the NOTION_TOKEN never reaches the browser and CORS is not an issue.

export const NOTION_VERSION = '2022-06-28'

// Database IDs of the "Training OS" workspace (stable).
export const DBS = {
  gewicht: 'b49aa042-0cc1-45e2-b785-eb121e9beebc',
  kalorien: '1b2dbff6-8dc5-417d-ac84-e8dff470420a',
  kraft: 'ea30a27c-8338-4e6d-987b-fc3a6f6d3ff9',
  cardio: '16c48068-74c4-413b-bc01-c4d7de4abf06',
  coros: 'b80b3b22-f83a-403d-87ed-b07ecf0283b1',
}

function token() {
  const t = process.env.NOTION_TOKEN
  if (!t) throw Object.assign(new Error('NOTION_TOKEN not configured'), { status: 500 })
  return t
}

export async function notion(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(json.message || 'Notion request failed'), { status: res.status, notion: json })
  }
  return json
}

export async function queryAll(dbId, { sorts, filter, pageSize = 100, max = 400 } = {}) {
  let results = []
  let cursor
  do {
    const page = await notion(`databases/${dbId}/query`, {
      method: 'POST',
      body: { page_size: pageSize, start_cursor: cursor, sorts, filter },
    })
    results = results.concat(page.results)
    cursor = page.has_more ? page.next_cursor : undefined
  } while (cursor && results.length < max)
  return results
}

// ---- property readers ----
export const P = {
  title: (p) => p?.title?.[0]?.plain_text ?? '',
  text: (p) => p?.rich_text?.map((r) => r.plain_text).join('') ?? '',
  num: (p) => (typeof p?.number === 'number' ? p.number : null),
  date: (p) => p?.date?.start ?? null,
  select: (p) => p?.select?.name ?? null,
  multi: (p) => (p?.multi_select ?? []).map((o) => o.name),
}

export function send(res, status, data) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.status(status).send(JSON.stringify(data))
}
