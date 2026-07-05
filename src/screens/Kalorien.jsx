import { useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, Cell, ReferenceLine, YAxis, CartesianGrid } from 'recharts'
import Icon from '../components/Icon.jsx'
import { deInt, fmtDay, parseISO, avg } from '../lib/format.js'
import { currentGoal } from '../lib/derive.js'
import Segmented from '../components/Segmented.jsx'

const PERIODS = [{ k: 'week', label: 'Woche', n: 7 }, { k: 'month', label: 'Monat', n: 30 }]

function weekAvgChunks(rows) {
  const out = []
  for (let i = 0; i < rows.length; i += 7) {
    const c = rows.slice(i, i + 7)
    out.push({ date: c[c.length - 1].date, consumed: Math.round(avg(c.map((r) => r.consumed))) })
  }
  return out
}

export default function Kalorien({ data, nav }) {
  const [period, setPeriod] = useState('week')
  const [mode, setMode] = useState('day')

  const n = PERIODS.find((p) => p.k === period).n
  const src = data.calories.slice(-n)
  const rows = mode === 'weekavg' ? weekAvgChunks(src) : src
  const goal = currentGoal(data.calories)
  const vals = rows.map((r) => r.consumed)
  const chart = rows.map((r) => ({ v: r.consumed }))
  const vMin = Math.min(...vals), vMax = Math.max(...vals)
  const yMax = Math.max(goal, ...vals) * 1.08
  // Y-axis ticks oriented to the lowest/highest kcal in range (plus the goal)
  const yTicks = [...new Set([0, Math.round(vMin / 10) * 10, Math.round(goal), Math.round(vMax / 10) * 10])].sort((a, b) => a - b)

  return (
    <div>
      <div className="mb-4 font-serif text-fg" style={{ fontSize: 30 }}>Kalorien</div>

      {/* hero */}
      <div className="card-accent mb-3.5 flex items-end justify-between rounded-3xl p-[22px]">
        <div>
          <div className="text-[12px] muted">Ø Zeitraum</div>
          <div className="mt-1.5 font-serif text-fg" style={{ fontSize: 48, lineHeight: 0.9 }}>
            {deInt(avg(vals))}<span className="text-[18px] muted"> kcal</span>
          </div>
        </div>
        <div className="mb-1 text-right">
          <div className="text-[11px] muted2">Ziel</div>
          <div className="text-[18px] font-semibold" style={{ color: '#c9f23a' }}>{deInt(goal)}</div>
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
            <BarChart data={chart} margin={{ top: 6, right: 2, bottom: 0, left: 0 }} barCategoryGap={mode === 'weekavg' ? '30%' : '18%'}>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,.05)" />
              <YAxis
                domain={[0, yMax]}
                ticks={yTicks}
                tickFormatter={(v) => deInt(v)}
                width={40}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(243,245,238,.4)', fontSize: 10 }}
              />
              <ReferenceLine y={goal} stroke="rgba(201,242,58,.4)" strokeWidth={1.5} strokeDasharray="4 4" />
              <Bar dataKey="v" radius={[3, 3, 0, 0]} isAnimationActive>
                {chart.map((d, i) => (
                  <Cell key={i} fill={d.v > goal ? '#ff9150' : '#c9f23a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex justify-between text-[11px] muted2" style={{ paddingLeft: 40 }}>
          <span>{fmtDay(parseISO(rows[0].date))}</span>
          <span>Heute</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11.5px] muted">
        <span style={{ width: 16, borderTop: '1.5px dashed #c9f23a', display: 'inline-block' }} />
        Tagesziel {deInt(goal)} kcal
      </div>

      {/* add */}
      <button
        onClick={() => nav.openAdd('kalorien')}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-[16px] py-3.5 text-[14px] font-semibold"
        style={{ background: '#c9f23a', color: '#0a0b08' }}
      >
        <Icon name="add" size={20} color="#0a0b08" />Kalorien eintragen
      </button>
    </div>
  )
}
