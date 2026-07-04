import Icon from '../components/Icon.jsx'
import { DAYS_SHORT, isoWeek, parseISO } from '../lib/format.js'
import { weekModel, weeklyVolume } from '../lib/derive.js'

export default function Training({ data, nav }) {
  const now = new Date()
  const week = weekModel(data.kraft, data.cardio, now)
  const sessions = week.flatMap((d) => d.sessions.map((s) => ({ ...s, dayShort: d.dayShort })))
  const volume = weeklyVolume(data.kraft, now)
  const volMax = Math.max(1, ...volume.map((v) => v.sets))

  return (
    <div>
      <div className="mb-0.5 font-serif text-fg" style={{ fontSize: 30 }}>Training</div>
      <div className="mb-5 text-[12.5px] muted">Diese Woche · KW {isoWeek(now)}</div>

      {/* week calendar */}
      <div className="mb-[22px] grid grid-cols-7 gap-1.5">
        {week.map((d) => (
          <div key={d.iso} className="flex flex-col items-center gap-1.5">
            <div className="text-[10.5px] uppercase muted2">{d.dayShort}</div>
            <div
              className="flex aspect-square w-full items-center justify-center text-[13px] font-semibold"
              style={{
                borderRadius: 12,
                background: d.isToday ? '#c9f23a' : 'transparent',
                color: d.isToday ? '#0a0b08' : '#f3f5ee',
                border: d.isToday ? 'none' : '1px solid rgba(255,255,255,.09)',
              }}
            >
              {d.dateNum}
            </div>
            {d.sessions.map((s, i) => (
              <button
                key={i}
                onClick={() => nav.openSession(s)}
                className="flex w-full flex-col items-center gap-0.5 py-1"
                style={{ borderRadius: 9, background: s.tint }}
              >
                <Icon name={s.icon} fill size={14} color={s.fg} />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* session list */}
      <div className="mb-2.5 text-[12px] uppercase tracking-[.6px] muted">Einheiten</div>
      <div className="mb-[26px] flex flex-col gap-2.5">
        {sessions.length === 0 && (
          <div className="card rounded-[18px] p-4 text-[13px] muted">Diese Woche noch keine Einheiten.</div>
        )}
        {sessions.map((s, i) => (
          <button key={i} onClick={() => nav.openSession(s)} className="card flex items-center gap-3.5 rounded-[18px] px-4 py-3.5 text-left">
            <div className="flex h-[42px] w-[42px] flex-none items-center justify-center" style={{ borderRadius: 12, background: s.tint }}>
              <Icon name={s.icon} fill size={22} color={s.fg} />
            </div>
            <div className="flex-1">
              <div className="text-[15px] font-semibold text-fg">{s.name}</div>
              <div className="text-[11.5px] muted">{s.sub}</div>
            </div>
            <div className="text-right">
              <div className="text-[12px] muted">{s.dayShort}</div>
              <Icon name="chevron_right" size={18} color="rgba(243,245,238,.35)" />
            </div>
          </button>
        ))}
      </div>

      {/* volume bars */}
      <div className="mb-3.5 text-[12px] uppercase tracking-[.6px] muted">Wochenvolumen · Sätze</div>
      <div className="card flex flex-col gap-3.5 rounded-[22px] p-[18px]">
        {volume.length === 0 && <div className="text-[13px] muted">Keine Sätze diese Woche.</div>}
        {volume.map((v) => (
          <div key={v.group}>
            <div className="mb-1.5 flex justify-between">
              <span className="text-[12.5px] text-fg">{v.group}</span>
              <span className="text-[12px] muted">{v.sets}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-[5px]" style={{ background: 'rgba(255,255,255,.06)' }}>
              <div
                className="h-full rounded-[5px]"
                style={{ width: `${Math.round((v.sets / volMax) * 100)}%`, background: 'linear-gradient(90deg,#8fbf1a,#c9f23a)' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
