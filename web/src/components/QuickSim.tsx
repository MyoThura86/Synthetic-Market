import { CHOICE_LABEL } from '../demo/places'
import type { Power } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

const POWERS: Power[] = ['none', 'generator', 'solar']

export function QuickSim() {
  const { price, power, setPrice, setPower, feed, deciding, togglePlay, playing, selectedId, people, selectPerson, setPanel, setFollow, follow, setPlacing, placing, run } = useSimulation()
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
            <p className="muted">{selected.brain === 'qwen' ? 'Qwen 4B' : selected.brain === 'saved' ? 'Saved answer' : 'Fast brain'}{selected.memory ? ` · ${selected.memory}` : ''}</p>
            <div className="actions">
              <button type="button" className="btn" onClick={() => setPanel('interview')}>Ask</button>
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
              Main drink price
              <strong>{price.toLocaleString('en-US')} Ks</strong>
              <input type="range" min={800} max={4500} step={100} value={price} onChange={(event) => setPrice(Number(event.target.value))} />
            </label>
            <p className="field-label">Power</p>
            <div className="segment">
              {POWERS.map((option) => (
                <button key={option} type="button" className={power === option ? 'on' : ''} onClick={() => setPower(option)}>
                  {option}
                </button>
              ))}
            </div>
            <p className="hint">
              {run === 'prerun'
                ? 'Shop A replays a fast-brain day. It is not a saved Qwen run.'
                : 'Shop B asks the server. If Qwen is offline, the fast brain answers.'}
            </p>
            <button type="button" className={`btn block ${placing ? 'yellow' : ''}`} onClick={() => setPlacing(!placing)}>
              {placing ? 'Click the map' : 'Move your shop'}
            </button>
            <button type="button" className="btn yellow block" onClick={togglePlay}>
              {playing ? 'Pause the day' : 'Run simulation'}
            </button>
          </>
        )}
        <div className="feed">
          <p className="field-label">{deciding ?? 'Brain feed'}</p>
          {feed.length === 0 && <p className="hint">People decide at 07:30, 12:30, 15:00, and 18:30.</p>}
          <ul>
            {feed.map((line) => (
              <li key={line.id} className={line.yours ? 'yours' : ''}>
                <span>{line.time}</span>
                {line.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
