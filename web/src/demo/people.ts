import type { Person } from './types'
import surveyProfiles from './survey-people.json'

/**
 * Agents are built from real survey respondents (web/src/demo/survey-people.json,
 * made by web/scripts/build_people.py from the training file).
 * Every trait the model reads (age, gender, job, township, income, habits, transport)
 * is the respondent's own answer. The wallet is the median wallet of their 12 scenarios.
 * Only the name and the home point on the map are made up.
 */

/** How many agents walk on the map (Qwen answers this many per decision time). */
export const AGENT_COUNT = 60

interface SurveyProfile {
  sid: string
  age: number
  gender: string
  occupation: string
  township: string
  incomeType: string
  monthlyIncome: number
  payday: string
  drinkSpendWeek: number
  cafeVisits: number
  teaVisits: number
  priceSensitivity: number
  social: number
  novelty: number
  needsWifi: number
  needsAircon: number
  transport: string
  wallet: number
  cleaned: string[]
}

const PROFILES = surveyProfiles as SurveyProfile[]

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Made-up names. Not the respondents' names.
const WOMEN = ['Hnin', 'Thida', 'Su', 'Ei', 'May', 'Khin', 'Wai', 'Phyu', 'Yoon', 'Nandar', 'Hla', 'Thin', 'Sandi', 'Myat', 'Cherry', 'Nwe', 'Zin', 'Moe', 'Shwe', 'Aye']
const MEN = ['Zaw', 'Myint', 'Aung', 'Kyaw', 'Min', 'Tun', 'Naing', 'Htet', 'Soe', 'Win', 'Bo', 'Ye', 'Lin', 'Than', 'Ko Ko', 'Hein', 'Thura', 'Pyae', 'Nyi', 'Wai Yan']
const NEUTRAL = ['Nay Chi', 'Thet', 'Hsu', 'Yadanar', 'Shin', 'Pan', 'Linn', 'Khant']

function groupOf(occupation: string): Person['group'] {
  if (occupation === 'student') return 'student'
  if (occupation === 'office_worker') return 'worker'
  if (occupation === 'daily_wage') return 'daily'
  if (occupation === 'shop_owner') return 'shop_owner'
  return 'freelancer'
}

function genderOf(raw: string): Person['gender'] {
  if (raw === 'F' || raw === 'M') return raw
  return 'other'
}

function shuffle<T>(rng: () => number, list: T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Pick `count` profiles, keeping the survey's job mix (largest-remainder rounding). */
function stratifiedPick(rng: () => number, count: number): SurveyProfile[] {
  const byJob = new Map<string, SurveyProfile[]>()
  for (const profile of PROFILES) {
    const list = byJob.get(profile.occupation) ?? []
    list.push(profile)
    byJob.set(profile.occupation, list)
  }
  const total = PROFILES.length
  const want = Math.min(count, total)
  const quotas = [...byJob.entries()].map(([job, list]) => {
    const exact = (list.length / total) * want
    return { job, list: shuffle(rng, list), take: Math.floor(exact), rest: exact - Math.floor(exact) }
  })
  let left = want - quotas.reduce((sum, q) => sum + q.take, 0)
  for (const q of [...quotas].sort((a, b) => b.rest - a.rest)) {
    if (left <= 0) break
    q.take += 1
    left -= 1
  }
  return quotas.flatMap((q) => q.list.slice(0, q.take))
}

function nameFor(rng: () => number, gender: Person['gender'], age: number, used: Set<string>) {
  const list = gender === 'F' ? WOMEN : gender === 'M' ? MEN : NEUTRAL
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const given = list[Math.floor(rng() * list.length)]
    const title = gender === 'F' ? (age >= 30 ? 'Daw' : 'Ma') : gender === 'M' ? (age >= 35 ? 'U' : 'Ko') : ''
    const name = title ? `${title} ${given}` : given
    if (!used.has(name)) {
      used.add(name)
      return name
    }
  }
  const fallback = `${list[0]} ${used.size + 1}`
  used.add(fallback)
  return fallback
}

export function createPeople(count = AGENT_COUNT): Person[] {
  const rng = mulberry32(2026)
  const used = new Set<string>()
  const chosen = stratifiedPick(rng, count)

  const people = chosen.map((profile, index): Person => {
    const group = groupOf(profile.occupation)
    const gender = genderOf(profile.gender)
    const home = homeFor(rng, group)
    return {
      id: `p${index + 1}`,
      sid: profile.sid,
      name: nameFor(rng, gender, profile.age, used),
      age: profile.age,
      gender,
      occupation: profile.occupation,
      group,
      incomeType: profile.incomeType,
      monthlyIncome: profile.monthlyIncome,
      payday: profile.payday,
      drinkSpendWeek: profile.drinkSpendWeek,
      cafeVisits: profile.cafeVisits,
      teaVisits: profile.teaVisits,
      priceSensitivity: profile.priceSensitivity,
      social: profile.social,
      novelty: profile.novelty,
      needsWifi: profile.needsWifi,
      needsAircon: profile.needsAircon,
      transport: profile.transport,
      township: profile.township,
      home,
      lat: home.lat,
      lng: home.lng,
      wallet: profile.wallet,
      baseWallet: profile.wallet,
      okayPrice: Math.min(profile.wallet, 2500) * 2,
      outings: 0,
      spentYours: 0,
      pendingCups: 0,
      pendingSpend: 0,
      bookedDay: 0,
      picks: {},
      mood: group === 'student' ? 'tired' : 'ok',
      state: 'home',
      choice: null,
      probs: null,
      friendsChance: null,
      spendChances: null,
      withFriends: false,
      spendLevel: 0,
      brain: null,
      reason: '',
      sentState: '',
      sentQuestions: '',
      elapsedMs: null,
      path: [],
      pathT: 0,
      visits: 0,
      memory: '',
      flashUntil: 0,
    }
  })

  // Story hero: a real female student profile, renamed "Ma Hnin". Her numbers stay her own.
  const hero = people.find((person) => person.group === 'student' && person.gender === 'F')
  if (hero) {
    used.delete(hero.name)
    const clash = people.find((person) => person !== hero && person.name === 'Ma Hnin')
    if (clash) clash.name = nameFor(rng, clash.gender, clash.age, used)
    hero.name = 'Ma Hnin'
  }
  return people
}

// Home points are still demo: rough zones around the campus until the team marks real hostels/offices.
function homeFor(rng: () => number, group: Person['group']) {
  const between = (min: number, max: number) => min + rng() * (max - min)
  if (group === 'student') {
    return { lat: between(21.9682, 21.9772), lng: between(96.0872, 96.1004) }
  }
  if (group === 'worker') {
    return { lat: between(21.9728, 21.9812), lng: between(96.0878, 96.1012) }
  }
  return { lat: between(21.9676, 21.9816), lng: between(96.0868, 96.1016) }
}
