import Icon from '../components/Icon.jsx'
import Ring from '../components/Ring.jsx'
import { DAYS, fmtFull, isoDate, de, deInt, parseISO } from '../lib/format.js'
import { sessionsForDate, latest, pickForDate, currentGoal } from '../lib/derive.js'

function greeting(h) {
  if (h < 11) return 'Guten Morgen'
  if (h < 17) return 'Guten Tag'
  return 'Guten Abend'
}

export default function Home({ data, nav }) {
  const now = new Date()
  const todayIso = isoDate(now)

  const kcalRow = pickForDate(data.calories, todayIso) || latest(data.calories)
  const kcalNow = kcalRow?.consumed ?? 0
  const kcalGoal = currentGoal(data.calories)
  const kcalLeft = Math.max(0, kcalGoal - kcalNow)

  const wLast = latest(data.weight)
  const weight = wLast?.weight
  // delta vs ~7 days earlier
  let weightDelta = null
  if (wLast) {
    const target = new Date(parseISO(wLast.date))
    target.setDate(target.getDate() - 7)
    const prev = [...data.weight].reverse().find((r) => parseISO(r.date) <= target)
    if (prev) weightDelta = wLast.weight - prev.weight
  }

  const ct = data.corosToday
  const todaySessions = sessionsForDate(data.kraft, data.cardio, todayIso)
  const todaySession = todaySessions[0]

  return (
    <div>
      {/* header */}
      <div className="mb-[22px] flex items-start justify-between">
        <div>
          <div className="font-serif leading-[1.05] text-fg" style={{ fontSize: 32 }}>
            {greeting(now.getHours())},<br />Jonathan
          </div>
          <div className="mt-1.5 text-[12.5px] muted">{`${DAYS[now.getDay()]}, ${fmtFull(now)}`}</div>
        </div>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-full"
          style={{ background: 'linear-gradient(140deg,#3a3d33,#16180f)', border: '1px solid rgba(201,242,58,.35)' }}
        >
          <Icon name="person" fill size={24} color="#c9f23a" />
        </div>
      </div>

      {/* calorie ring card */}
      <div className="card mb-3.5 overflow-hidden rounded-[26px] p-[22px]">
        <div className="flex items-center gap-5">
          <Ring size={150} radius={62} stroke={13} value={kcalGoal ? kcalNow / kcalGoal : 0}>
            <div className="font-serif leading-none text-fg" style={{ fontSize: 38 }}>{deInt(kcalNow)}</div>
            <div className="text-[11px] muted2">/ {deInt(kcalGoal)} kcal</div>
          </Ring>
          <div className="flex flex-1 flex-col gap-3.5">
            <div className="flex items-center gap-1.5 text-[12px] muted">
              <Icon name="local_fire_department" fill size={16} color="#c9f23a" />Kalorien heute
            </div>
            <div>
              <div className="font-serif leading-none text-fg" style={{ fontSize: 28 }}>{deInt(kcalLeft)}</div>
              <div className="text-[11px] muted2">kcal übrig</div>
            </div>
            <div>
              <div className="text-[20px] font-semibold text-fg">{ct?.steps != null ? deInt(ct.steps) : '–'}</div>
              <div className="flex items-center gap-1 text-[11px] muted2">
                <Icon name="footprint" size={14} color="rgba(243,245,238,.45)" />Schritte
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* weight + training */}
      <div className="mb-3.5 grid grid-cols-2 gap-3">
        <button onClick={() => nav.goTab('gewicht')} className="card rounded-[22px] p-4 text-left">
          <div className="flex items-center gap-1.5 text-[11.5px] muted">
            <Icon name="monitor_weight" size={15} color="rgba(243,245,238,.5)" />Gewicht
          </div>
          <div className="mt-2.5 font-serif leading-none text-fg" style={{ fontSize: 30 }}>
            {weight != null ? de(weight) : '–'}<span className="text-[15px] muted"> kg</span>
          </div>
          <div className="mt-1 text-[11px]" style={{ color: '#c9f23a' }}>
            {weightDelta == null ? '—' : `${weightDelta > 0 ? '+' : '−'}${de(Math.abs(weightDelta))} kg`} diese Woche
          </div>
        </button>

        <button onClick={() => nav.goTab('training')} className="card-accent relative overflow-hidden rounded-[22px] p-4 text-left">
          <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: 'rgba(243,245,238,.55)' }}>
            <Icon name="exercise" fill size={15} color="#c9f23a" />Heute
          </div>
          {todaySession ? (
            <>
              <div className="mt-3 text-[19px] font-semibold leading-[1.15] text-fg">{todaySession.name}</div>
              <div className="mt-1 text-[11px] muted">{todaySession.sub}</div>
            </>
          ) : (
            <>
              <div className="mt-3 text-[15px] font-semibold leading-[1.15] text-fg">Noch kein Training</div>
              <div className="mt-1 text-[11px] muted">heute</div>
            </>
          )}
          <Icon name="arrow_outward" size={20} color="#c9f23a" className="absolute" style={{ right: 12, bottom: 12 }} />
        </button>
      </div>

      {/* coros compact */}
      <button onClick={() => nav.goTab('coros')} className="card w-full rounded-[22px] p-[18px] text-left">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[12px]" style={{ color: 'rgba(243,245,238,.55)' }}>
            <Icon name="watch" fill size={16} color="#c9f23a" />COROS · heute
          </div>
          <Icon name="chevron_right" size={18} color="rgba(243,245,238,.4)" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={ct?.sleepScore} label="Sleep Score" color="#c9f23a" />
          <Stat value={ct?.recovery} suffix="%" label="Recovery" bordered />
          <Stat value={ct?.restingHr} label="Ruhepuls" />
        </div>
      </button>
    </div>
  )
}

function Stat({ value, suffix, label, color = '#f3f5ee', bordered }) {
  return (
    <div className="text-center" style={bordered ? { borderLeft: '1px solid rgba(255,255,255,.07)', borderRight: '1px solid rgba(255,255,255,.07)' } : undefined}>
      <div className="font-serif leading-none" style={{ fontSize: 30, color }}>
        {value != null ? value : '–'}
        {suffix && <span className="text-[14px] muted">{suffix}</span>}
      </div>
      <div className="mt-1 text-[10.5px] muted2">{label}</div>
    </div>
  )
}
