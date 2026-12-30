import { act, renderHook } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { calculate, CalculationError } from '../api/calculations.ts'
import type { Key } from './state.ts'
import { useCalculator } from './useCalculator.ts'

vi.mock(import('../api/calculations.ts'), async (importOriginal) => ({
  ...(await importOriginal()),
  calculate: vi.fn<typeof calculate>(),
}))

const calculateMock = vi.mocked(calculate)

beforeEach(() => {
  calculateMock.mockReset()
})

/** A result that arrives only when the test calls resolve. */
function deferredResult() {
  let resolve!: (result: number) => void
  const promise = new Promise<number>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

function setup() {
  const { result } = renderHook(() => useCalculator())
  return {
    calculator: result,
    press: (...keys: Key[]) =>
      act(async () => keys.forEach((key) => result.current.press(key))),
  }
}

test('shows what is typed and then the rounded result', async () => {
  calculateMock.mockResolvedValue(0.30000000000000004)
  const { calculator, press } = setup()

  await press('decimal', '1', 'addition', 'decimal', '2')
  expect(calculator.current.display).toBe('0.2')

  await press('equals')
  expect(calculator.current.display).toBe('0.3')
})

test('keeps the keys pressed while a calculation is running', async () => {
  const first = deferredResult()
  calculateMock.mockReturnValueOnce(first.promise).mockResolvedValueOnce(20)
  const { calculator, press } = setup()

  await press('2', 'addition', '3', 'multiplication', '4', 'equals')
  expect(calculator.current.expression).toBe('2 + 3')
  expect(calculator.current.isCalculating).toBe(true)
  expect(calculateMock).toHaveBeenCalledTimes(1)

  await act(async () => first.resolve(5))
  expect(calculateMock.mock.calls).toEqual([
    ['addition', [2, 3]],
    ['multiplication', [5, 4]],
  ])
  expect(calculator.current.display).toBe('20')
  expect(calculator.current.expression).toBe('5 × 4 =')
  expect(calculator.current.isCalculating).toBe(false)
})

test('shows an error and forgets the keys that were waiting', async () => {
  calculateMock.mockRejectedValue(
    new CalculationError(
      'DIVISION_BY_ZERO',
      'Division by zero is not allowed.',
    ),
  )
  const { calculator, press } = setup()

  await press('1', 'division', '0', 'equals', 'addition', '5')

  expect(calculator.current.error).toBe('Division by zero is not allowed.')
  expect(calculator.current.expression).toBe('1 ÷ 0')
  expect(calculator.current.isCalculating).toBe(false)

  await press('7')
  expect(calculator.current.error).toBeNull()
  expect(calculator.current.display).toBe('7')
})

test('clear works at once and ignores the late result', async () => {
  const slow = deferredResult()
  calculateMock.mockReturnValueOnce(slow.promise)
  const { calculator, press } = setup()

  await press('2', 'addition', '3', 'equals', '9', 'clear')
  expect(calculator.current.display).toBe('0')
  expect(calculator.current.isCalculating).toBe(false)

  await press('8')
  await act(async () => slow.resolve(5))
  expect(calculator.current.display).toBe('8')
})

test('formats the number for the screen but sends it unchanged', async () => {
  calculateMock.mockResolvedValue(-3853.5)
  const { calculator, press } = setup()

  await press('1', '2', '8', '4', 'decimal', '5')
  expect(calculator.current.display).toBe('1,284.5')

  await press('multiplication', '3', 'sign', 'equals')
  expect(calculateMock).toHaveBeenCalledWith('multiplication', [1284.5, -3])
  expect(calculator.current.display).toBe('−3,853.5')
  expect(calculator.current.expression).toBe('1,284.5 × −3 =')
})

test('an operation is active until the second number starts', async () => {
  const { calculator, press } = setup()

  await press('2', 'addition')
  expect(calculator.current.activeOperation).toBe('addition')

  await press('3')
  expect(calculator.current.activeOperation).toBeNull()
})
