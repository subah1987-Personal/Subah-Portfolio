// Illustrations that stand in for the product photography in the Figma file.

interface Props {
  tint?: string
  bg?: string
  className?: string
}

/** An amber bottle on a soft gradient, like the product shots in Figma. */
export function ProductArt({ tint = '#c98b4f', bg = '#f3d9c4', className }: Props) {
  const id = (tint + bg).replace(/#/g, '')
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={tint} stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={tint} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={tint} stopOpacity="0.7" />
          <stop offset="1" stopColor={tint} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#bg-${id})`} />
      <g transform="rotate(-18 50 52)">
        <rect x="41" y="18" width="18" height="10" rx="2" fill="#8a8a8a" />
        <rect x="44" y="27" width="12" height="6" fill="#bdbdbd" />
        <rect x="36" y="33" width="28" height="48" rx="5" fill={`url(#glass-${id})`} />
        <rect x="39" y="47" width="22" height="18" rx="1.5" fill="#fff" opacity="0.55" />
        <rect x="40" y="36" width="3" height="40" rx="1.5" fill="#fff" opacity="0.35" />
      </g>
    </svg>
  )
}

/** A soft portrait-like gradient for hero imagery. */
export function PortraitArt({ tint = '#d9b9a0', className }: { tint?: string; className?: string }) {
  const id = tint.replace(/#/g, '')
  return (
    <svg className={className} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`p-${id}`} cx="0.6" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor={tint} />
        </radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#p-${id})`} />
      <circle cx="62" cy="48" r="20" fill={tint} opacity="0.75" />
      <path d="M22 120c4-30 20-44 40-44s36 14 40 44z" fill={tint} opacity="0.85" />
      <path d="M96 20c10 12 12 30 6 50" stroke="#8aa58a" strokeWidth="5" fill="none" opacity="0.5" />
    </svg>
  )
}
