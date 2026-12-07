import type { PanelName } from '../state/SimulationContext'
import { useSimulation } from '../state/SimulationContext'

const ITEMS: Array<{ id: PanelName; label: string }> = [
  { id: 'sim', label: 'Dashboard' },
  { id: 'results', label: 'Results' },
  { id: 'whatif', label: 'What-if' },
  { id: 'interview', label: 'Ask someone' },
  { id: 'evidence', label: 'Evidence' },
]

export function Sidebar() {
  const { panel, setPanel, startDay, togglePlay, playing } = useSimulation()

  return (
    <aside className="sidebar">
      <div className="logo light">
        <span className="logo-mark">☕</span>
        <span>
          ကူညီ
          <small>Coffee Shop Simulator</small>
        </span>
      </div>
      <nav className="side-nav">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${panel === item.id ? 'active' : ''}`}
            onClick={() => setPanel(item.id)}
          >
            {item.label}
          </button>
        ))}
        <button type="button" className="nav-item" onClick={togglePlay}>
          {playing ? 'Pause the day' : 'Run simulation'}
        </button>
      </nav>
      <button type="button" className="btn yellow block" onClick={startDay}>
        New simulation
      </button>
      <div className="side-user">
        <span className="avatar">D</span>
        <span>
          Demo owner
          <small>not a real account</small>
        </span>
      </div>
    </aside>
  )
}
