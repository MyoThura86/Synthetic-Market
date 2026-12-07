import type { Person } from './types'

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

const WOMEN = ['Hnin', 'Thida', 'Su', 'Ei', 'May', 'Khin', 'Wai', 'Phyu', 'Yoon', 'Nandar', 'Hla', 'Thin', 'Sandi', 'Myat', 'Cherry']
const MEN = ['Zaw', 'Myint', 'Aung', 'Kyaw', 'Min', 'Tun', 'Naing', 'Htet', 'Soe', 'Win', 'Bo', 'Ye', 'Lin', 'Than', 'Ko Ko']

function pick<T>(rng: () => number, list: T[]): T {
  return list[Math.floor(rng() * list.length)]
}

function between(rng: () => number, min: number, max: number) {
  return min + rng() * (max - min)
}

export function createPeople(): Person[] {
  const rng = mulberry32(2026)
  const people: Person[] = []
  const groups: Array<Person['group']> = [
    ...Array(27).fill('student'),
    ...Array(15).fill('worker'),
    ...Array(12).fill('resident'),
    ...Array(6).fill('daily'),
  ]

  groups.forEach((group, index) => {
    const gender: 'F' | 'M' = rng() < 0.52 ? 'F' : 'M'
    const given = gender === 'F' ? pick(rng, WOMEN) : pick(rng, MEN)
    const age = group === 'student' ? 19 + Math.floor(rng() * 6) : 24 + Math.floor(rng() * 20)
    const title = gender === 'F' ? (age >= 30 ? 'Daw' : 'Ma') : age >= 35 ? 'U' : 'Ko'
    const home = homeFor(rng, group)
    const student = group === 'student'
    const person: Person = {
      id: `p${index + 1}`,
      name: `${title} ${given}`,
      age,
      gender,
      occupation: group === 'student' ? 'student' : group === 'worker' ? 'office_worker' : group === 'daily' ? 'daily_wage' : 'resident',
      group,
      incomeType: student ? 'parent_allowance' : group === 'daily' ? 'daily_wage' : 'monthly_salary',
      monthlyIncome: student ? 120000 + Math.floor(rng() * 80000) : group === 'daily' ? 180000 : 350000 + Math.floor(rng() * 250000),
      payday: group === 'daily' ? 'daily' : 'end_of_month',
      drinkSpendWeek: student ? 8000 + Math.floor(rng() * 8000) : 15000 + Math.floor(rng() * 20000),
      cafeVisits: Math.floor(rng() * 5),
      teaVisits: 2 + Math.floor(rng() * 6),
      priceSensitivity: 1 + Math.floor(rng() * 5),
      social: 1 + Math.floor(rng() * 5),
      novelty: 1 + Math.floor(rng() * 5),
      needsWifi: student ? 4 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 4),
      needsAircon: 1 + Math.floor(rng() * 5),
      transport: rng() < 0.7 ? 'motorbike' : 'walk',
      township: 'Chan Aye Thar Zan',
      home,
      lat: home.lat,
      lng: home.lng,
      wallet: student ? 6000 + Math.floor(rng() * 9000) : 12000 + Math.floor(rng() * 20000),
      mood: student ? 'tired' : 'ok',
      state: 'home',
      choice: null,
      probs: null,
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
    people.push(person)
  })

  const hnin = people.find((person) => person.group === 'student' && person.gender === 'F')
  if (hnin) {
    hnin.name = 'Ma Hnin'
    hnin.age = 21
    hnin.wallet = 9800
    hnin.mood = 'tired'
  }
  return people
}

function homeFor(rng: () => number, group: Person['group']) {
  if (group === 'student') {
    return { lat: between(rng, 21.9698, 21.9732), lng: between(rng, 96.0895, 96.0965) }
  }
  if (group === 'worker') {
    return { lat: between(rng, 21.9748, 21.9795), lng: between(rng, 96.0955, 96.1005) }
  }
  return { lat: between(rng, 21.9682, 21.9805), lng: between(rng, 96.0872, 96.1002) }
}
