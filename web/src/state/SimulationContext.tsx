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
import { PRICE_MAX, PRICE_MIN, type BrainStatus, type ChoiceKey, type FeedLine, type Person, type Power } from '../demo/types'
import { decide, fetchStatus, localDecide, outingFor, reasonFor } from '../sim/client'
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
export type PanelName = 'sim' | 'results' | 'whatif' | 'interview' | 'evidence' | 'simresults' | 'insights' | 'advisor' | 'projects' | 'settings'
export type RunKind = 'live' | 'prerun'

interface SimulationContextValue {
  people: Person[]
  minute: number
  playing: boolean
  speed: 3 | 5 | 20
  price: number
  power: Power
  status: BrainStatus
  deciding: string | null
  feed: FeedLine[]
  selectedId: string | null
  cups: number
  revenue: number
  done: boolean
  limit: number
  monthDone: boolean
  lang: 'my' | 'en'
  screen: ScreenName
  panel: PanelName
  run: RunKind
  shop: { lat: number; lng: number }
  placing: boolean
  follow: boolean
  highlight: ChoiceKey | null
  day: number
  go: (screen: ScreenName) => void
  setPanel: (panel: PanelName) => void
  askReturn: PanelName
  setAskReturn: (panel: PanelName) => void
  setLang: (lang: 'my' | 'en') => void
  startDay: () => void
  continueWeek: () => void
  begin: (kind: RunKind) => void
  togglePlay: () => void
  setSpeed: (speed: 3 | 5 | 20) => void
  setPrice: (price: number) => void
  setPower: (power: Power) => void
  setShop: (lat: number, lng: number) => void
  setPlacing: (placing: boolean) => void
  setFollow: (follow: boolean) => void
  setHighlight: (choice: ChoiceKey | null) => void
  selectPerson: (id: string | null) => void
}

const SimulationContext = createContext<SimulationContextValue | null>(null)
const WEEK = 7
const MONTH = 28

export function SimulationProvider({ children }: { children: ReactNode }) {
  const peopleRef = useRef<Person[]>(createPeople())
  const priceRef = useRef(7000)
  const powerRef = useRef<Power>('none')
  const speedRef = useRef<3 | 5 | 20>(3)
  const playingRef = useRef(false)
  const shopRef = useRef(YOUR_SHOP)
  const runRef = useRef<RunKind>('live')
  const ahead = useRef<Map<string, Promise<Awaited<ReturnType<typeof decide>>>>>(new Map())
  const fired = useRef<Set<string>>(new Set())
  const queue = useRef<Array<{ day: number; slot: number }>>([])
  const running = useRef(false)
  const minuteRef = useRef(6 * 60)
  const dayRef = useRef(1)
  const limitRef = useRef(WEEK)
  const [limit, setLimit] = useState(WEEK)

  const [motion, setMotion] = useState(0)
  const [minute, setMinute] = useState(6 * 60)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeedState] = useState<3 | 5 | 20>(3)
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
  const [askReturn, setAskReturn] = useState<PanelName>('sim')
  const [lang, setLang] = useState<'my' | 'en'>('my')
  const [run, setRun] = useState<RunKind>('live')
  const [shop, setShopState] = useState(YOUR_SHOP)
  const [placing, setPlacing] = useState(false)
  const [follow, setFollow] = useState(false)
  const [highlight, setHighlight] = useState<ChoiceKey | null>(null)
  const [day, setDay] = useState(1)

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
          if (person.pendingCups > 0) person.flashUntil = performance.now() + 1100
          person.visits += person.pendingCups
          person.spentYours += person.pendingSpend
          person.pendingCups = 0
          person.pendingSpend = 0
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
        const today = dayRef.current
        const stop = limitRef.current
        if (today > stop) {
          dayRef.current = stop
          setDay(stop)
          setPlaying(false)
          return 22 * 60
        }
        if (today >= stop && current >= 22 * 60) return current
        const step = Math.min(22 * 60, current + speedRef.current)
        for (const slot of SLOTS) {
          const key = `${today}:${slot}`
          if (slot > current && slot <= step && !fired.current.has(key)) {
            fired.current.add(key)
            queue.current.push({ day: today, slot })
          }
        }
        if (step >= 22 * 60 && today >= stop) {
          minuteRef.current = 22 * 60
          dayRef.current = stop
          setDay(stop)
          setPlaying(false)
          return 22 * 60
        }
        if (step >= 22 * 60) {
          const nextDay = Math.min(stop, today + 1)
          dayRef.current = nextDay
          setDay(nextDay)
          for (const person of peopleRef.current) {
            person.visits += person.pendingCups
            person.spentYours += person.pendingSpend
            person.pendingCups = 0
            person.pendingSpend = 0
            person.lat = person.home.lat
            person.lng = person.home.lng
            person.state = 'home'
            person.path = []
            person.pathT = 1
          }
          minuteRef.current = 6 * 60
          return 6 * 60
        }
        minuteRef.current = step
        return step
      })
    }, 80)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => {
    if (queue.current.length === 0 || running.current) return
    running.current = true
    const job = queue.current.shift()
    if (!job) {
      running.current = false
      return
    }
    void runSlot(job.day, job.slot).finally(() => {
      running.current = false
      setMotion((value) => value + 1)
    })
  }, [minute, motion])

  async function runSlot(dayNum: number, slot: number) {
    const title = slotTitle(slot)
    setDeciding(`Day ${dayNum} · ${title}: ${peopleRef.current.length} people are deciding…`)
    for (const person of peopleRef.current) person.state = 'deciding'
    setMotion((value) => value + 1)

    for (const person of peopleRef.current) {
      if (person.bookedDay === dayNum) continue
      person.wallet = person.baseWallet
      person.memory = ''
      person.outings = 0
      person.bookedDay = dayNum
    }
    const items = peopleRef.current.map((person) => {
      const state = buildState(person, slot, dayNum)
      const questions = questionsFor(person, slot, priceRef.current, powerRef.current, shopRef.current)
      person.sentState = state
      person.sentQuestions = questions
      return { id: person.id, state, questions }
    })

    const key = `${runRef.current}|${dayNum}|${slot}|${priceRef.current}|${powerRef.current}|${shopRef.current.lat.toFixed(4)}`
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
      const probabilities = openToNewShops(answer.probabilities, `${person.id}-d${dayNum}-${slot}`)
      const choice = sampleChoice(probabilities, `${person.id}-d${dayNum}-${slot}`)
      person.choice = choice
      person.picks = { ...person.picks, [choice]: (person.picks?.[choice] ?? 0) + 1 }
      person.probs = probabilities
      person.brain = result.brain
      person.elapsedMs = answer.elapsed_ms
      person.reason = reasonFor(person, choice, slot, powerRef.current)
      const place = places.find((item) => item.optionKey === choice)
      const shopPrice = choice === 'cafe_b' ? priceRef.current : place?.price ?? 0
      // with_friends + spend come from the same model answer as "where".
      const outing = outingFor(person.sentState, choice, shopPrice, answer)
      person.friendsChance = outing.friendsChance
      person.spendChances = outing.spendChances
      person.withFriends = outing.withFriends
      person.spendLevel = outing.spendLevel
      person.wallet = Math.max(0, person.wallet - outing.spent)
      if (choice !== 'home') {
        person.outings += 1
        const paid = outing.spent > 0 ? `spent ${outing.spent}${outing.withFriends ? ', with friends' : ''}` : 'could not pay'
        const note = `${slotNameSafe(slot)}: ${place?.name ?? choice}, ${paid}`
        person.memory = person.memory ? `${person.memory}; ${note}` : note
      }
      if (choice === 'cafe_b') {
        person.pendingCups += outing.cups
        person.pendingSpend += outing.spent
      }
      if (!place || choice === 'home') {
        person.state = 'home'
        person.path = []
        person.pathT = 1
      } else {
        person.state = 'walking'
        person.path = wanderPath(person, place, `${person.id}-d${dayNum}-${slot}`)
        person.pathT = 0
      }
      lines.push({
        id: `${dayNum}-${slot}-${person.id}`,
        time: `D${dayNum} ${clockLabel(slot)}`,
        text: `${person.name} → ${place && choice !== 'home' ? place.name : 'home'}`,
        yours: choice === 'cafe_b',
      })
    }

    setFeed((current) => [...lines.slice(0, 8), ...current].slice(0, 14))
    setDeciding(null)
    const nextSlot = SLOTS.find((item) => item > slot)
    const nextDay = nextSlot ? dayNum : dayNum + 1
    const next = nextSlot ?? (dayNum < limitRef.current ? SLOTS[0] : undefined)
    if (next) {
      const morning = !nextSlot
      const nextItems = peopleRef.current.map((person) => {
        const view = morning
          ? { ...person, wallet: person.baseWallet, memory: '', outings: 0, lat: person.home.lat, lng: person.home.lng }
          : person
        return {
          id: person.id,
          state: buildState(view, next, nextDay),
          questions: questionsFor(view, next, priceRef.current, powerRef.current, shopRef.current),
        }
      })
      const nextKey = `${runRef.current}|${nextDay}|${next}|${priceRef.current}|${powerRef.current}|${shopRef.current.lat.toFixed(4)}`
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

  const cups = peopleRef.current.reduce((sum, person) => sum + person.visits + person.pendingCups, 0)
  const revenue = peopleRef.current.reduce((sum, person) => sum + person.spentYours + person.pendingSpend, 0)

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
      revenue,
      done: day >= limit && minute >= 22 * 60,
      limit,
      monthDone: limit >= MONTH && day >= MONTH && minute >= 22 * 60,
      day,
      lang,
      screen,
      panel,
      run,
      shop,
      placing,
      follow,
      highlight,
      go: setScreen,
      setPanel,
      askReturn,
      setAskReturn,
      setLang,
      startDay: () => reset(runRef.current),
      continueWeek: () => extendWeek(),
      begin: (kind) => reset(kind),
      togglePlay: () => setPlaying((on) => !on),
      setSpeed: (next) => {
        speedRef.current = next
        setSpeedState(next)
      },
      setPrice: (next) => {
        const clamped = Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.round(next / 100) * 100))
        priceRef.current = clamped
        setPriceState(clamped)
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
        reset(runRef.current)
      },
      setPlacing,
      setFollow,
      setHighlight,
      selectPerson: (id) => {
        setSelectedId(id)
        if (!id) setFollow(false)
      },
    }),
    [minute, playing, speed, price, power, status, deciding, feed, selectedId, cups, revenue, screen, panel, lang, run, shop, placing, follow, highlight, motion, day, limit, askReturn],
  )

  function extendWeek() {
    const next = Math.min(MONTH, limitRef.current + WEEK)
    if (next <= limitRef.current) return
    limitRef.current = next
    setLimit(next)
    if (minuteRef.current >= 22 * 60) {
      const nextDay = Math.min(MONTH, dayRef.current + 1)
      dayRef.current = nextDay
      setDay(nextDay)
      minuteRef.current = 6 * 60
      setMinute(6 * 60)
      for (const person of peopleRef.current) {
        person.visits += person.pendingCups
        person.spentYours += person.pendingSpend
        person.pendingCups = 0
        person.pendingSpend = 0
        person.lat = person.home.lat
        person.lng = person.home.lng
        person.state = 'home'
        person.path = []
        person.pathT = 1
      }
    }
    setPlaying(true)
    setPanel('sim')
  }

  function reset(kind: RunKind) {
    runRef.current = kind
    setRun(kind)
    ahead.current.clear()
    peopleRef.current = createPeople()
    fired.current = new Set()
    queue.current = []
    running.current = false
    minuteRef.current = 6 * 60
    dayRef.current = 1
    limitRef.current = WEEK
    setMinute(6 * 60)
    setDay(1)
    setLimit(WEEK)
    setFeed([])
    setSelectedId(null)
    setFollow(false)
    setHighlight(null)
    setDeciding(null)
    setMotion((value) => value + 1)
    setPlaying(false)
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
