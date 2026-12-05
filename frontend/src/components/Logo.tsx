import { LoopIcon } from './icons'

// Brand mark: a Sea Green rounded square with a white loop arrow ("given a second life").
// Decorative only: the wordmark next to it carries the name.
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <span
      className="logo-mark"
      style={{ width: size, height: size, flexBasis: size, borderRadius: Math.round(size / 4) }}
      aria-hidden="true"
    >
      <LoopIcon width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} strokeWidth={1.75} />
    </span>
  )
}
