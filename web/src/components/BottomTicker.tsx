import { useSimulation } from '../state/SimulationContext'

export function BottomTicker() {
  const { beat, day } = useSimulation()
  const founderVisits = beat.visitsByShop.bubble_lab ?? 0

  return (
    <footer className="ticker">
      <div className="kpi">
        <span className="kpi-label">Day</span>
        <strong>{day}/30</strong>
      </div>
      <div className="kpi">
        <span className="kpi-label">Your cups sold</span>
        <strong>{beat.salesToday}</strong>
      </div>
      <div className="kpi">
        <span className="kpi-label">Visits to Bubble Lab</span>
        <strong>{founderVisits}</strong>
      </div>
      <div className="kpi">
        <span className="kpi-label">Aware</span>
        <strong>{beat.awarePct}%</strong>
      </div>
      <div className="kpi">
        <span className="kpi-label">WOM +/−</span>
        <strong>
          +{beat.womPositive} / −{beat.womNegative}
        </strong>
      </div>
      <div className="kpi">
        <span className="kpi-label">Running P/L</span>
        <strong className={beat.profitRunning >= 0 ? 'pos' : 'neg'}>
          {beat.profitRunning.toLocaleString()} Ks
        </strong>
      </div>
    </footer>
  )
}
