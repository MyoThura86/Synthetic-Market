import { useSimulation } from '../state/SimulationContext'
import { clockLabel } from '../sim/format'

export function TopBar() {
  const { minute, status, deciding, lang, setLang, run, begin } = useSimulation()
  const cut = minute >= 18 * 60 && minute < 21 * 60

  return (
    <header className="dash-top">
      <div>
        <h1>Dashboard</h1>
        <p>ဆေးတက္ကသိုလ် area · Chanayethazan · {clockLabel(minute)}</p>
      </div>
      <div className="run-tabs">
        <button type="button" className={run === 'prerun' ? 'on' : ''} title="Pre-run, fast brain" onClick={() => begin('prerun')}>Shop A</button>
        <button type="button" className={run === 'live' ? 'on' : ''} title="Live day" onClick={() => begin('live')}>Shop B</button>
      </div>
      <div className="top-pills">
        <div className="lang-toggle dark">
          <button type="button" className={lang === 'my' ? 'active' : ''} onClick={() => setLang('my')}>မြန်မာ</button>
          <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <span className="pill">{cut ? 'Power cut 18:00–21:00' : 'Day 27 · sunny'}</span>
        <span className={`pill brain ${status.mode === 'qwen' ? 'live' : ''}`}>
          {status.mode === 'qwen' ? 'Qwen 4B · GPU' : status.label}
        </span>
        {deciding && <span className="pill deciding">{deciding}</span>}
      </div>
    </header>
  )
}
