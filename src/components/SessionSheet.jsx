import { motion } from 'framer-motion'
import Icon from './Icon.jsx'
import { de } from '../lib/format.js'

function weightLabel(w) {
  if (w == null) return '–'
  if (w === 0) return 'KG' // Körpergewicht
  return `${w.toLocaleString('de-DE')} kg`
}

export default function SessionSheet({ session, onClose }) {
  return (
    <>
      <motion.div
        className="absolute inset-0 z-40"
        style={{ background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 z-[41] flex flex-col"
        style={{ maxHeight: '82%', background: 'linear-gradient(#191b13,#0e0f0a)', borderRadius: '30px 30px 0 0', borderTop: '1px solid rgba(201,242,58,.2)' }}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'tween', duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="flex flex-none justify-center pb-1 pt-3">
          <div style={{ width: 38, height: 4, borderRadius: 3, background: 'rgba(255,255,255,.2)' }} />
        </div>

        <div className="flex flex-none items-center gap-3.5 px-[22px] pb-4 pt-2">
          <div className="flex h-[46px] w-[46px] flex-none items-center justify-center" style={{ borderRadius: 13, background: session.tint }}>
            <Icon name={session.icon} fill size={24} color={session.fg} />
          </div>
          <div className="flex-1">
            <div className="text-[19px] font-semibold text-fg">{session.name}</div>
            <div className="text-[12px] muted">{session.meta}</div>
          </div>
          <button onClick={onClose} className="flex h-[34px] w-[34px] items-center justify-center rounded-full" style={{ background: 'rgba(255,255,255,.07)' }}>
            <Icon name="close" size={20} color="#f3f5ee" />
          </button>
        </div>

        <div className="scr flex flex-col gap-3 overflow-y-auto px-5 pb-8"
          style={{ paddingBottom: 'calc(30px + env(safe-area-inset-bottom))' }}>
          {session.type === 'strength'
            ? session.exercises.map((ex, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 18, padding: '14px 16px' }}>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[14.5px] font-semibold text-fg">{ex.name}</span>
                    <span className="text-[11px] muted2">{ex.muscles.join(' · ')}</span>
                  </div>
                  <div className="flex flex-col gap-[7px]">
                    {ex.sets.map((st, j) => (
                      <div key={j} className="flex items-center gap-3">
                        <div className="flex h-6 w-6 flex-none items-center justify-center text-[11px] font-semibold" style={{ borderRadius: 8, background: 'rgba(201,242,58,.12)', color: '#c9f23a' }}>{st.n}</div>
                        <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,.05)' }} />
                        <div className="text-[13px] text-fg"><span className="font-semibold">{st.reps}</span><span className="muted2"> Wdh</span></div>
                        <div className="min-w-[56px] text-right text-[13px] font-semibold" style={{ color: '#c9f23a' }}>{weightLabel(st.weight)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            : <CardioDetail s={session.stats} fg={session.fg} />}
        </div>
      </motion.div>
    </>
  )
}

function CardioDetail({ s, fg }) {
  const items = [
    ['Sportart', s.sport],
    ['Dauer', s.duration != null ? `${s.duration} min` : '–'],
    ['Distanz', s.distance != null ? `${de(s.distance)} km` : '–'],
    ['Kalorien', s.calories != null ? `${s.calories} kcal` : '–'],
    ['Ø Puls', s.avgHr != null ? `${s.avgHr} bpm` : '–'],
    ['Max Puls', s.maxHr != null ? `${s.maxHr} bpm` : '–'],
  ]
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map(([label, value]) => (
        <div key={label} style={{ background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 18, padding: '14px 16px' }}>
          <div className="text-[11.5px] muted">{label}</div>
          <div className="mt-1.5 text-[18px] font-semibold" style={{ color: fg }}>{value}</div>
        </div>
      ))}
    </div>
  )
}
