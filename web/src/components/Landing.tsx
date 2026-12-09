import { useState } from 'react'
import { PRICE_MAX, PRICE_MIN, type Power } from '../demo/types'
import { Logo } from './Logo'
import { useSimulation } from '../state/SimulationContext'

const POWERS: { value: Power; label: string }[] = [
  { value: 'none', label: 'မရှိ' },
  { value: 'generator', label: 'မီးစက်' },
  { value: 'solar', label: 'ဆိုလာ + ဘက်ထရီ' },
]

export function Landing() {
  const { price, setPrice, power, setPower, startDay } = useSimulation()
  const [priceText, setPriceText] = useState(String(price))

  function commitPrice(raw: string) {
    const next = Number(raw)
    if (Number.isFinite(next) && raw.trim() !== '') setPrice(next)
    else setPriceText(String(price))
  }

  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo title="ကူညီ simulator" />
        <nav className="landing-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <button type="button" className="btn yellow" onClick={startDay}>
            Get Started
          </button>
        </nav>
      </header>
      <main className="hero">
        <div className="hero-copy">
          <h1>
            သင့်ဆိုင်ကို <span className="accent">မဖွင့်ခင်</span>
            <br />
            အရင်စမ်းသပ်ပါ
          </h1>
          <p className="lede">
            သင့်စိတ်ကူးကို ရက်သုံးဆယ်စမ်းကြည့်ပါ
          </p>
          <form
            className="hero-fields"
            onSubmit={(event) => {
              event.preventDefault()
              commitPrice(priceText)
              startDay()
            }}
          >
            <label>
              Signature drink
              <span className="hint">၅,၀၀၀ – ၂၀,၀၀၀ ကျပ် · 5,000–20,000 Ks</span>
              <input
                type="text"
                inputMode="numeric"
                enterKeyHint="done"
                autoComplete="off"
                min={PRICE_MIN}
                max={PRICE_MAX}
                value={priceText}
                aria-label="Signature drink"
                onChange={(event) => {
                  const raw = event.target.value.replace(/[^\d]/g, '')
                  setPriceText(raw)
                  const next = Number(raw)
                  if (raw.length >= 4 && next >= PRICE_MIN && next <= PRICE_MAX) setPrice(next)
                  else if (next > PRICE_MAX) setPrice(PRICE_MAX)
                }}
                onBlur={(event) => commitPrice(event.target.value)}
              />
            </label>
            <label>
              မီးစက် / ဆိုလာ
              <select value={power} onChange={(event) => setPower(event.target.value as Power)}>
                {POWERS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <div className="hero-actions">
              <button type="submit" className="btn yellow big">ဆိုင်အသစ် စမ်းသပ်မယ်</button>
            </div>
          </form>
          <div className="trust-strip">
            <span>ဆေးတက္ကသိုလ်ဝန်းကျင်က ၁၄ ဆိုင်ကိုကွင်းဆင်းလေ့လာထားပါသည်။ လက်ရှိတွင်သင့်ဆိုင်မပါသေးပါ။</span>
          </div>
        </div>
        <img className="hero-art" src="/hero-coffee.png" alt="Coffee shop with a sun, awning, and outdoor seats" />
      </main>
      <section id="features" className="info-band">
        <h2>Features</h2>
        <div className="info-grid">
          <article>
            <h3>Location</h3>
            <p>Compare streets around the University of Medicine before you commit a shop.</p>
          </article>
          <article>
            <h3>Demand</h3>
            <p>Forecast who shows up on paydays, hot days, exams, and power cuts.</p>
          </article>
          <article>
            <h3>Plan</h3>
            <p>Set the price, the seats, and whether a generator is worth it.</p>
          </article>
        </div>
      </section>
      <section id="how" className="info-band">
        <h2>How it works</h2>
        <ol className="steps">
          <li><strong>Plan</strong> the shop: price, size, and power.</li>
          <li><strong>Simulate</strong> a day with the people in the study area.</li>
          <li><strong>Open</strong> where the demand holds up.</li>
        </ol>
      </section>
    </div>
  )
}
