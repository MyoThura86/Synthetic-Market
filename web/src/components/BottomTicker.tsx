import { useSimulation } from '../state/SimulationContext'
import { clockLabel } from '../sim/format'

const MARKS = [6, 9, 12, 15, 18, 22]
const SPEEDS = [
  { value: 1 as const, my: 'နှေး', en: 'Slow' },
  { value: 5 as const, my: 'ပုံမှန်', en: 'Normal' },
  { value: 20 as const, my: 'မြန်', en: 'Fast' },
]

export function BottomTicker() {
  const { minute, playing, speed, togglePlay, setSpeed, lang, day, done, monthDone, continueWeek, setPanel } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)
  const span = 16 * 60
  const progress = Math.min(100, ((minute - 6 * 60) / span) * 100)

  return (
    <footer className="ticker">
      <button type="button" className="btn yellow ticker-play" onClick={togglePlay} aria-pressed={playing}>
        {playing ? t('ရပ်မယ်', 'Pause') : t('ဖွင့်မယ်', 'Play')}
      </button>
      <div className="speed-set" role="group" aria-label={t('အမြန်နှုန်း', 'Speed')}>
        <span>{t('အမြန်နှုန်း', 'Speed')}</span>
        {SPEEDS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={speed === item.value ? 'on' : ''}
            aria-pressed={speed === item.value}
            onClick={() => setSpeed(item.value)}
          >
            {t(item.my, item.en)}
            <small>{item.value}×</small>
          </button>
        ))}
      </div>
      <div className="timeline" aria-hidden="true">
        <div className="timeline-fill" style={{ width: `${progress}%` }} />
        <div className="timeline-marks">
          {MARKS.map((hour) => (
            <span key={hour}>{String(hour).padStart(2, '0')}</span>
          ))}
        </div>
      </div>
      <strong className="clock">D{day} {clockLabel(minute)}</strong>
      {done && (
        <div className="ticker-more">
          <button type="button" className="btn yellow" onClick={() => setPanel('results')}>
            {t('အစီရင်ခံစာ', 'Report')}
          </button>
          {!monthDone && (
            <button type="button" className="btn" onClick={continueWeek}>
              {t('နောက်အပတ်', 'Next week')}
            </button>
          )}
        </div>
      )}
    </footer>
  )
}
