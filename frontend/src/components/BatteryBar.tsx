import { t } from '../labels'

interface Props {
  value: number | null
  testId?: string
}

function level(value: number): 'good' | 'fair' | 'low' {
  if (value >= 80) return 'good'
  if (value >= 60) return 'fair'
  return 'low'
}

// Battery health: label, a small bar, then the number. Accessories have no battery.
export default function BatteryBar({ value, testId }: Props) {
  if (value === null) {
    return (
      <div className="battery battery-none" data-testid={testId}>
        {t.noBattery}
      </div>
    )
  }
  return (
    <div className="battery" data-testid={testId}>
      <span className="battery-label">{t.battery}</span>
      <span
        className="battery-bar"
        role="progressbar"
        aria-label={t.battery}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <span className={`battery-fill battery-${level(value)}`} style={{ width: `${value}%` }} />
      </span>
      <span className="battery-value num">{value}%</span>
    </div>
  )
}
