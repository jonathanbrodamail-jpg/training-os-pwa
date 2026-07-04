export const MONTHS = ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
export const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
export const DAYS_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

export const pad = (n) => String(n).padStart(2, '0')

// Local YYYY-MM-DD (no UTC shift)
export function isoDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseISO(s) {
  return new Date(s + 'T12:00:00')
}

export function fmtDay(d) {
  return `${d.getDate()}. ${MONTHS[d.getMonth()]}`
}

export function fmtFull(d) {
  return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

// German number: comma decimal
export function de(n, digits = 1) {
  if (n == null || Number.isNaN(n)) return '–'
  return Number(n).toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function deInt(n) {
  if (n == null || Number.isNaN(n)) return '–'
  return Math.round(n).toLocaleString('de-DE')
}

export function avg(a) {
  if (!a.length) return null
  return a.reduce((x, y) => x + y, 0) / a.length
}

// Monday-based start of the week containing d
export function startOfWeek(d) {
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7 // Mon=0
  x.setDate(x.getDate() - day)
  x.setHours(12, 0, 0, 0)
  return x
}

// ISO week number
export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t - yearStart) / 86400000 + 1) / 7)
}
