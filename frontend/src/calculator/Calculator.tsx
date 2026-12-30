import { useEffect, useEffectEvent, useState } from 'react'
import styles from './Calculator.module.css'
import { Display } from './Display.tsx'
import { Keypad } from './Keypad.tsx'
import type { Key } from './state.ts'
import { useCalculator } from './useCalculator.ts'

const SLOW_AFTER_MS = 150

const KEYBOARD = new Map<string, Key>([
  ...(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const).map(
    (digit) => [digit, digit] as const,
  ),
  ['.', 'decimal'],
  [',', 'decimal'],
  ['+', 'addition'],
  ['-', 'subtraction'],
  ['*', 'multiplication'],
  ['/', 'division'],
  ['^', 'power'],
  ['%', 'percentage'],
  ['Enter', 'equals'],
  ['=', 'equals'],
  ['Backspace', 'delete'],
  ['Escape', 'clear'],
])

export function Calculator() {
  const { display, expression, error, activeOperation, isCalculating, press } =
    useCalculator()
  const isSlow = useIsSlow(isCalculating)
  useKeyboard(press)

  return (
    <main className={styles.page}>
      <div className={styles.calculator}>
        <Display
          expression={expression}
          result={display}
          error={error}
          isSlow={isSlow}
          onPress={press}
        />
        <Keypad activeOperation={activeOperation} onPress={press} />
      </div>
    </main>
  )
}

/** Lets the user type anywhere on the page. */
function useKeyboard(press: (key: Key) => void) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    // The browser already clicks the focused button on Enter.
    if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
      return
    }
    const key = KEYBOARD.get(event.key)
    if (key === undefined) return
    event.preventDefault()
    press(key)
  })

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('click', releaseFocus)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('click', releaseFocus)
    }
  }, [])
}

/**
 * Without this, Enter after clicking "5" would type another 5. Clicks made with
 * the keyboard have no detail and keep the focus, so Tab still works.
 */
function releaseFocus(event: MouseEvent) {
  const focused = document.activeElement
  if (event.detail > 0 && focused instanceof HTMLButtonElement) focused.blur()
}

/** Becomes true when something takes long enough to deserve feedback. */
function useIsSlow(isActive: boolean): boolean {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    if (!isActive) return
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => {
      clearTimeout(timer)
      setIsSlow(false)
    }
  }, [isActive])

  return isSlow
}
