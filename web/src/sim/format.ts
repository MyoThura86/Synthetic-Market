import { choicePlaces } from '../demo/places'
import type { ChoiceKey, Person, Place, Power } from '../demo/types'

export const SLOTS = [7 * 60 + 30, 12 * 60 + 30, 15 * 60, 18 * 60 + 30]

export function clockLabel(minute: number) {
  const h = Math.floor(minute / 60)
  const m = minute % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function slotName(minute: number) {
  if (minute < 11 * 60) return 'morning'
  if (minute < 14 * 60) return 'lunch'
  if (minute < 17 * 60) return 'afternoon'
  return 'evening'
}

export function slotTitle(minute: number) {
  const name = slotName(minute)
  if (name === 'morning') return 'Before class'
  if (name === 'lunch') return 'Lunch'
  if (name === 'afternoon') return 'After class'
  return 'Evening'
}

export function meters(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371000
  const dLat = ((bLat - aLat) * Math.PI) / 180
  const dLng = ((bLng - aLng) * Math.PI) / 180
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(s)))
}

function features(place: Place) {
  const parts: string[] = []
  if (place.power === 'generator' || place.power === 'solar') parts.push('generator')
  if (place.wifi) parts.push('wifi')
  if (place.aircon) parts.push('aircon')
  return parts.length ? parts.join(', ') : 'no special features'
}

function typeLabel(key: ChoiceKey) {
  if (key === 'premium_cafe') return 'Premium coffee shop'
  if (key === 'cafe_b') return 'Coffee shop'
  if (key === 'tea_shop') return 'Tea shop'
  if (key === 'bubble_tea') return 'Bubble tea'
  return 'Home'
}

export function describeOption(key: ChoiceKey, place: Place | undefined, person: Person) {
  if (key === 'home' || !place) return 'Stay home and spend nothing.'
  const dist = meters(person.lat, person.lng, place.lat, place.lng)
  return `${typeLabel(key)}: ${place.price} Ks, ${dist} m away, has ${features(place)}.`
}

export function buildState(person: Person, minute: number) {
  const powerCut = minute >= 18 * 60 && minute < 21 * 60 ? 'now' : 'none'
  const profile =
    `Profile: ${person.age}-year-old ${person.gender} ${person.occupation} in ${person.township}. ` +
    `${person.incomeType} ${person.monthlyIncome} Ks per month, paid ${person.payday}. ` +
    `Spends about ${person.drinkSpendWeek} Ks a week on drinks; ` +
    `visits cafés ${person.cafeVisits} times and tea shops ${person.teaVisits} times a week. ` +
    `Price sensitivity ${person.priceSensitivity}/5, social ${person.social}/5, ` +
    `likes new places ${person.novelty}/5, ` +
    `wifi importance ${person.needsWifi}/5, aircon importance ${person.needsAircon}/5. ` +
    `Travels by ${person.transport}.`
  const situation =
    `Situation: Day 27 of the month, ${slotName(minute)}. ` +
    `Wallet: ${person.wallet} Ks. Sunny/rain: sunny. ` +
    `Power cut: ${powerCut}. ` +
    `Social event: none. ` +
    `Exam week: ${person.group === 'student' ? 'True' : 'False'}.`
  return `${profile}\n${situation}`
}

export function buildQuestions(person: Person, price: number, power: Power, at?: { lat: number; lng: number }) {
  const options = choicePlaces(price, power, at)
  const criteria: Record<string, string> = {}
  const keys: ChoiceKey[] = ['premium_cafe', 'cafe_b', 'tea_shop', 'bubble_tea', 'home']
  for (const key of keys) {
    const place = options.find((item) => item.optionKey === key)
    criteria[key] = describeOption(key, place, person)
  }
  return JSON.stringify({
    where: {
      type: 'choice',
      instructions: 'Where does this person go this morning?',
      criteria,
    },
    with_friends: {
      type: 'noul',
      instructions: 'This person goes with friends.',
      criteria: {
        true: 'Goes with one or more friends.',
        false: 'Goes alone or stays home alone.',
      },
    },
    spend: {
      type: 'score',
      instructions: 'How much does this person spend on this outing?',
      criteria: ['nothing', 'under 5,000 Ks', '5,000 to 10,000 Ks', 'over 10,000 Ks'],
    },
  })
}

export function questionsFor(person: Person, minute: number, price: number, power: Power, at?: { lat: number; lng: number }) {
  const raw = buildQuestions(person, price, power, at)
  const parsed = JSON.parse(raw) as { where: { instructions: string } }
  parsed.where.instructions = `Where does this person go this ${slotName(minute)}?`
  return JSON.stringify(parsed)
}

export function lPath(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  return [
    { lat: from.lat, lng: from.lng },
    { lat: from.lat, lng: to.lng },
    { lat: to.lat, lng: to.lng },
  ]
}

export function pointOnPath(path: Array<{ lat: number; lng: number }>, t: number) {
  if (path.length < 2) return path[0] ?? { lat: 0, lng: 0 }
  const seg = t < 0.5 ? 0 : 1
  const u = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5
  const a = path[seg]
  const b = path[seg + 1] ?? a
  return { lat: a.lat + (b.lat - a.lat) * u, lng: a.lng + (b.lng - a.lng) * u }
}

export function hashUnit(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967296
}

export function sampleChoice(probs: Partial<Record<ChoiceKey, number>>, seed: string): ChoiceKey {
  const entries = Object.entries(probs) as Array<[ChoiceKey, number]>
  const total = entries.reduce((sum, [, value]) => sum + value, 0) || 1
  let cursor = hashUnit(seed) * total
  for (const [key, value] of entries) {
    cursor -= value
    if (cursor <= 0) return key
  }
  return entries[entries.length - 1]?.[0] ?? 'home'
}
