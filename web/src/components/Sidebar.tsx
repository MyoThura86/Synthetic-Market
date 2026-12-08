import { useState } from 'react'
import { ChartColumn, Folder, House, LayoutDashboard, PanelLeftClose, PanelLeftOpen, Play, Settings, Sparkles } from 'lucide-react'
import type { PanelName } from '../state/SimulationContext'
import { Logo } from './Logo'
import { useSimulation } from '../state/SimulationContext'

const ITEMS: Array<{ id: PanelName; label: string; icon: typeof House }> = [
  { id: 'sim', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'simresults', label: 'Simulation', icon: Play },
  { id: 'insights', label: 'Data & insights', icon: ChartColumn },
  { id: 'advisor', label: 'AI Advisor', icon: Sparkles },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { panel, setPanel, go, lang } = useSimulation()
  const [open, setOpen] = useState(() => window.matchMedia('(min-width: 981px)').matches)
  const toggleLabel = open
    ? (lang === 'my' ? 'မီနူးပိတ်မယ်' : 'Collapse menu')
    : (lang === 'my' ? 'မီနူးဖွင့်မယ်' : 'Open menu')

  return (
    <aside className={`sidebar ${open ? '' : 'is-collapsed'}`}>
      <div className="side-head">
        <button type="button" className="logo-home" onClick={() => go('landing')}>
          <Logo title="ကူညီ simulator" />
        </button>
        <button type="button" className="side-toggle" aria-expanded={open} aria-label={toggleLabel} title={toggleLabel} onClick={() => setOpen((value) => !value)}>
          {open ? <PanelLeftClose size={18} aria-hidden /> : <PanelLeftOpen size={18} aria-hidden />}
        </button>
      </div>
      <nav className="side-nav" aria-label="Studio">
        <button type="button" className="nav-item" title="Landing" onClick={() => go('landing')}>
          <House size={18} aria-hidden />
          <span className="nav-label">Landing</span>
        </button>
        {ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              className={`nav-item ${panel === item.id ? 'active' : ''}`}
              onClick={() => setPanel(item.id)}
            >
              <Icon size={18} aria-hidden />
              <span className="nav-label">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
