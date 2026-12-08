import { CHOICE_LABEL } from '../demo/places'
import type { Power } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

const POWERS: { value: Power; label: string }[] = [
  { value: 'none', label: 'မရှိ' },
  { value: 'generator', label: 'မီးစက်' },
  { value: 'solar', label: 'ဆိုလာ + ဘက်ထရီ' },
]

export function QuickSim() {
  const { price, power, setPrice, setPower, feed, deciding, togglePlay, playing, done, startDay, selectedId, people, selectPerson, setPanel, setAskReturn, setFollow, follow, setPlacing, placing, lang } = useSimulation()
  const selected = people.find((person) => person.id === selectedId) ?? null

  return (
    <aside className="quick">
      <header>Quick simulation</header>
      <div className="quick-body">
        {selected ? (
          <article className="person-card">
            <div className="drawer-head">
              <h2>{selected.name}</h2>
              <button type="button" className="btn" onClick={() => selectPerson(null)}>Close</button>
            </div>
            <p className="muted">{selected.age} · {selected.occupation} · survey profile {selected.sid} · name changed</p>
            <p>{selected.wallet.toLocaleString('en-US')} Ks · {selected.mood}</p>
            <div className="wallet-track"><i style={{ width: `${Math.min(100, Math.round((selected.wallet / 20000) * 100))}%` }} /></div>
            {(selected.brain === 'qwen' || selected.brain === 'saved' || selected.memory) && (
              <p className="muted">{[selected.brain === 'qwen' ? 'Qwen 4B' : selected.brain === 'saved' ? 'Saved answer' : '', selected.memory].filter(Boolean).join(' · ')}</p>
            )}
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setAskReturn('sim'); setPanel('interview') }}>Ask</button>
              <button type="button" className={`btn ${follow ? 'yellow' : ''}`} onClick={() => setFollow(!follow)}>Follow</button>
            </div>
            <ul className="bars">
              {(Object.entries(selected.probs ?? {}) as Array<[keyof typeof CHOICE_LABEL, number]>)
                .sort((a, b) => b[1] - a[1])
                .map(([key, value]) => (
                  <li key={key}>
                    <span>{CHOICE_LABEL[key]}{selected.choice === key ? ' ←' : ''}</span>
                    <b>{Math.round(value * 100)}%</b>
                    <i style={{ width: `${Math.round(value * 100)}%` }} />
                  </li>
                ))}
            </ul>
            {selected.reason && <p className="why">{selected.reason}</p>}
            {selected.sentState && (
              <details>
                <summary>Brain trace</summary>
                <pre>{selected.sentState}</pre>
              </details>
            )}
          </article>
        ) : (
          <>
            <label>
              အဓိကသောက်စရာ — Latte ဈေး
              <span className="hint">မန္တလေးမှာ ပုံမှန် ၅,၆၀၀ – ၈,၀၀၀ ကျပ်</span>
              <strong>{price.toLocaleString('en-US')} Ks</strong>
              <input
                type="number"
                min={1600}
                max={9000}
                step={100}
                value={price}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  if (Number.isFinite(next)) setPrice(next)
                }}
              />
              <input type="range" min={1600} max={9000} step={100} value={price} onChange={(event) => setPrice(Number(event.target.value))} />
            </label>
            <p className="field-label">မီးစက် / ဆိုလာ</p>
            <div className="segment">
              {POWERS.map((option) => (
                <button key={option.value} type="button" className={power === option.value ? 'on' : ''} onClick={() => setPower(option.value)}>
                  {option.label}
                </button>
              ))}
            </div>
            <p className="hint">မီးပြတ်ချိန် ဖောက်သည်တွေ လာဖို့ အရေးကြီး</p>
            <button type="button" className={`btn block ${placing ? 'yellow' : ''}`} onClick={() => setPlacing(!placing)}>
              {placing ? 'Click the map' : 'Move your shop'}
            </button>
            {done && (
              <button type="button" className="btn yellow block" onClick={() => setPanel('results')}>
                {lang === 'my' ? 'အစီရင်ခံစာ ထုတ်မယ်' : 'Generate report'}
              </button>
            )}
            <button
              type="button"
              className="btn yellow block"
              onClick={() => {
                if (playing) togglePlay()
                else if (done || feed.length === 0) startDay()
                else togglePlay()
              }}
            >
              {playing ? 'ရပ်မယ်' : done || feed.length === 0 ? 'စမ်းသပ်မယ်' : 'ဆက်မယ်'}
            </button>
          </>
        )}
        <div className="feed">
          <p className="field-label">{deciding ?? 'Decisions'}</p>
          {feed.length === 0 && <p className="hint">People decide at 07:30, 12:30, 15:00, and 18:30.</p>}
          <ul>
            {feed.map((line) => (
              <li key={line.id} className={line.yours ? 'yours' : ''}>
                <button type="button" onClick={() => selectPerson(line.id.slice(line.id.lastIndexOf('-') + 1))}>
                  <span>{line.time}</span>
                  {line.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
