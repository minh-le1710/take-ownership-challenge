import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import BatteryBar from '../src/components/BatteryBar'
import GradeBadge from '../src/components/GradeBadge'

test('each grade has its own badge class and its meaning', () => {
  const { container } = render(
    <>
      <GradeBadge grade="A" />
      <GradeBadge grade="B" />
      <GradeBadge grade="C" />
      <GradeBadge grade="Parts" />
    </>,
  )
  const classes = [...container.querySelectorAll('.grade-badge')].map((el) => el.className)
  expect(classes).toEqual([
    'grade-badge grade-a',
    'grade-badge grade-b',
    'grade-badge grade-c',
    'grade-badge grade-parts',
  ])
  expect(screen.getByText('Như mới')).toBeDefined()
  expect(screen.getByText('Lấy linh kiện')).toBeDefined()
})

test('battery shows the percentage as a number next to the bar', () => {
  render(<BatteryBar value={92} testId="battery" />)
  expect(screen.getByTestId('battery').textContent).toContain('92%')
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('92')
})

test('accessories show that they have no battery', () => {
  render(<BatteryBar value={null} testId="battery" />)
  expect(screen.getByTestId('battery').textContent).toBe('Không dùng pin')
  expect(screen.queryByRole('progressbar')).toBeNull()
})
