// Brand logo: a check inside a circle ("checked, trusted") + wordmark. White text for the dark header.
export default function Logo() {
  return (
    <svg
      width="190"
      height="48"
      viewBox="0 0 190 48"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Take Ownership"
    >
      <circle cx="24" cy="24" r="20" fill="#06D6A0" />
      <path
        d="M15 24 l6 6 l13 -15"
        fill="none"
        stroke="#073B4C"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="54" y="31" fontFamily="'Instrument Sans',sans-serif" fontSize="17" fontWeight="800" fill="#ffffff">
        Take <tspan fill="#06D6A0">Ownership</tspan>
      </text>
    </svg>
  )
}
