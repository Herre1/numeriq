import type { Operation } from '../api/calculations.ts'
import { describePending, describeRoot } from './expression.ts'
import { formatNumber } from './format.ts'

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

export type BinaryOperation = Exclude<Operation, 'square_root'>

export type Key =
  | Digit
  | BinaryOperation
  | 'decimal'
  | 'square_root'
  | 'sign'
  | 'equals'
  | 'delete'
  | 'clear'

export interface CalculatorState {
  /** The number being typed, or null when the screen shows `value`. */
  entry: string | null
  /** The last result, with all its digits. */
  value: number
  /** The first operand and the operation that waits for the second one. */
  pending: { left: number; operation: BinaryOperation } | null
  /** False right after choosing an operation, until there is a second operand. */
  hasOperand: boolean
  /** The number under the root when the second operand is a square root. */
  radicand: number | null
  /** The calculation as the user reads it, such as "12 × 7 =". */
  expression: string
  error: string | null
}

/**
 * What a key does. When it needs a calculation, `resolve` gives the state that
 * follows from its result.
 */
export interface Step {
  state: CalculatorState
  calculation?: {
    operation: Operation
    operands: number[]
    resolve: (result: number) => CalculatorState
  }
}

const MAX_DIGITS = 12

export const initialState: CalculatorState = {
  entry: null,
  value: 0,
  pending: null,
  hasOperand: true,
  radicand: null,
  expression: '',
  error: null,
}

/** Shows an error next to the calculation that caused it. */
export function failedState(
  state: CalculatorState,
  message: string,
): CalculatorState {
  return { ...initialState, expression: state.expression, error: message }
}

export function pressKey(state: CalculatorState, key: Key): Step {
  switch (key) {
    case 'clear':
      return { state: initialState }
    case 'delete':
      return { state: deleteDigit(state) }
    case 'decimal':
      return { state: typeDecimal(state) }
    case 'sign':
      return { state: changeSign(state) }
    case 'equals':
      return pressEquals(state)
    case 'square_root':
      return pressSquareRoot(state)
    case 'addition':
    case 'subtraction':
    case 'multiplication':
    case 'division':
    case 'power':
    case 'percentage':
      return pressOperation(state, key)
    default:
      return { state: typeDigit(state, key) }
  }
}

function typeDigit(state: CalculatorState, digit: Digit): CalculatorState {
  const entry = state.entry ?? '0'
  if (entry.replace(/[-.]/g, '').length >= MAX_DIGITS) return state
  return withEntry(state, entry === '0' ? digit : entry + digit)
}

function typeDecimal(state: CalculatorState): CalculatorState {
  const entry = state.entry ?? '0'
  return entry.includes('.') ? state : withEntry(state, `${entry}.`)
}

function deleteDigit(state: CalculatorState): CalculatorState {
  if (state.error !== null) return initialState
  // A result is not something the user typed, so it cannot be edited.
  if (state.entry === null) return state
  const entry = state.entry.slice(0, -1)
  const hasDigits = entry !== '' && entry !== '-' && entry !== '-0'
  return withEntry(state, hasDigits ? entry : '0')
}

function changeSign(state: CalculatorState): CalculatorState {
  const value = currentValue(state)
  if (state.error !== null || !state.hasOperand || value === 0) return state
  if (state.entry === null) return withOperand(state, { value: -value })
  return withEntry(
    state,
    state.entry.startsWith('-') ? state.entry.slice(1) : `-${state.entry}`,
  )
}

function withEntry(state: CalculatorState, entry: string): CalculatorState {
  return withOperand(state, { entry })
}

/** Changes the number on the screen, so the expression can only show the rest. */
function withOperand(
  state: CalculatorState,
  operand: Pick<CalculatorState, 'entry'> | Pick<CalculatorState, 'value'>,
): CalculatorState {
  return {
    ...state,
    ...operand,
    hasOperand: true,
    radicand: null,
    expression: pendingExpression(state),
    error: null,
  }
}

function pressOperation(
  state: CalculatorState,
  operation: BinaryOperation,
): Step {
  if (state.error !== null) return { state }

  const continueWith = (left: number): CalculatorState => ({
    ...initialState,
    value: left,
    pending: { left, operation },
    hasOperand: false,
    expression: describePending(left, operation),
  })

  // Without a second operand, the new operation replaces the previous one.
  if (state.pending === null || !state.hasOperand) {
    return { state: continueWith(currentValue(state)) }
  }
  return calculatePending(state, state.pending, continueWith)
}

function pressEquals(state: CalculatorState): Step {
  if (state.error !== null || !state.hasOperand) return { state }
  if (state.pending === null) {
    // Without an operation, equals only ends the number being typed.
    return state.entry === null
      ? { state }
      : { state: { ...initialState, value: currentValue(state) } }
  }
  return calculatePending(state, state.pending, (value, expression) => ({
    ...initialState,
    value,
    expression: `${expression} =`,
  }))
}

function pressSquareRoot(state: CalculatorState): Step {
  if (state.error !== null) return { state }

  const radicand = currentValue(state)
  const root = describeRoot(radicand)
  const isOperand = state.pending !== null
  const expression = isOperand ? `${pendingExpression(state)} ${root}` : root

  return {
    state: { ...state, expression },
    calculation: {
      operation: 'square_root',
      operands: [radicand],
      resolve: (value) => ({
        ...state,
        entry: null,
        value,
        hasOperand: true,
        radicand: isOperand ? radicand : null,
        expression: isOperand ? expression : `${expression} =`,
      }),
    },
  }
}

function calculatePending(
  state: CalculatorState,
  { left, operation }: NonNullable<CalculatorState['pending']>,
  resolve: (result: number, expression: string) => CalculatorState,
): Step {
  const right = currentValue(state)
  const operand =
    state.radicand === null ? formatNumber(right) : describeRoot(state.radicand)
  const expression = `${describePending(left, operation)} ${operand}`

  return {
    state: { ...state, expression },
    calculation: {
      operation,
      operands: [left, right],
      resolve: (result) => resolve(result, expression),
    },
  }
}

function pendingExpression({ pending }: CalculatorState): string {
  return pending ? describePending(pending.left, pending.operation) : ''
}

function currentValue(state: CalculatorState): number {
  return state.entry === null ? state.value : Number(state.entry)
}
