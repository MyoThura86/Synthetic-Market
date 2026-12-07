export type ShopType = 'teashop' | 'coffee' | 'premium_coffee' | 'bubble_tea' | 'home'

export type AgentState = 'home' | 'work' | 'aware' | 'buying' | 'moving'

export type EventFlag = 'payday' | 'power_cut' | 'rain' | 'exam_week' | 'hot'

export interface LatLng {
  x: number
  y: number
}

export interface Shop {
  id: string
  name: string
  nameMy: string
  type: ShopType
  price: number
  wifi: boolean
  generator: boolean
  aircon: boolean
  tileX: number
  tileY: number
  width: number
  height: number
}

export interface Agent {
  id: number
  name: string
  age: number
  gender: 'F' | 'M' | 'other'
  occupation: string
  township: string
  home: LatLng
  work: LatLng
  incomeType: string
  incomeAmount: number
  personality: {
    priceSensitive: number
    social: number
    novelty: number
  }
  needs: { wifi: number; aircon: number }
  friends: number[]
  tier2: boolean
  interview: Record<string, string>
}

export interface DayAgentBeat {
  agentId: number
  targetShopId: string | null
  state: AgentState
  wallet: number
  mood: number
}

export interface DayBeat {
  day: number
  events: EventFlag[]
  salesToday: number
  awarePct: number
  womPositive: number
  womNegative: number
  profitRunning: number
  visitsByShop: Record<string, number>
  agents: DayAgentBeat[]
}

export interface BusinessIdea {
  name: string
  product: string
  price: number
  township: string
}

export interface MapConfig {
  tileSize: number
  cols: number
  rows: number
  impassable: Array<[number, number]>
  zones: {
    university: { x: number; y: number; w: number; h: number }
    market: { x: number; y: number; w: number; h: number }
    residential: { x: number; y: number; w: number; h: number }
  }
}
