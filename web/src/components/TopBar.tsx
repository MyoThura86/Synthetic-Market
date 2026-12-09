import { useSimulation } from '../state/SimulationContext'
import { clockLabel, sceneFor } from '../sim/format'

export function TopBar() {
  const { minute, status, deciding, lang, setLang, run, begin, day, limit } = useSimulation()
  const scene = sceneFor(day, minute)
  const cut = scene.powerCut === 'now'

  return (
    <header className="dash-top">
      <div>
        <h1>Dashboard</h1>
        <p>ဆေးတက္ကသိုလ် area · Chanayethazan · {clockLabel(minute)}</p>
      </div>
      <div className="run-tabs">
        <button type="button" className={run === 'prerun' ? 'on' : ''} title="Replay this day" onClick={() => begin('prerun')}>Shop A</button>
        <button type="button" className={run === 'live' ? 'on' : ''} title="Live day" onClick={() => begin('live')}>Shop B</button>
      </div>
      <div className="top-pills">
        <div className="lang-toggle dark">
          <button type="button" className={lang === 'my' ? 'active' : ''} onClick={() => setLang('my')}>မြန်မာ</button>
          <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <span className="pill">{`Day ${day} of ${limit} · ${scene.weather}${cut ? ' · power cut' : ''}`}</span>
        {status.mode === 'qwen' && <span className="pill brain live">Qwen 4B · GPU</span>}
        {deciding && <span className="pill deciding">{deciding}</span>}
      </div>
    </header>
  )
}
