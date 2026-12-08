import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { YOUR_SHOP, choicePlaces } from '../demo/places'
import { createPeople } from '../demo/people'
import type { BrainStatus, ChoiceKey, FeedLine, Person, Power } from '../demo/types'
import { decide, fetchStatus, localDecide, reasonFor } from '../sim/client'
import {
  SLOTS,
  buildState,
  clockLabel,
  hashUnit,
  pointOnPath,
  wanderPath,
  questionsFor,
  openToNewShops,
  sampleChoice,
  slotTitle,
} from '../sim/format'

export type ScreenName = 'landing' | 'login' | 'signup' | 'studio'
export type PanelName = 'sim' | 'results' | 'whatif' | 'interview' | 'evidence' | 'simresults' | 'insights' | 'advisor' | 'projects' | 'settings' | 'profile'
export type RunKind = 'live' | 'prerun'

interface SimulationContextValue {
  people: Person[]
  minute: number
  playing: boolean
  speed: 1 | 5 | 20
  price: number
  power: Power
  status: BrainStatus
  deciding: string | null
  feed: FeedLine[]
  selectedId: string | null
  cups: number
  revenue: number
  done: boolean
  lang: 'my' | 'en'
  screen: ScreenName
  panel: PanelName
  run: RunKind
  shop: { lat: number; lng: number }
  placing: boolean
  follow: boolean
  highlight: ChoiceKey | null
  profile: { name: string; role: string }
  go: (screen: ScreenName) => void
  setProfile: (profile: { name: string; role: string }) => void
  setPanel: (panel: PanelName) => void
  setLang: (lang: 'my' | 'en') => void
  startDay: () => void
  begin: (kind: RunKind) => void
  togglePlay: () => void
  setSpeed: (speed: 1 | 5 | 20) => void
  setPrice: (price: number) => void
  setPower: (power: Power) => void
  setShop: (lat: number, lng: number) => void
  setPlacing: (placing: boolean) => void
  setFollow: (follow: boolean) => void
  setHighlight: (choice: ChoiceKey | null) => void
  selectPerson: (id: string | null) => void
}

const SimulationContext = createContext<SimulationContextValue | null>(null)

export function SimulationProvider({ children }: { children: ReactNode }) {
  const peopleRef = useRef<Person[]>(createPeople())
  const priceRef = useRef(7000)
  const powerRef = useRef<Power>('none')
  const speedRef = useRef<1 | 5 | 20>(1)
  const playingRef = useRef(false)
  const shopRef = useRef(YOUR_SHOP)
  const runRef = useRef<RunKind>('live')
  const ahead = useRef<Map<string, Promise<Awaited<ReturnType<typeof decide>>>>>(new Map())
  const fired = useRef<Set<number>>(new Set())
  const queue = useRef<number[]>([])
  const running = useRef(false)
  const minuteRef = useRef(6 * 60)

  const [motion, setMotion] = useState(0)
  const [minute, setMinute] = useState(6 * 60)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeedState] = useState<1 | 5 | 20>(1)
  const [price, setPriceState] = useState(7000)
  const [power, setPowerState] = useState<Power>('none')
  const [status, setStatus] = useState<BrainStatus>({
    mode: 'fast',
    model: 'fast-brain',
    gpu: false,
    label: 'fast brain',
  })
  const [deciding, setDeciding] = useState<string | null>(null)
  const [feed, setFeed] = useState<FeedLine[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [screen, setScreen] = useState<ScreenName>('landing')
  const [panel, setPanel] = useState<PanelName>('sim')
  const [lang, setLang] = useState<'my' | 'en'>('my')
  const [run, setRun] = useState<RunKind>('live')
  const [shop, setShopState] = useState(YOUR_SHOP)
  const [placing, setPlacing] = useState(false)
  const [follow, setFollow] = useState(false)
  const [highlight, setHighlight] = useState<ChoiceKey | null>(null)
  const [profile, setProfile] = useState({ name: 'Kelvin', role: 'Business Owner' })

  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    let alive = true
    const pull = () => {
      void fetchStatus().then((next) => {
        if (alive) setStatus(next)
      })
    }
    pull()
    const id = window.setInterval(pull, 5000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let walking = false
      let arrived = false
      if (!playingRef.current) {
        raf = requestAnimationFrame(loop)
        return
      }
      for (const person of peopleRef.current) {
        if (person.state !== 'walking') continue
        walking = true
        const pace = (0.22 + hashUnit(`${person.id}:pace`) * 0.72) * (0.85 + speedRef.current * 0.18)
        person.pathT = Math.min(1, person.pathT + dt * pace)
        const pos = pointOnPath(person.path, person.pathT)
        person.lat = pos.lat
        person.lng = pos.lng
        if (person.pathT >= 1) {
          person.state = person.choice === 'home' ? 'home' : 'buying'
          if (person.choice === 'cafe_b') {
            person.visits += 1
            person.memory = 'Came to your shop'
            person.flashUntil = performance.now() + 1100
          }
          arrived = true
        }
      }
      acc += dt
      if (arrived || (walking && acc > 0.12)) {
        acc = 0
        setMotion((value) => value + 1)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setMinute((current) => {
        if (current >= 22 * 60) return current
        const next = Math.min(22 * 60, current + speedRef.current)
        minuteRef.current = next
        for (const slot of SLOTS) {
          if (slot > current && slot <= next && !fired.current.has(slot)) {
            fired.current.add(slot)
            queue.current.push(slot)
          }
        }
        if (next >= 22 * 60) setPlaying(false)
        return next
      })
    }, 80)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => {
    if (queue.current.length === 0 || running.current) return
    running.current = true
    const slot = queue.current.shift()
    if (slot === undefined) {
      running.current = false
      return
    }
    void runSlot(slot).finally(() => {
      running.current = false
      setMotion((value) => value + 1)
    })
  }, [minute, motion])

  async function runSlot(slot: number) {
    const title = slotTitle(slot)
    setDeciding(`${title}: ${peopleRef.current.length} people are deciding…`)
    for (const person of peopleRef.current) person.state = 'deciding'
    setMotion((value) => value + 1)

    const items = peopleRef.current.map((person) => {
      const state = buildState(person, slot)
      const questions = questionsFor(person, slot, priceRef.current, powerRef.current, shopRef.current)
      person.sentState = state
      person.sentQuestions = questions
      return { id: person.id, state, questions }
    })

    const key = `${runRef.current}|${slot}|${priceRef.current}|${powerRef.current}|${shopRef.current.lat.toFixed(4)}`
    const started = performance.now()
    let pending = ahead.current.get(key)
    if (!pending) {
      pending = runRef.current === 'prerun'
        ? Promise.resolve(localDecide(items))
        : decide(slotNameSafe(slot), items)
      ahead.current.set(key, pending)
    }
    const result = await pending
    const wait = 700 - (performance.now() - started)
    if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait))
    const places = choicePlaces(priceRef.current, powerRef.current, shopRef.current)
    const lines: FeedLine[] = []

    for (const answer of result.answers) {
      const person = peopleRef.current.find((item) => item.id === answer.id)
      if (!person) continue
      const probabilities = openToNewShops(answer.probabilities, `${person.id}-${slot}`)
      const choice = sampleChoice(probabilities, `${person.id}-${slot}`)
      person.choice = choice
      person.probs = probabilities
      person.brain = result.brain
      person.elapsedMs = answer.elapsed_ms
      person.reason = reasonFor(person, choice, slot, powerRef.current)
      const place = places.find((item) => item.optionKey === choice)
      if (!place || choice === 'home') {
        person.state = 'home'
        person.path = []
        person.pathT = 1
      } else {
        person.state = 'walking'
        person.path = wanderPath(person, place, `${person.id}-${slot}`)
        person.pathT = 0
      }
      lines.push({
        id: `${slot}-${person.id}`,
        time: clockLabel(slot),
        text: `${person.name} → ${place && choice !== 'home' ? place.name : 'home'}`,
        yours: choice === 'cafe_b',
      })
    }

    setFeed((current) => [...lines.slice(0, 8), ...current].slice(0, 14))
    setDeciding(null)
    const next = SLOTS.find((item) => item > slot)
    if (next) {
      const nextItems = peopleRef.current.map((person) => ({
        id: person.id,
        state: buildState(person, next),
        questions: questionsFor(person, next, priceRef.current, powerRef.current, shopRef.current),
      }))
      const nextKey = `${runRef.current}|${next}|${priceRef.current}|${powerRef.current}|${shopRef.current.lat.toFixed(4)}`
      if (!ahead.current.has(nextKey)) {
        ahead.current.set(
          nextKey,
          runRef.current === 'prerun'
            ? Promise.resolve(localDecide(nextItems))
            : decide(slotNameSafe(next), nextItems),
        )
      }
    }
  }

  const cups = peopleRef.current.reduce((sum, person) => sum + person.visits, 0)

  const value = useMemo<SimulationContextValue>(
    () => ({
      people: peopleRef.current,
      minute,
      playing,
      speed,
      price,
      power,
      status,
      deciding,
      feed,
      selectedId,
      cups,
      revenue: cups * price,
      done: minute >= 22 * 60,
      lang,
      screen,
      panel,
      run,
      shop,
      placing,
      follow,
      highlight,
      profile,
      go: setScreen,
      setProfile,
      setPanel,
      setLang,
      startDay: () => reset(runRef.current),
      begin: (kind) => reset(kind),
      togglePlay: () => setPlaying((on) => !on),
      setSpeed: (next) => {
        speedRef.current = next
        setSpeedState(next)
      },
      setPrice: (next) => {
        priceRef.current = next
        setPriceState(next)
      },
      setPower: (next) => {
        powerRef.current = next
        setPowerState(next)
      },
      setShop: (lat, lng) => {
        const next = { lat, lng }
        shopRef.current = next
        setShopState(next)
        setPlacing(false)
      },
      setPlacing,
      setFollow,
      setHighlight,
      selectPerson: (id) => {
        setSelectedId(id)
        if (!id) setFollow(false)
      },
    }),
    [minute, playing, speed, price, power, status, deciding, feed, selectedId, cups, screen, panel, lang, run, shop, placing, follow, highlight, motion, profile],
  )

  function reset(kind: RunKind) {
    runRef.current = kind
    setRun(kind)
    ahead.current.clear()
    peopleRef.current = createPeople()
    fired.current = new Set()
    queue.current = []
    running.current = false
    minuteRef.current = 6 * 60
    setMinute(6 * 60)
    setFeed([])
    setSelectedId(null)
    setFollow(false)
    setHighlight(null)
    setDeciding(null)
    setMotion((value) => value + 1)
    setPlaying(true)
    setPanel('sim')
    setScreen('studio')
  }

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
}

function slotNameSafe(slot: number) {
  if (slot < 11 * 60) return 'morning'
  if (slot < 14 * 60) return 'lunch'
  if (slot < 17 * 60) return 'afternoon'
  return 'evening'
}

export function useSimulation() {
  const ctx = useContext(SimulationContext)
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider')
  return ctx
}

export type { ChoiceKey }
