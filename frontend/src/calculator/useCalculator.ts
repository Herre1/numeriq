import { useRef, useState } from 'react'
import { calculate, type CalculationError } from '../api/calculations.ts'
import { formatEntry, formatNumber } from './format.ts'
import {
  failedState,
  initialState,
  pressKey,
  type CalculatorState,
  type Key,
} from './state.ts'

export function useCalculator() {
  const [state, setState] = useState(initialState)
  const [isCalculating, setIsCalculating] = useState(false)

  // Rendering does not need these. `current` is always the latest state, even
  // when several keys arrive before React renders again.
  const current = useRef(initialState)
  const queue = useRef<Key[]>([])
  const activeRun = useRef<symbol | null>(null)

  function update(next: CalculatorState) {
    current.current = next
    setState(next)
  }

  function press(key: Key) {
    if (key === 'clear') {
      // Clear does not wait: it forgets the queue and the running request.
      queue.current = []
      activeRun.current = null
      setIsCalculating(false)
      update(initialState)
      return
    }
    queue.current.push(key)
    if (activeRun.current === null) void processQueue()
  }

  async function processQueue() {
    const run = Symbol('run')
    activeRun.current = run

    let key: Key | undefined
    while ((key = queue.current.shift()) !== undefined) {
      const { state: next, calculation } = pressKey(current.current, key)
      update(next)
      if (!calculation) continue

      setIsCalculating(true)
      let result: CalculatorState
      try {
        result = calculation.resolve(
          await calculate(calculation.operation, calculation.operands),
        )
      } catch (error) {
        result = failedState(
          current.current,
          (error as CalculationError).message,
        )
      }
      if (activeRun.current !== run) return

      // Keys typed before seeing an error were meant for a result.
      if (result.error !== null) queue.current = []
      update(result)
    }

    activeRun.current = null
    setIsCalculating(false)
  }

  return {
    display:
      state.entry === null
        ? formatNumber(state.value)
        : formatEntry(state.entry),
    expression: state.expression,
    error: state.error,
    /** The operation that waits for its second number. */
    activeOperation: state.hasOperand
      ? null
      : (state.pending?.operation ?? null),
    isCalculating,
    press,
  }
}
