import { Calculator } from './calculator/Calculator.tsx'

function App() {
  return (
    <>
      <header className="header">
        <div className="header-content">
          <div className="brand">
            <Logo />
            <h1>Numeriq</h1>
          </div>
          <p className="tagline">Think in Numbers.</p>
        </div>
      </header>
      <Calculator />
    </>
  )
}

/** A "q" made of a ring and a pill. public/favicon.svg repeats this shape. */
function Logo() {
  return (
    <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
      <circle
        cx="10.5"
        cy="10.5"
        r="8"
        fill="none"
        stroke="var(--plum-light)"
        strokeWidth="5"
      />
      <rect x="16" width="5" height="28" rx="2.5" fill="var(--green)" />
    </svg>
  )
}

export default App
