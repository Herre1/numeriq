import type { ReactNode } from 'react'
import styles from './Calculator.module.css'
import type { Key } from './state.ts'

interface KeyDefinition {
  key: Key
  label: ReactNode
  /** What screen readers say when the label is a symbol. */
  name?: string
  kind: 'number' | 'operation' | 'equals'
}

const KEYS: KeyDefinition[] = [
  {
    key: 'square_root',
    label: <RootIcon />,
    name: 'Square root',
    kind: 'operation',
  },
  { key: 'power', label: <XToTheY />, name: 'Power', kind: 'operation' },
  { key: 'percentage', label: '% of', name: 'Percent of', kind: 'operation' },
  { key: 'division', label: '÷', name: 'Divide', kind: 'operation' },
  { key: '7', label: '7', kind: 'number' },
  { key: '8', label: '8', kind: 'number' },
  { key: '9', label: '9', kind: 'number' },
  { key: 'multiplication', label: '×', name: 'Multiply', kind: 'operation' },
  { key: '4', label: '4', kind: 'number' },
  { key: '5', label: '5', kind: 'number' },
  { key: '6', label: '6', kind: 'number' },
  { key: 'subtraction', label: '−', name: 'Subtract', kind: 'operation' },
  { key: '1', label: '1', kind: 'number' },
  { key: '2', label: '2', kind: 'number' },
  { key: '3', label: '3', kind: 'number' },
  { key: 'addition', label: '+', name: 'Add', kind: 'operation' },
  { key: 'sign', label: '±', name: 'Change sign', kind: 'number' },
  { key: '0', label: '0', kind: 'number' },
  { key: 'decimal', label: '.', name: 'Decimal point', kind: 'number' },
  { key: 'equals', label: '=', name: 'Equals', kind: 'equals' },
]

interface KeypadProps {
  /** The operation that waits for its second number. */
  activeOperation: Key | null
  onPress: (key: Key) => void
}

export function Keypad({ activeOperation, onPress }: KeypadProps) {
  return (
    <section className={styles.keypad} aria-label="Keypad">
      {KEYS.map(({ key, label, name, kind }) => (
        <button
          key={key}
          type="button"
          className={`${styles.button} ${styles.key} ${styles[kind]}`}
          aria-label={name}
          aria-pressed={key === activeOperation || undefined}
          onClick={() => onPress(key)}
        >
          {label}
        </button>
      ))}
    </section>
  )
}

function XToTheY() {
  return (
    <span>
      x<sup>y</sup>
    </span>
  )
}

/** DM Sans has no root symbol, so a letter would come from another font. */
function RootIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4.5 13.5 2.5-1.5 4 7 6.5-14.5" />
    </svg>
  )
}
