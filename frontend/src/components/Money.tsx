import { formatVnd } from '../money'

interface Props {
  value: number
  className?: string
  testId?: string
}

export default function Money({ value, className, testId }: Props) {
  return (
    <span className={className ? `money ${className}` : 'money'} data-testid={testId}>
      {formatVnd(value)}
    </span>
  )
}
