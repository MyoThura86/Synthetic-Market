import { useSimulation } from '../state/SimulationContext'
import { clockLabel } from '../sim/format'

const MARKS = [6, 9, 12, 15, 18, 22]

export function BottomTicker() {
  const { minute, playing, speed, togglePlay, setSpeed, lang } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)
  const span = 16 * 60
  const progress = Math.min(100, ((minute - 6 * 60) / span) * 100)

  return (
    <footer className="ticker">
      <button type="button" className="btn yellow" onClick={togglePlay}>
        {playing ? t('Pause', 'Pause') : t('Play', 'Play')}
      </button>
      {([1, 5, 20] as const).map((value) => (
        <button
          key={value}
          type="button"
          className={`btn ${speed === value ? 'yellow' : ''}`}
          onClick={() => setSpeed(value)}
        >
          {value}×
        </button>
      ))}
      <div className="timeline">
        <div className="timeline-fill" style={{ width: `${progress}%` }} />
        <div className="timeline-marks">
          {MARKS.map((hour) => (
            <span key={hour}>{String(hour).padStart(2, '0')}</span>
          ))}
        </div>
      </div>
      <strong className="clock">{clockLabel(minute)}</strong>
    </footer>
  )
}
