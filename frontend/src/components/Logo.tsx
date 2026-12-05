// Brand mark: a Sea Green tile holding a renewal loop (refurbished, given a second life)
// wrapped around a check (inspected before sale). Midnight ink, so it reads on both the
// dark header and light pages. Decorative only: the wordmark next to it carries the name.
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="40" height="40" rx="11" fill="#06D6A0" />
      <rect x="1" y="1" width="38" height="38" rx="10" fill="none" stroke="#ffffff" strokeOpacity="0.28" />
      <g fill="none" stroke="#073B4C" strokeLinecap="round" strokeLinejoin="round">
        {/* Loop: 315° of a circle, opening at the top right, arrow chasing its tail. */}
        <path d="M30.1 15.2 A11 11 0 1 1 23.2 9.5" strokeWidth="2.8" />
        <path d="M20.8 5.6 L23.2 9.5 L19 11.4" strokeWidth="2.8" />
        {/* Check */}
        <path d="M15.2 20.6 L18.6 24 L25 17" strokeWidth="2.8" />
      </g>
      <circle cx="30.4" cy="9.6" r="2.2" fill="#FFC145" />
    </svg>
  )
}

// "Take" in the sans, "Ownership" in Instrument Serif italic. Its text is exactly
// "Take Ownership" (tests read it), so keep the plain space between the two words.
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className ? `wordmark ${className}` : 'wordmark'}>
      <span className="wordmark-take">Take</span> <span className="wordmark-own">Ownership</span>
    </span>
  )
}
