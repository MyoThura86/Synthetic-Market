import type { PanelName } from '../state/SimulationContext'
import { Logo } from './Logo'
import { useSimulation } from '../state/SimulationContext'

const ITEMS: Array<{ id: PanelName; label: string }> = [
  { id: 'sim', label: 'Dashboard' },
  { id: 'simresults', label: 'Simulation' },
  { id: 'insights', label: 'Data & insights' },
  { id: 'advisor', label: 'AI Advisor' },
  { id: 'projects', label: 'Projects' },
  { id: 'settings', label: 'Settings' },
]

export function Sidebar() {
  const { panel, setPanel, go, profile } = useSimulation()
  const initial = profile.name.trim().charAt(0).toUpperCase() || 'K'

  return (
    <aside className="sidebar">
      <button type="button" className="logo-home" onClick={() => go('landing')}>
        <Logo light title="Mandalay Coffee" />
      </button>
      <nav className="side-nav">
        <button type="button" className="nav-item" onClick={() => go('landing')}>
          Landing
        </button>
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
      </nav>
      <button type="button" className="side-user" onClick={() => setPanel('profile')}>
        <span className="avatar">{initial}</span>
        <span>
          {profile.name}
          <small>{profile.role}</small>
        </span>
      </button>
    </aside>
  )
}
