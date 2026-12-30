import type { CSSProperties } from 'react'
import styles from './Calculator.module.css'
import type { Key } from './state.ts'

interface DisplayProps {
  expression: string
  result: string
  error: string | null
  /** The answer is taking long enough to show progress. */
  isSlow: boolean
  onPress: (key: Key) => void
}

export function Display({
  expression,
  result,
  error,
  isSlow,
  onPress,
}: DisplayProps) {
  const resultStyle = { '--result-ems': widthInEms(result) } as CSSProperties

  return (
    <section
      className={styles.display}
      aria-label="Display"
      data-slow={isSlow || undefined}
    >
      <div className={styles.glow} />
      <div className={styles.numbers}>
        <p className={styles.expression}>{expression}</p>
        <output className={styles.result} style={resultStyle}>
          {result}
        </output>
      </div>
      <div className={styles.message}>
        {error !== null && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {isSlow && <p>Calculating…</p>}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.button} ${styles.action}`}
          onClick={() => onPress('clear')}
        >
          Clear
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.action}`}
          aria-label="Delete last digit"
          onClick={() => onPress('delete')}
        >
          <DeleteIcon />
        </button>
      </div>
    </section>
  )
}

/**
 * The most space a number can take in DM Sans, relative to its font size. The
 * styles use it to choose the largest size that fits. Every digit counts as a
 * zero, the widest one, so the size depends only on how many there are.
 */
function widthInEms(text: string): number {
  let width = 0
  for (const character of text) {
    if (character === ',' || character === '.') width += 0.2
    else if (/\d/.test(character)) width += 0.67
    else width += 0.56 // −, + and e
  }
  return Number(width.toFixed(2))
}

function DeleteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z" />
      <path d="m12 9.5 5 5m0-5-5 5" />
    </svg>
  )
}
