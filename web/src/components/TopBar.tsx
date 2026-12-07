import { useSimulation } from '../state/SimulationContext'

const EVENT_LABEL: Record<string, string> = {
  payday: 'Payday',
  power_cut: 'Power cut',
  rain: 'Rain',
  exam_week: 'Exam week',
  hot: 'Hot day',
}

export function TopBar() {
  const { idea, day, playing, speed, beat, setDay, togglePlay, setSpeed } = useSimulation()

  return (
    <header className="topbar">
      <div className="brand-block">
        <div className="brand">{idea.name}</div>
        <div className="brand-sub">
          {idea.product} · {idea.price.toLocaleString()} Ks · {idea.township}
        </div>
      </div>

      <div className="playback">
        <button type="button" onClick={togglePlay} className="btn primary">
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className={`btn ${speed === 1 ? 'active' : ''}`}
          onClick={() => setSpeed(1)}
        >
          1×
        </button>
        <button
          type="button"
          className={`btn ${speed === 5 ? 'active' : ''}`}
          onClick={() => setSpeed(5)}
        >
          5×
        </button>
        <label className="day-label">
          Day {day}/30
          <input
            type="range"
            min={1}
            max={30}
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="event-chips">
        {beat.events.length === 0 ? (
          <span className="chip muted">Quiet day</span>
        ) : (
          beat.events.map((ev) => (
            <span key={ev} className={`chip event-${ev}`}>
              {EVENT_LABEL[ev] ?? ev}
            </span>
          ))
        )}
      </div>
    </header>
  )
}
