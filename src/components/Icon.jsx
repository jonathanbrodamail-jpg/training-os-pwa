// Material Symbols Rounded icon (matches the design's <span class="msr">).
export default function Icon({ name, fill = false, size = 20, color, className = '', style }) {
  return (
    <span
      className={`msr${fill ? ' fill' : ''} ${className}`}
      style={{ fontSize: size, color, ...style }}
    >
      {name}
    </span>
  )
}
