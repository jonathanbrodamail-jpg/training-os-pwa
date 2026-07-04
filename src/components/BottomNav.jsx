import Icon from './Icon.jsx'

const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'training', label: 'Training', icon: 'exercise' },
  { key: 'coros', label: 'COROS', icon: 'monitor_heart' },
  { key: 'gewicht', label: 'Gewicht', icon: 'monitor_weight' },
  { key: 'kalorien', label: 'Kalorien', icon: 'local_fire_department' },
]

export default function BottomNav({ tab, setTab }) {
  return (
    <div
      className="absolute left-4 right-4 z-30 flex items-center px-2"
      style={{
        bottom: 'calc(16px + env(safe-area-inset-bottom))',
        height: 66,
        background: 'rgba(20,22,16,.82)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,.08)',
        borderRadius: 26,
        boxShadow: '0 12px 40px -8px rgba(0,0,0,.7)',
      }}
    >
      {TABS.map((t) => {
        const active = tab === t.key
        return (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="flex flex-1 flex-col items-center gap-[3px] py-2"
          >
            <div
              className="flex items-center justify-center"
              style={{
                width: 40,
                height: 30,
                borderRadius: 12,
                background: active ? 'rgba(201,242,58,.14)' : 'transparent',
              }}
            >
              <Icon name={t.icon} fill size={22} color={active ? '#c9f23a' : 'rgba(243,245,238,.5)'} />
            </div>
            <span style={{ fontSize: 9.5, fontWeight: 500, color: active ? '#c9f23a' : 'rgba(243,245,238,.5)' }}>
              {t.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
