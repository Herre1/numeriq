import { describe, expect, test } from 'vitest'
import { failedState, initialState, pressKey, type Key } from './state.ts'

/** Presses the keys and answers each calculation with the next result. */
function run(keys: Key[], results: number[] = [], start = initialState) {
  const calculations: [string, number[]][] = []
  let state = start
  for (const key of keys) {
    const step = pressKey(state, key)
    state = step.state
    if (step.calculation) {
      const { operation, operands, resolve } = step.calculation
      const result = results[calculations.length]
      if (result === undefined) throw new Error(`No result for ${operation}`)
      calculations.push([operation, operands])
      state = resolve(result)
    }
  }
  return { state, calculations }
}

describe('typing', () => {
  test.each<[string, Key[], string]>([
    ['joins digits', ['1', '2', '3'], '123'],
    ['ignores leading zeros', ['0', '0', '7'], '7'],
    ['starts a decimal with zero', ['decimal', '5'], '0.5'],
    ['allows one decimal point', ['1', 'decimal', '5', 'decimal', '2'], '1.52'],
    ['deletes the last digit', ['1', '2', 'delete'], '1'],
    ['leaves zero after deleting everything', ['1', 'delete'], '0'],
  ])('%s', (_, keys, entry) => {
    expect(run(keys).state.entry).toBe(entry)
  })

  test('stops at 12 digits', () => {
    const keys = Array.from({ length: 15 }, (): Key => '9')
    expect(run(keys).state.entry).toBe('9'.repeat(12))
  })

  test('clear goes back to the start', () => {
    expect(run(['5', 'addition', '3', 'clear']).state).toEqual(initialState)
  })
})

describe('calculating', () => {
  test('sends both operands in order', () => {
    const { state, calculations } = run(
      ['1', '0', 'division', '4', 'equals'],
      [2.5],
    )
    expect(calculations).toEqual([['division', [10, 4]]])
    expect(state).toEqual({ ...initialState, value: 2.5 })
  })

  test('runs chained operations step by step', () => {
    const { state, calculations } = run(
      ['2', 'addition', '3', 'multiplication', '4', 'equals'],
      [5, 20],
    )
    expect(calculations).toEqual([
      ['addition', [2, 3]],
      ['multiplication', [5, 4]],
    ])
    expect(state.value).toBe(20)
  })

  test('replaces the operation when there is no second operand', () => {
    const { calculations } = run(
      ['8', 'addition', 'subtraction', '3', 'equals'],
      [5],
    )
    expect(calculations).toEqual([['subtraction', [8, 3]]])
  })

  test('waits for the second operand before calculating', () => {
    const { state, calculations } = run(['8', 'addition', 'equals'])
    expect(calculations).toEqual([])
    expect(state.pending).toEqual({ left: 8, operation: 'addition' })
  })

  test('uses a square root as the second operand', () => {
    const { calculations } = run(
      ['2', 'addition', '9', 'square_root', 'equals'],
      [3, 5],
    )
    expect(calculations).toEqual([
      ['square_root', [9]],
      ['addition', [2, 3]],
    ])
  })
})

describe('after a result', () => {
  const afterResult = { ...initialState, value: 0.30000000000000004 }

  test('an operation continues with the full value', () => {
    const { calculations } = run(
      ['multiplication', '3', 'equals'],
      [0.9],
      afterResult,
    )
    expect(calculations).toEqual([['multiplication', [0.30000000000000004, 3]]])
  })

  test('a digit starts a new number', () => {
    expect(run(['7'], [], afterResult).state.entry).toBe('7')
  })

  test('equals ends a number typed without an operation', () => {
    expect(run(['5', 'equals', '7']).state.entry).toBe('7')
  })

  test('delete does not edit the result', () => {
    expect(run(['delete'], [], afterResult).state).toEqual(afterResult)
  })
})

describe('after an error', () => {
  const failed = failedState('Division by zero is not allowed.')

  test.each<Key>(['addition', 'equals', 'square_root'])(
    '%s keeps the error on the screen',
    (key) => {
      expect(run([key], [], failed).state).toEqual(failed)
    },
  )

  test.each<[Key, string | null]>([
    ['7', '7'],
    ['decimal', '0.'],
    ['delete', null],
    ['clear', null],
  ])('%s starts again', (key, entry) => {
    expect(run([key], [], failed).state).toEqual({ ...initialState, entry })
  })
})
