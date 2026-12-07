import { agents } from './agents'
import { shops } from './shops'
import type { AgentState, DayBeat, DayAgentBeat, EventFlag } from './types'

const SHOP_IDS = shops.filter((s) => s.type !== 'home').map((s) => s.id)
const GEN_SHOPS = shops.filter((s) => s.generator).map((s) => s.id)
const TEA_SHOPS = shops.filter((s) => s.type === 'teashop').map((s) => s.id)
const PREMIUM = shops.filter((s) => s.type === 'premium_coffee' || s.id === 'bubble_lab').map((s) => s.id)

function eventsForDay(day: number): EventFlag[] {
  const events: EventFlag[] = []
  if (day === 1 || day === 15 || day === 30) events.push('payday')
  if ([3, 8, 12, 18, 22, 27].includes(day)) events.push('power_cut')
  if ([5, 6, 14, 15, 23, 24].includes(day)) events.push('rain')
  if (day >= 10 && day <= 14) events.push('exam_week')
  if ([2, 7, 16, 20, 25].includes(day)) events.push('hot')
  return events
}

function pickShop(day: number, agentIndex: number, events: EventFlag[], wallet: number): string | null {
  // End of month / low wallet → tea or home
  if (wallet < 10000 || (day >= 26 && day <= 29 && agentIndex % 3 !== 0)) {
    if (agentIndex % 4 === 0) return null // home
    return TEA_SHOPS[agentIndex % TEA_SHOPS.length]
  }

  // Power cut → generator cafés crowd
  if (events.includes('power_cut')) {
    if (agentIndex % 5 !== 0) return GEN_SHOPS[agentIndex % GEN_SHOPS.length]
    return TEA_SHOPS[agentIndex % TEA_SHOPS.length]
  }

  // Payday → premium / bubble
  if (events.includes('payday')) {
    return PREMIUM[agentIndex % PREMIUM.length]
  }

  // Exam week + students → wifi shops
  if (events.includes('exam_week') && agents[agentIndex].occupation === 'student') {
    return shops.find((s) => s.wifi)?.id ?? 'coffee_gen'
  }

  // Rain → nearby tea / home more often
  if (events.includes('rain') && agentIndex % 3 === 0) return null

  return SHOP_IDS[(day + agentIndex) % SHOP_IDS.length]
}

function stateFor(target: string | null, daySlot: number): AgentState {
  if (!target) return 'home'
  if (daySlot % 3 === 0) return 'buying'
  if (daySlot % 3 === 1) return 'aware'
  return 'moving'
}

function buildDay(day: number): DayBeat {
  const events = eventsForDay(day)
  const visitsByShop: Record<string, number> = {}
  for (const s of shops) visitsByShop[s.id] = 0

  let salesToday = 0
  let aware = 0
  let womPositive = 0
  let womNegative = 0

  const dayAgents: DayAgentBeat[] = agents.map((agent, idx) => {
    const baseWallet =
      agent.incomeType === 'daily_wage'
        ? 8000 + (day % 5) * 2000
        : Math.max(3000, Math.round(agent.incomeAmount / 30) * (events.includes('payday') ? 3 : 1) - day * 400)
    const wallet = Math.round(baseWallet / 500) * 500
    const target = pickShop(day, idx, events, wallet)
    if (target) {
      visitsByShop[target] += 1
      const shop = shops.find((s) => s.id === target)
      if (shop && shop.price > 0 && (idx + day) % 3 !== 0) {
        salesToday += shop.id === 'bubble_lab' ? 1 : 0
      }
      aware += 1
      if ((idx + day) % 7 === 0) womPositive += 1
      if ((idx + day) % 11 === 0) womNegative += 1
    }

    const mood =
      events.includes('payday') ? 0.6 :
      events.includes('exam_week') && agent.occupation === 'student' ? -0.3 :
      events.includes('power_cut') ? -0.2 :
      0.1

    return {
      agentId: agent.id,
      targetShopId: target,
      state: stateFor(target, idx + day),
      wallet,
      mood,
    }
  })

  // Story-tuned sales for founder shop (bubble_lab)
  if (events.includes('power_cut')) {
    visitsByShop.bubble_lab = Math.max(visitsByShop.bubble_lab, 8)
    visitsByShop.coffee_gen = Math.max(visitsByShop.coffee_gen, 10)
    salesToday = Math.max(salesToday, 7)
  } else if (events.includes('payday')) {
    visitsByShop.bubble_lab = Math.max(visitsByShop.bubble_lab, 6)
    visitsByShop.premium_air = Math.max(visitsByShop.premium_air, 7)
    salesToday = Math.max(salesToday, 5)
  } else if (day >= 26) {
    visitsByShop.bubble_lab = Math.min(visitsByShop.bubble_lab, 2)
    visitsByShop.tea_near_uni = Math.max(visitsByShop.tea_near_uni, 9)
    salesToday = Math.min(salesToday, 2)
  } else {
    salesToday = Math.max(salesToday, 3 + (day % 4))
  }

  return {
    day,
    events,
    salesToday,
    awarePct: Math.round((aware / agents.length) * 100),
    womPositive,
    womNegative,
    profitRunning: 0, // filled below
    visitsByShop,
    agents: dayAgents,
  }
}

export const timeline: DayBeat[] = (() => {
  const days: DayBeat[] = []
  let running = -200000 // start with setup loss narrative
  for (let d = 1; d <= 30; d++) {
    const beat = buildDay(d)
    const revenue = beat.salesToday * 8000
    running += revenue - 45000
    beat.profitRunning = running
    days.push(beat)
  }
  return days
})()
