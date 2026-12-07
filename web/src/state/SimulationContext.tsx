import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { agents } from '../demo/agents'
import { businessIdea } from '../demo/map'
import { shops } from '../demo/shops'
import { timeline } from '../demo/timeline'
import type { Agent, DayBeat, Shop } from '../demo/types'

export type Selection =
  | { kind: 'shop'; shop: Shop }
  | { kind: 'agent'; agent: Agent }
  | null

interface SimulationContextValue {
  idea: typeof businessIdea
  shops: Shop[]
  agents: Agent[]
  timeline: DayBeat[]
  day: number
  playing: boolean
  speed: 1 | 5
  beat: DayBeat
  selection: Selection
  followAgentId: number | null
  setDay: (day: number) => void
  togglePlay: () => void
  setSpeed: (speed: 1 | 5) => void
  selectShop: (id: string) => void
  selectAgent: (id: number) => void
  clearSelection: () => void
  setFollowAgentId: (id: number | null) => void
}

const SimulationContext = createContext<SimulationContextValue | null>(null)

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [day, setDay] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<1 | 5>(1)
  const [selection, setSelection] = useState<Selection>(null)
  const [followAgentId, setFollowAgentId] = useState<number | null>(null)

  const beat = timeline[day - 1]

  useEffect(() => {
    if (!playing) return
    const ms = speed === 5 ? 400 : 1200
    const id = window.setInterval(() => {
      setDay((d) => (d >= 30 ? 1 : d + 1))
    }, ms)
    return () => window.clearInterval(id)
  }, [playing, speed])

  const selectShop = useCallback((id: string) => {
    const shop = shops.find((s) => s.id === id)
    if (!shop) return
    setSelection({ kind: 'shop', shop })
    setFollowAgentId(null)
  }, [])

  const selectAgent = useCallback((id: number) => {
    const agent = agents.find((a) => a.id === id)
    if (!agent) return
    setSelection({ kind: 'agent', agent })
    setFollowAgentId(id)
  }, [])

  const value = useMemo<SimulationContextValue>(
    () => ({
      idea: businessIdea,
      shops,
      agents,
      timeline,
      day,
      playing,
      speed,
      beat,
      selection,
      followAgentId,
      setDay,
      togglePlay: () => setPlaying((p) => !p),
      setSpeed,
      selectShop,
      selectAgent,
      clearSelection: () => {
        setSelection(null)
        setFollowAgentId(null)
      },
      setFollowAgentId,
    }),
    [day, playing, speed, beat, selection, followAgentId, selectShop, selectAgent],
  )

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
}

export function useSimulation() {
  const ctx = useContext(SimulationContext)
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider')
  return ctx
}
