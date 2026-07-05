// Live COROS bridge (server-side only). Uses COROS's unofficial Training-Hub web
// API: log in with the account email + password (password MD5-hashed, plaintext
// never sent) to get a ~24h token, then read /dashboard/query.
//
// Credentials come from env vars set in Vercel — they never reach the browser:
//   COROS_EMAIL, COROS_PASSWORD, COROS_REGION (eu|us|cn, default eu)
//
// Reliable live fields from /dashboard/query: recovery %, resting HR, HRV.
// (Steps/sleep/stress live behind a separate encrypted mobile endpoint and are
// filled from Notion in api/coros/today.js instead.)
import crypto from 'node:crypto'

const BASE = { eu: 'https://teameuapi.coros.com', us: 'https://teamapi.coros.com', cn: 'https://teamcnapi.coros.com' }

const md5 = (s) => crypto.createHash('md5').update(s).digest('hex')

function base() {
  const r = (process.env.COROS_REGION || 'eu').toLowerCase()
  return BASE[r] || BASE.eu
}

async function corosFetch(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(base() + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { accessToken: token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => ({}))
  // COROS envelope: { result: '0000', message, data }
  if (json.result && json.result !== '0000') {
    throw new Error(`COROS ${path} → ${json.result} ${json.message || ''}`.trim())
  }
  if (!res.ok) throw new Error(`COROS ${path} → HTTP ${res.status}`)
  return json.data || {}
}

async function login() {
  const email = process.env.COROS_EMAIL
  const password = process.env.COROS_PASSWORD
  if (!email || !password) return null
  const data = await corosFetch('/account/login', {
    method: 'POST',
    body: { account: email, accountType: 2, pwd: md5(password) },
  })
  return data.accessToken || null
}

// Returns { recovery, restingHr, hrv, fullRecoveryHours } or null if unavailable.
export async function fetchCorosLive() {
  try {
    const token = await login()
    if (!token) return null
    const dash = await corosFetch('/dashboard/query', { token })
    const s = dash.summaryInfo || {}
    const num = (v) => (typeof v === 'number' ? v : v == null || v === '' ? null : Number(v))
    return {
      recovery: num(s.recoveryPct),
      restingHr: num(s.rhr),
      hrv: num(s.sleepHrvData?.lastSleepHrvBase),
      fullRecoveryHours: num(s.fullRecoveryHours),
    }
  } catch (e) {
    console.error('COROS live fetch failed:', e.message)
    return null
  }
}
