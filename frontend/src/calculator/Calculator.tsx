import { useEffect, useState } from 'react'
import styles from './Calculator.module.css'
import { Display } from './Display.tsx'
import { Keypad } from './Keypad.tsx'
import { useCalculator } from './useCalculator.ts'

const SLOW_AFTER_MS = 150

export function Calculator() {
  const { display, expression, error, activeOperation, isCalculating, press } =
    useCalculator()
  const isSlow = useIsSlow(isCalculating)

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
