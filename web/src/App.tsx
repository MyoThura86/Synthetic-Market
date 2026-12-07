import { BottomTicker } from './components/BottomTicker'
import { MapStage } from './components/MapStage'
import { SideDrawer } from './components/SideDrawer'
import { TopBar } from './components/TopBar'
import { SimulationProvider } from './state/SimulationContext'
import './App.css'

function App() {
  return (
    <SimulationProvider>
      <div className="app-shell">
        <TopBar />
        <div className="main-row">
          <MapStage />
          <SideDrawer />
        </div>
        <BottomTicker />
      </div>
    </SimulationProvider>
  )
}

export default App
