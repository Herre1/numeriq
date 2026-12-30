import { formatNumber } from './format.ts'
import type { BinaryOperation } from './state.ts'

const SYMBOLS: Record<BinaryOperation, string> = {
  addition: '+',
  subtraction: '−',
  multiplication: '×',
  division: '÷',
  power: '^',
  percentage: '% of',
}

/** The first operand and its operation, such as "12 ×". */
export function describePending(
  left: number,
  operation: BinaryOperation,
): string {
  const number = formatNumber(left)
  // Without parentheses, "−2 ^ 2" is usually read as −(2 ^ 2).
  const base = operation === 'power' && left < 0 ? `(${number})` : number
  return `${base} ${SYMBOLS[operation]}`
}

export function describeRoot(radicand: number): string {
  return `√ ${formatNumber(radicand)}`
}
