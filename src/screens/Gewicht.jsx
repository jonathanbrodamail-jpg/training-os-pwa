import { useState } from 'react'
import { ResponsiveContainer, AreaChart, Area, YAxis, CartesianGrid } from 'recharts'
import Icon from '../components/Icon.jsx'
import { de, fmtDay, parseISO, avg } from '../lib/format.js'
import Segmented from '../components/Segmented.jsx'

const PERIODS = [{ k: 'week', label: 'Woche', n: 7 }, { k: '30d', label: '30 Tage', n: 30 }, { k: '3mo', label: '3 Monate', n: 90 }]

function weekAvgChunks(rows) {
  const out = []
  for (let i = 0; i < rows.length; i += 7) {
    const c = rows.slice(i, i + 7)
    out.push({ date: c[c.length - 1].date, weight: Math.round(avg(c.map((r) => r.weight)) * 10) / 10 })
  }
  return out
}

export default function Gewicht({ data, nav }) {
  const [period, setPeriod] = useState('30d')
  const [mode, setMode] = useState('day')

  const n = PERIODS.find((p) => p.k === period).n
  const src = data.weight.slice(-n)
  const rows = mode === 'weekavg' ? weekAvgChunks(src) : src
  const vals = rows.map((r) => r.weight)
  const chart = rows.map((r) => ({ v: r.weight }))
  const min = Math.min(...vals), max = Math.max(...vals)
  const pad = (max - min) * 0.25 || 1
  // Y-axis ticks oriented to the actual lowest/highest weight in range
  const yTicks = [...new Set([min, (min + max) / 2, max].map((v) => Math.round(v * 10) / 10))]

  const todayW = data.weight[data.weight.length - 1]?.weight
  const weekAvg = Math.round(avg(data.weight.slice(-7).map((r) => r.weight)) * 10) / 10

  return (
    <div>
      <div className="mb-4 font-serif text-fg" style={{ fontSize: 30 }}>Gewicht</div>

      {/* hero */}
      <div className="card-accent mb-3.5 rounded-3xl p-[22px]">
        <div className="text-[12px] muted">Heute</div>
        <div className="mt-1.5 flex items-end gap-3">
          <div className="font-serif text-fg" style={{ fontSize: 56, lineHeight: 0.9 }}>
            {todayW != null ? de(todayW) : '–'}<span className="text-[22px] muted"> kg</span>
          </div>
          <div className="mb-2 rounded-[20px] px-2.5 py-[5px] text-[11.5px]" style={{ background: 'rgba(201,242,58,.14)', border: '1px solid rgba(201,242,58,.3)', color: '#c9f23a' }}>
            Ø Woche {de(weekAvg)} kg
          </div>
        </div>
      </div>

      {/* controls */}
      <Segmented options={PERIODS.map((p) => ({ k: p.k, label: p.label }))} value={period} onChange={setPeriod} />
      <div className="mb-4" />
      <Segmented small options={[{ k: 'day', label: 'Tageswerte' }, { k: 'weekavg', label: 'Ø Woche' }]} value={mode} onChange={setMode} />

      {/* chart */}
      <div className="card mt-4 rounded-[22px] px-4 pb-3 pt-[18px]">
        <div style={{ height: 168 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="rgba(201,242,58,.28)" />
                  <stop offset="1" stopColor="rgba(201,242,58,0)" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,.05)" />
              <YAxis
                domain={[min - pad, max + pad]}
                ticks={yTicks}
                tickFormatter={(v) => de(v)}
                width={34}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(243,245,238,.4)', fontSize: 10 }}
              />
              <Area
                type="monotone" dataKey="v" stroke="#c9f23a" strokeWidth={2.5}
                fill="url(#wg)" fillOpacity={1}
                dot={false}
                activeDot={{ r: 4.5, fill: '#c9f23a', stroke: 'none' }}
                isAnimationActive
                style={{ filter: 'drop-shadow(0 0 4px rgba(201,242,58,.4))' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex justify-between text-[11px] muted2" style={{ paddingLeft: 34 }}>
          <span>{fmtDay(parseISO(rows[0].date))}</span>
          <span>Heute</span>
        </div>
      </div>

      {/* stats */}
      <div className="mt-3.5 flex justify-between">
        <Stat label="Höchst" value={`${de(max)} kg`} />
        <Stat label="Ø Zeitraum" value={`${de(Math.round(avg(vals) * 10) / 10)} kg`} center accent />
        <Stat label="Tiefst" value={`${de(min)} kg`} right />
      </div>

      {/* add */}
      <button
        onClick={() => nav.openAdd('gewicht')}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-[16px] py-3.5 text-[14px] font-semibold"
        style={{ background: '#c9f23a', color: '#0a0b08' }}
      >
        <Icon name="add" size={20} color="#0a0b08" />Gewicht eintragen
      </button>
    </div>
  )
}

function Stat({ label, value, center, right, accent }) {
  return (
    <div className={center ? 'text-center' : right ? 'text-right' : ''}>
      <div className="text-[11px] muted2">{label}</div>
      <div className="text-[16px] font-semibold" style={{ color: accent ? '#c9f23a' : '#f3f5ee' }}>{value}</div>
    </div>
  )
}
