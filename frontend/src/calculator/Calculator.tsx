import styles from './Calculator.module.css'
import { Display } from './Display.tsx'
import { Keypad } from './Keypad.tsx'
import { useCalculator } from './useCalculator.ts'

export function Calculator() {
  const { display, expression, activeOperation, press } = useCalculator()

  return (
    <main className={styles.page}>
      <div className={styles.calculator}>
        <Display expression={expression} result={display} onPress={press} />
        <Keypad activeOperation={activeOperation} onPress={press} />
      </div>
    </main>
  )
}
