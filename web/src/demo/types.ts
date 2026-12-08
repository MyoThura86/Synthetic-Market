export type ChoiceKey = 'home' | 'tea_shop' | 'cafe_b' | 'premium_cafe' | 'bubble_tea' | 'unique_tea' | 'min_thiha' | 'mingalabar' | 'moe_wai' | 'lotteria' | 'sp_bakery' | 'thirty_oven' | 'hostel_tea' | 'white_coat' | 'night_pearls' | 'anatomy'
export type Power = 'none' | 'generator' | 'solar'
export type PersonState = 'home' | 'deciding' | 'walking' | 'buying'
export type BrainName = 'qwen' | 'fast' | 'saved'

export interface LatLng {
  lat: number
  lng: number
}

export interface ShopReview {
  source: string
  date: string
  rating: number | null
  text: string
}

export interface Place {
  id: string
  name: string
  nameMy: string
  type: string
  lat: number
  lng: number
  price: number
  power: Power
  wifi: boolean
  aircon: boolean
  seats: number
  yours: boolean
  optionKey: ChoiceKey | null
  address?: string
  hours?: string
  phone?: string
  rating?: number
  reviewCount?: number
  reviews?: ShopReview[]
}

export interface Person {
  id: string
  name: string
  age: number
  /** Survey profile this agent is built from (e.g. S014). */
  sid: string
  gender: 'F' | 'M' | 'other'
  occupation: string
  group: 'student' | 'worker' | 'daily' | 'freelancer' | 'shop_owner'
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
  township: string
  home: LatLng
  lat: number
  lng: number
  wallet: number
  baseWallet: number
  /** Highest cup price this person says they will consider, in Ks. */
  okayPrice: number
  outings: number
  spentYours: number
  pendingCups: number
  pendingSpend: number
  bookedDay: number
  /** Choices made across the week, including home. */
  picks: Partial<Record<ChoiceKey, number>>
  mood: string
  state: PersonState
  choice: ChoiceKey | null
  probs: Partial<Record<ChoiceKey, number>> | null
  /** Last model answer: chance of going with friends (0–1). */
  friendsChance: number | null
  /** Last model answer: chance of each spend level. */
  spendChances: Partial<Record<SpendKey, number>> | null
  /** What happened on the last outing (picked from the chances above). */
  withFriends: boolean
  spendLevel: number
  brain: BrainName | null
  reason: string
  sentState: string
  sentQuestions: string
  elapsedMs: number | null
  path: LatLng[]
  pathT: number
  visits: number
  memory: string
  flashUntil: number
}

export interface FeedLine {
  id: string
  time: string
  text: string
  yours: boolean
}

export interface BrainStatus {
  mode: BrainName
  model: string
  gpu: boolean
  label: string
}

/** Signature drink the owner can set. High enough that a normal week can cover monthly costs. */
export const PRICE_MIN = 5000
export const PRICE_MAX = 20000

/** Model's spend levels, same as training: 0 nothing, 1 under 5,000 Ks, 2 5,000–10,000 Ks, 3 over 10,000 Ks. */
export type SpendKey = '0' | '1' | '2' | '3'

export interface DecideAnswer {
  id: string
  /** "where" question: chance of each place. */
  probabilities: Partial<Record<ChoiceKey, number>>
  /** "with_friends" question: chance (0–1) that this person goes with friends. */
  with_friends?: number
  /** "spend" question: chance of each spend level. */
  spend?: Partial<Record<SpendKey, number>>
  elapsed_ms: number
}

export interface DecideResult {
  brain: BrainName
  model: string
  elapsed_ms: number
  answers: DecideAnswer[]
}
