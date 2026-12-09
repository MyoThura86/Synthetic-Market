import { BottomTicker } from './components/BottomTicker'
import { Evidence } from './components/Evidence'
import { Interview } from './components/Interview'
import { Landing } from './components/Landing'
import { AdvisorPage, InsightsPage, ProjectsPage, ResultsPage, SettingsPage } from './components/TemplatePages'
import { MapStage } from './components/MapStage'
import { QuickSim } from './components/QuickSim'
import { Results } from './components/Results'
import { Sidebar } from './components/Sidebar'
import { StatRow } from './components/StatRow'
import { TopBar } from './components/TopBar'
import { WhatIf } from './components/WhatIf'
import { SimulationProvider, useSimulation } from './state/SimulationContext'
import './App.css'

function Feature() {
  const { panel } = useSimulation()
  if (panel === 'results') return <Results />
  if (panel === 'whatif') return <WhatIf />
  if (panel === 'interview') return <Interview />
  if (panel === 'evidence') return <Evidence />
  return null
}

function Shell() {
  const { screen, panel, setPanel, lang } = useSimulation()
  if (screen === 'landing') return <Landing />

  const fullPage = panel !== 'sim' && panel !== 'results' && panel !== 'whatif' && panel !== 'interview' && panel !== 'evidence'

  return (
    <div className="studio">
      <Sidebar />
      <div className="studio-main">
        {fullPage ? (
          <div className="template-wrap">
            {panel === 'settings' && <SettingsPage />}
            {panel === 'advisor' && <AdvisorPage />}
            {panel === 'simresults' && <ResultsPage />}
            {panel === 'insights' && <InsightsPage />}
            {panel === 'projects' && <ProjectsPage />}
          </div>
        ) : (
          <>
            <div className="dash-strip">
              <TopBar />
              <StatRow />
            </div>
            <div className="stage-row">
              <MapStage />
              {panel === 'sim' ? <QuickSim /> : (
                <aside className="quick feature">
                  <header>
                    <span>
                      {panel === 'results' && 'အပတ်စဉ်အစီရင်ခံစာ · Weekly report'}
                      {panel === 'whatif' && 'What-if'}
                      {panel === 'interview' && 'Ask someone'}
                      {panel === 'evidence' && 'Evidence'}
                    </span>
                    {panel === 'results' && (
                      <button type="button" className="feature-exit" onClick={() => setPanel('sim')}>
                        {lang === 'my' ? 'ပိတ်မယ်' : 'Close'}
                      </button>
                    )}
                  </header>
                  <div className="quick-body">
                    <Feature />
                  </div>
                </aside>
              )}
            </div>
            <BottomTicker />
          </>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <SimulationProvider>
      <Shell />
    </SimulationProvider>
  )
}
