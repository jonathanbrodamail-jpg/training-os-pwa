import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Ring from '../components/Ring.jsx'
import { DAYS, fmtFull, isoDate, deInt, pad } from '../lib/format.js'

function fmtHours(h) {
  if (h == null) return '–'
  const H = Math.floor(h)
  const M = Math.round((h - H) * 60)
  return `${H}h ${pad(M)}m`
}

function recoveryColor(v) {
  if (v == null) return '#c9f23a'
  if (v >= 66) return '#c9f23a'
  if (v >= 40) return '#ff9150'
  return '#ff5a5a'
}

export default function Coros({ data }) {
  const [idx, setIdx] = useState(0) // 0 = today, increasing = further back
  const now = new Date()
  const date = new Date(now)
  date.setDate(date.getDate() - idx)
  const iso = isoDate(date)

  // today → live Coros; past → Notion history row
  const d = idx === 0 ? data.corosToday : data.coros.find((r) => r.date === iso) || {}

  const dayName = idx === 0 ? 'Heute' : idx === 1 ? 'Gestern' : DAYS[date.getDay()]
  const atToday = idx === 0

  const grid = [
    { label: 'Schlafdauer', icon: 'bedtime', value: fmtHours(d.sleepHours) },
    { label: 'Stress Ø', icon: 'psychology', value: d.stress ?? '–' },
    { label: 'Schritte', icon: 'footprint', value: d.steps != null ? deInt(d.steps) : '–' },
    { label: 'Aktiv-Kalorien', icon: 'local_fire_department', value: d.activeKcal != null ? `${deInt(d.activeKcal)} kcal` : '–' },
  ]

  return (
    <div>
      <div className="mb-4 font-serif text-fg" style={{ fontSize: 30 }}>COROS</div>

      {/* date navigator */}
      <div className="card mb-[18px] flex items-center justify-between rounded-2xl p-2">
        <button onClick={() => setIdx((i) => Math.min(29, i + 1))} className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px]" style={{ background: 'rgba(255,255,255,.05)' }}>
          <Icon name="chevron_left" size={22} color="#f3f5ee" />
        </button>
        <div className="text-center">
          <div className="text-[15px] font-semibold text-fg">{dayName}</div>
          <div className="text-[11.5px] muted">{fmtFull(date)}</div>
        </div>
        <button
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={atToday}
          className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px]"
          style={{ background: atToday ? 'transparent' : 'rgba(255,255,255,.05)' }}
        >
          <Icon name="chevron_right" size={22} color={atToday ? 'rgba(243,245,238,.25)' : '#f3f5ee'} />
        </button>
      </div>

      {/* hero */}
      <div className="card-accent mb-3.5 flex items-center gap-5 rounded-3xl p-5" style={{ border: '1px solid rgba(201,242,58,.2)' }}>
        <Ring size={110} radius={46} stroke={10} value={(d.recovery ?? 0) / 100} color={recoveryColor(d.recovery)}>
          <div className="font-serif leading-none text-fg" style={{ fontSize: 34 }}>{d.recovery ?? '–'}</div>
          <div className="text-[10px] muted2">Recovery</div>
        </Ring>
        <div className="flex flex-1 flex-col gap-3">
          <HeroRow label="Sleep Score" value={d.sleepScore ?? '–'} color="#c9f23a" />
          <HeroRow label="Ruhepuls" value={d.restingHr ?? '–'} />
          <HeroRow label="HRV" value={d.hrv ?? '–'} unit=" ms" />
        </div>
      </div>

      {/* metric grid */}
      <div className="grid grid-cols-2 gap-3">
        {grid.map((m) => (
          <div key={m.label} className="card rounded-[18px] p-[15px]">
            <div className="flex items-center gap-1.5 text-[11.5px] muted">
              <Icon name={m.icon} size={15} color="#c9f23a" />{m.label}
            </div>
            <div className="mt-2.5 font-serif leading-none text-fg" style={{ fontSize: 26 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {!atToday && (
        <div className="mt-3 text-center text-[11px] muted2">Vortage aus Notion · heute live von COROS</div>
      )}
      {atToday && data.corosToday?.source && data.corosToday.source !== 'demo' && data.corosToday.source !== 'bridge' && (
        <div className="mt-3 text-center text-[11px] muted2">Live-COROS-Quelle noch nicht verbunden – zeigt neuesten Stand</div>
      )}
    </div>
  )
}

function HeroRow({ label, value, unit, color = '#f3f5ee' }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-[12.5px]" style={{ color: 'rgba(243,245,238,.55)' }}>{label}</span>
      <span className="font-serif" style={{ fontSize: 24, color }}>
        {value}{unit && <span className="text-[12px] muted">{unit}</span>}
      </span>
    </div>
  )
}
