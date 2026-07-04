// Pill segmented control. `small` matches the design's secondary (mode) toggle.
export default function Segmented({ options, value, onChange, small = false }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => {
        const active = o.k === value
        const style = small
          ? {
              background: active ? 'rgba(201,242,58,.14)' : 'transparent',
              color: active ? '#c9f23a' : 'rgba(243,245,238,.5)',
              border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 10,
              fontSize: 11.5,
              padding: '8px 0',
            }
          : {
              background: active ? '#c9f23a' : 'rgba(255,255,255,.05)',
              color: active ? '#0a0b08' : 'rgba(243,245,238,.5)',
              borderRadius: 12,
              fontSize: 12,
              fontWeight: 600,
              padding: '9px 0',
            }
        return (
          <button key={o.k} onClick={() => onChange(o.k)} className="flex-1 text-center" style={style}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
