import { useSimulation } from '../state/SimulationContext'

export function Landing() {
  const { go } = useSimulation()

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="logo">
          <span className="logo-mark">☕</span>
          <span>
            ကူညီ
            <small>Coffee Shop Simulator</small>
          </span>
        </div>
        <button type="button" className="btn yellow" onClick={() => go('studio')}>
          Get Started
        </button>
      </header>
      <main className="hero">
        <div className="hero-copy">
          <p className="eyebrow">University of Medicine · Mandalay</p>
          <h1>
            PLAN
            <br />
            SIMULATE
            <br />
            OPEN
          </h1>
          <p className="lede">
            Test a café on the real streets around ဆေးတက္ကသိုလ် before you spend the savings.
            Sixty people. One decision brain.
          </p>
          <button type="button" className="btn yellow big" onClick={() => go('studio')}>
            Start the day
          </button>
        </div>
        <svg className="shop-art" viewBox="0 0 420 320" role="img" aria-label="A small coffee shop">
          <circle cx="300" cy="78" r="54" fill="#ffb703" />
          <rect x="70" y="120" width="250" height="150" rx="8" fill="#fffdf8" stroke="#161616" strokeWidth="4" />
          <path d="M70 120 L195 62 L320 120" fill="#6d4aff" stroke="#161616" strokeWidth="4" />
          <rect x="96" y="148" width="78" height="58" fill="#ffe14a" stroke="#161616" strokeWidth="4" />
          <rect x="196" y="148" width="92" height="122" fill="#161616" />
          <text x="214" y="214" fill="#fffdf8" fontSize="18" fontFamily="Bricolage Grotesque, sans-serif">OPEN</text>
          <text x="118" y="108" fill="#161616" fontSize="22" fontFamily="Bricolage Grotesque, sans-serif">COFFEE</text>
        </svg>
      </main>
    </div>
  )
}
