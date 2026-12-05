// Money is an integer number of VND. Formatting happens only here, e.g. 190000 -> "190.000 ₫".
const vnd = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })

export function formatVnd(amount: number): string {
  return `${vnd.format(amount)} ₫`
}
