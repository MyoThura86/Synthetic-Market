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

// Made-up names. Not the respondents' names. Full names, the way someone is introduced.
const WOMEN = [
  'Hnin Ei', 'Su Myat', 'Thidar Win', 'May Thu', 'Khin Zar Chi', 'Phyu Phyu Win', 'Sandar Oo', 'Myat Noe',
  'Ei Mon', 'Wai Hnin', 'Yoon Lae', 'Nandar Aye', 'Thinzar Soe', 'Cherry Htet', 'Zin Mar Aye', 'Moe Thida',
  'Shwe Yi', 'Aye Myat', 'Hla Hnin', 'Nwe Nwe Oo', 'Su Hlaing', 'Hnin Wai', 'Thazin Oo', 'Ei Phyu',
  'Khin Myo', 'May Myat Noe', 'Phyo Ei', 'Wutt Yi', 'Yamin Htet', 'Theingi Soe', 'Nu Yin', 'Htet Htet Oo',
  'San Yu', 'Pwint Phyu', 'Nilar Win', 'Kyi Pyar', 'Su Mon', 'Pan Ei', 'Hsu Myat', 'Yadanar Win',
  'Shin Thant', 'Nay Chi', 'Su Yati', 'Hnin Si', 'Lae Lae Win', 'Myint Myat', 'Khin Thiri', 'Su Wai',
  'Thuzar', 'Mya Thida', 'Phyu Sin', 'Aye Chan', 'Hnin Pwint', 'Su Yadana', 'Ei Thandar', 'May Zin Oo',
  'Khin Su', 'Wai Phyo', 'Nwe Zin', 'Thiri Aye',
]
const MEN = [
  'Aung Kyaw', 'Zaw Win Htut', 'Myint Oo', 'Kyaw Zin', 'Min Thu', 'Naing Lin', 'Htet Aung', 'Soe Paing',
  'Ye Htut', 'Lin Htet', 'Than Zaw', 'Hein Htet', 'Thura Aung', 'Pyae Sone', 'Wai Yan', 'Win Htut',
  'Aung Min Khant', 'Kyaw Swar', 'Zaw Myo', 'Soe Thiha', 'Min Khant', 'Ye Min', 'Naing Oo', 'Phyo Wai',
  'Kaung Htet', 'Si Thu', 'Aung Myat', 'Zin Ko', 'Htoo Aung', 'Myo Min', 'Tin Maung', 'Han Htet',
  'Okkar Win', 'Thiha Aung', 'Sithu', 'Moe Zaw', 'Khant Min', 'Nay Lin', 'Tun Naing', 'Bo Min',
  'Aung Pyae', 'Kyaw Thet', 'Zaw Htet', 'Ye Naing', 'Soe Min', 'Htet Myat', 'Wai Phyo', 'Min Zaw',
  'Aung Soe', 'Kyaw Min', 'Thant Zin', 'Paing Soe', 'Hein Min', 'Yan Naing', 'Myat Thu', 'Kyaw Zin Oo',
  'Soe Hlaing', 'Aung Thura', 'Zaw Lin', 'Min Ye',
]
const NEUTRAL = [
  'Nay Chi Oo', 'Thet Htar', 'Hsu Myat Noe', 'Yadanar', 'Shin Thant', 'Pan Ei', 'Linn Lett', 'Khant Si',
  'Su Yati', 'Noe Noe Win', 'Thant Ei', 'Myat Hsu', 'Yoon Thiri', 'Pyae Pyae', 'Shine Htet',
]

export function jobLabel(occupation: string, lang: 'my' | 'en', gender?: Person['gender']) {
  if (occupation === 'student' && lang === 'my' && gender === 'F') return 'ကျောင်းသူ'
  const labels: Record<string, [string, string]> = {
    student: ['ကျောင်းသား', 'student'],
    office_worker: ['ရုံးဝန်ထမ်း', 'office'],
    daily_wage: ['နေ့စား', 'daily wage'],
    shop_owner: ['ဆိုင်ရှင်', 'shop owner'],
    freelancer: ['လွတ်လပ်', 'freelance'],
  }
  const pair = labels[occupation]
  if (!pair) return occupation.replaceAll('_', ' ')
  return lang === 'my' ? pair[0] : pair[1]
}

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

function titled(gender: Person['gender'], age: number, given: string) {
  const title = gender === 'F' ? (age >= 30 ? 'Daw' : 'Ma') : gender === 'M' ? (age >= 35 ? 'U' : 'Ko') : ''
  return title ? `${title} ${given}` : given
}

function nameQueues(rng: () => number) {
  return { F: shuffle(rng, WOMEN), M: shuffle(rng, MEN), other: shuffle(rng, NEUTRAL) }
}

function nameFor(queues: ReturnType<typeof nameQueues>, gender: Person['gender'], age: number, used: Set<string>) {
  const queue = queues[gender]
  while (queue.length > 0) {
    const name = titled(gender, age, queue.shift() ?? '')
    if (!name || used.has(name)) continue
    used.add(name)
    return name
  }
  const spare = titled(gender, age, `Guest ${used.size + 1}`)
  used.add(spare)
  return spare
}

export function createPeople(count = AGENT_COUNT): Person[] {
  const rng = mulberry32(2026)
  const used = new Set<string>()
  const queues = nameQueues(rng)
  const chosen = stratifiedPick(rng, count)

  const people = chosen.map((profile, index): Person => {
    const group = groupOf(profile.occupation)
    const gender = genderOf(profile.gender)
    const home = homeFor(rng, group)
    return {
      id: `p${index + 1}`,
      sid: profile.sid,
      name: nameFor(queues, gender, profile.age, used),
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

  // Story hero: a real female student profile, introduced as Ma Hnin Ei. Her numbers stay her own.
  const hero = people.find((person) => person.group === 'student' && person.gender === 'F')
  if (hero) {
    used.delete(hero.name)
    const clash = people.find((person) => person !== hero && person.name === 'Ma Hnin Ei')
    if (clash) clash.name = nameFor(queues, clash.gender, clash.age, used)
    hero.name = 'Ma Hnin Ei'
    used.add(hero.name)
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
