const WALL = 'var(--art-wall)'
const SHADE = 'var(--art-wall-shade)'
const LEAF = 'var(--art-leaf)'
const TEAL = 'var(--accent)'

const WINDOWS =
  'M44 62h10M66 62h10M44 82h10M66 82h10M44 102h10M66 102h10M244 50h10M266 50h10M244 70h10M266 70h10M244 90h10M266 90h10'
const BARS =
  'M128 112v40M138 112v40M148 112v40M172 112v40M182 112v40M192 112v40'

/** Decorative society gate; all colors come from theme tokens. */
export function LoginGateGraphic() {
  return (
    <svg
      viewBox="0 0 320 170"
      className="h-auto w-full"
      aria-hidden
      focusable="false"
    >
      <circle cx="160" cy="84" r="70" fill="var(--tint-teal-bg)" />
      <circle
        cx="206"
        cy="40"
        r="16"
        fill="var(--accent-warm)"
        opacity="0.55"
      />
      <rect x="32" y="46" width="56" height="106" rx="6" fill={SHADE} />
      <rect x="232" y="34" width="56" height="118" rx="6" fill={SHADE} />
      <path d={WINDOWS} stroke={WALL} strokeWidth="9" strokeLinecap="round" />
      <circle cx="34" cy="132" r="20" fill={LEAF} />
      <circle cx="54" cy="140" r="13" fill={LEAF} />
      <circle cx="288" cy="130" r="20" fill={LEAF} />
      <circle cx="268" cy="140" r="13" fill={LEAF} />
      <path d="M70 152v-30h180v30z" fill={WALL} />
      <path
        d="M118 152V96a8 8 0 0 1 8-8h68a8 8 0 0 1 8 8v56z"
        fill="var(--canvas-mint)"
      />
      <path d="M118 152l-22 18h128l-22-18z" fill={SHADE} />
      <g fill="none" stroke={TEAL} strokeWidth="3" strokeLinecap="round">
        <path d="M120 112h36v40h-36zM164 112h36v40h-36z" />
        <path d={BARS} strokeWidth="2" />
      </g>
      <rect x="100" y="78" width="20" height="76" rx="4" fill={WALL} />
      <rect x="200" y="78" width="20" height="76" rx="4" fill={WALL} />
      <rect x="90" y="66" width="140" height="18" rx="6" fill={WALL} />
      <rect x="90" y="80" width="140" height="5" rx="2.5" fill={SHADE} />
      <rect x="136" y="72" width="48" height="5" rx="2.5" fill={TEAL} />
      <circle cx="110" cy="100" r="3.5" fill="var(--accent-warm)" />
      <circle cx="210" cy="100" r="3.5" fill="var(--accent-warm)" />
      <path
        d="M12 153h296"
        stroke={LEAF}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}
