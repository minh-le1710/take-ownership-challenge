import { formatVnd } from '../money'

interface Props {
  value: number
  className?: string
  testId?: string
}

// textContent is always exactly formatVnd(value), e.g. "14.900.000 ₫";
// the currency sign sits in its own span so it can be drawn smaller.
export default function Money({ value, className, testId }: Props) {
  const text = formatVnd(value)
  const at = text.lastIndexOf('₫')
  return (
    <span className={className ? `money ${className}` : 'money'} data-testid={testId}>
      {at === -1 ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <span className="money-symbol">{text.slice(at)}</span>
        </>
      )}
    </span>
  )
}
