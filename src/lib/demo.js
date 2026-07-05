// Bundled demo data — mirrors the design's own dataset and the exact shapes the
// /api endpoints return. Used when the API is unreachable (e.g. `vite dev`,
// first run before tokens are set, or offline).
import { isoDate, startOfWeek } from './format.js'

const today = new Date()
today.setHours(12, 0, 0, 0)

function daysAgo(n) {
  const d = new Date(today)
  d.setDate(d.getDate() - n)
  return d
}

// ---- weight: 90 days ending today ----
export const demoWeight = Array.from({ length: 90 }, (_, i) => {
  const w = 81.0 - i * 0.028 + Math.sin(i / 4) * 0.32 + Math.cos(i / 2.3) * 0.12
  return { date: isoDate(daysAgo(89 - i)), weight: Math.round(w * 10) / 10 }
})

// ---- calories: 35 days ending today ----
export const demoCalories = Array.from({ length: 35 }, (_, i) => {
  const c = 2180 + Math.sin(i / 2.6) * 240 + (i % 6 === 0 ? 260 : 0) - (i % 7 === 5 ? 280 : 0)
  // Goal last set on an earlier day (2300); most recent days leave it empty —
  // the app should still show 2300 (inherited), not a hardcoded default.
  const goal = i >= 10 && i <= 29 ? 2300 : null
  return { date: isoDate(daysAgo(34 - i)), consumed: Math.round(c / 10) * 10, goal, protein: 150 + (i % 5) * 6 }
})

// ---- coros history: 14 days (index 0 = today) ----
const REC = [82, 76, 88, 71, 90, 68, 84, 79, 86, 73, 80, 77, 85, 72]
const SLP = [86, 79, 90, 74, 92, 70, 88, 81, 89, 76, 84, 80, 87, 75]
const RHR = [51, 53, 50, 54, 49, 55, 51, 52, 50, 53, 52, 51, 50, 54]
const HRV = [64, 58, 70, 52, 72, 49, 66, 61, 68, 55, 63, 60, 67, 53]
const STR = [28, 36, 22, 41, 20, 44, 26, 32, 24, 38, 30, 34, 25, 40]
const STP = [8432, 6910, 11204, 5880, 9760, 4520, 10130, 7640, 12010, 6320, 8900, 7100, 9980, 5400]
const SLH = [7.7, 6.97, 8.08, 6.5, 8.33, 6.2, 7.83, 7.33, 8.03, 6.73, 7.58, 7.17, 7.97, 6.67]

export const demoCoros = Array.from({ length: 14 }, (_, k) => ({
  date: isoDate(daysAgo(k)),
  recovery: REC[k],
  sleepScore: SLP[k],
  restingHr: RHR[k],
  hrv: HRV[k],
  stress: STR[k],
  steps: STP[k],
  sleepHours: SLH[k],
}))

export const demoCorosToday = {
  date: isoDate(today),
  steps: STP[0],
  sleepScore: SLP[0],
  recovery: REC[0],
  restingHr: RHR[0],
  hrv: HRV[0],
  activeKcal: 612,
  stress: STR[0],
  sleepHours: SLH[0],
  source: 'demo',
}

// ---- strength + cardio for the current week ----
const wk = startOfWeek(today) // Monday
const wd = (n) => {
  const d = new Date(wk)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

const SESSIONS = {
  push: [
    ['Bankdrücken', 'Brust', [[8, 80], [8, 80], [7, 82.5], [6, 82.5]]],
    ['Schrägbank KH', 'Brust', [[10, 30], [10, 30], [9, 32]]],
    ['Schulterdrücken', 'Schultern', [[10, 24], [10, 24], [8, 26]]],
    ['Seitheben', 'Schultern', [[15, 12], [14, 12], [12, 14]]],
    ['Trizeps Pushdown', 'Trizeps', [[12, 35], [12, 35], [10, 40]]],
    ['Dips', 'Trizeps', [[12, 0], [10, 0], [9, 5]]],
  ],
  pull: [
    ['Klimmzüge', 'Rücken', [[10, 0], [9, 0], [8, 0], [7, 5]]],
    ['Rudern vorgebeugt', 'Rücken', [[10, 70], [10, 70], [8, 75]]],
    ['Latzug', 'Rücken', [[12, 60], [11, 65], [10, 65]]],
    ['Face Pulls', 'Schultern', [[15, 25], [15, 25], [14, 27]]],
    ['Bizeps Curls', 'Bizeps', [[12, 16], [11, 16], [10, 18]]],
    ['Hammer Curls', 'Bizeps', [[12, 14], [12, 14], [10, 16]]],
  ],
  legs: [
    ['Kniebeugen', 'Beine', [[8, 100], [8, 100], [7, 105], [6, 110]]],
    ['Beinpresse', 'Beine', [[12, 180], [12, 190], [10, 200]]],
    ['Rumänisches KH', 'Beine', [[10, 90], [10, 90], [9, 95]]],
    ['Beinbeuger', 'Beine', [[12, 55], [12, 55], [11, 60]]],
    ['Wadenheben', 'Beine', [[15, 80], [15, 80], [14, 85]]],
  ],
}

function buildKraft(dateIso, plan) {
  const rows = []
  for (const [exercise, muscle, sets] of plan) {
    sets.forEach(([reps, weight], i) => {
      rows.push({ date: dateIso, exercise, set: i + 1, reps, weight, muscles: [muscle], source: 'Manuell' })
    })
  }
  return rows
}

export const demoKraft = [
  ...buildKraft(wd(0), SESSIONS.push), // Mo
  ...buildKraft(wd(3), SESSIONS.pull), // Do
  ...buildKraft(wd(5), SESSIONS.legs), // Sa
]

export const demoCardio = [
  { date: wd(1), unit: 'Lauftraining', sport: 'Laufen', duration: 52, distance: 8.4, calories: 640, avgHr: 150, maxHr: 178 },
  { date: wd(6), unit: 'Mobility & Core', sport: 'Sonstiges', duration: 35, distance: null, calories: 180, avgHr: 95, maxHr: 120 },
]
