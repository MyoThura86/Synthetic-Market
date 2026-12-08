import type { BrainStatus, ChoiceKey, DecideResult, Person } from '../demo/types'
import { hashUnit } from './format'

export interface DecideItem {
  id: string
  state: string
  questions: string
}

const LOCAL: BrainStatus = {
  mode: 'fast',
  model: 'fast-brain',
  gpu: false,
  label: 'fast brain',
}

export async function fetchStatus(): Promise<BrainStatus> {
  try {
    const res = await fetch('/api/status')
    if (!res.ok) return LOCAL
    return (await res.json()) as BrainStatus
  } catch {
    return LOCAL
  }
}

export async function decide(slot: string, items: DecideItem[]): Promise<DecideResult> {
  try {
    const res = await fetch('/api/decide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slot, items }),
    })
    if (!res.ok) return localDecide(items)
    return (await res.json()) as DecideResult
  } catch {
    return localDecide(items)
  }
}

export function localDecide(items: DecideItem[]): DecideResult {
  return {
    brain: 'fast',
    model: 'fast-brain',
    elapsed_ms: 8,
    answers: items.map((item) => ({
      id: item.id,
      probabilities: scoreState(item.state, item.questions),
      elapsed_ms: 8,
    })),
  }
}

function scoreState(state: string, questions: string): Partial<Record<ChoiceKey, number>> {
  const wallet = Number(state.match(/Wallet: (\d+)/)?.[1] ?? 10000)
  const cut = /Power cut: (now|all_day)/.test(state)
  const exam = state.includes('Exam week: True')
  const criteria = JSON.parse(questions).where.criteria as Record<string, string>
  const scores: Record<string, number> = {}
  for (const [key, desc] of Object.entries(criteria)) {
    let score = 0.2
      if (key === 'home') {
      score += wallet < 8000 ? 1.1 : 0.2
      if (cut) score -= 0.2
      const stops = Number(state.match(/Stops today: (\d+)/)?.[1] ?? 0)
      if (stops > 0) score += 0.55
    } else {
      const price = Number(desc.match(/(\d+) Ks/)?.[1] ?? 0)
      const metersAway = Number(desc.match(/(\d+) m away/)?.[1] ?? 400)
      if (price > wallet) score -= 2.4
      score -= price / 5000
      score -= metersAway / 2500
      const powered = desc.includes('generator')
      if (cut && powered) score += 1.7
      if (cut && desc.includes('no special features')) score -= 1.3
      if (exam && desc.includes('wifi')) score += 0.7
      const stops = Number(state.match(/Stops today: (\d+)/)?.[1] ?? 0)
      if (stops > 0) score -= 0.35
      score += hashUnit(state + key) * 0.15
    }
    scores[key] = score
  }
  return softmax(scores)
}

function softmax(scores: Record<string, number>): Partial<Record<ChoiceKey, number>> {
  const values = Object.values(scores)
  const max = Math.max(...values)
  const exps = Object.fromEntries(Object.entries(scores).map(([key, value]) => [key, Math.exp(value - max)]))
  const total = Object.values(exps).reduce((sum, value) => sum + value, 0) || 1
  const out: Partial<Record<ChoiceKey, number>> = {}
  for (const [key, value] of Object.entries(exps)) {
    out[key as ChoiceKey] = Math.round((value / total) * 1000) / 1000
  }
  return out
}

export function reasonFor(person: Person, choice: ChoiceKey, minute: number, yourPower: string) {
  const cut = minute >= 18 * 60
  if (choice === 'home') return `${person.name} အိမ်မှာနေတယ်။ ပိုက်ဆံ နည်းနေတယ်။`
  if (choice === 'tea_shop') return 'လက်ဖက်ရည်ဆိုင်က ပိုသက်သာတယ်။'
  if (choice === 'cafe_b') {
    if (cut && yourPower === 'none') return 'လာခဲ့တယ်။ ဒါပေမယ့် ဆိုင်မှာ မီးအရန် မရှိဘူး။'
    return 'သင့်ဆိုင်နဲ့ ကိုက်တယ်။'
  }
  if (cut && yourPower === 'none') return 'မီးလင်းဖို့ လိုတယ်။ သင့်ဆိုင်မှာ မီးအရန် မရှိဘူး။'
  if (choice === 'premium_cafe') return 'မီးနဲ့ wifi ရှိတဲ့ ကော်ဖီဆိုင်ကို ရွေးတယ်။'
  if (choice === 'bubble_tea') return 'အေးတဲ့သောက်စရာ လိုချင်တယ်။'
  if (choice === 'unique_tea') return 'ယူနိခ်လက်ဖက်ရည်ဆိုင်ကို သွားတယ်။'
  if (choice === 'min_thiha') return 'မင်းသီဟကဖေးကို သွားတယ်။'
  if (choice === 'mingalabar') return 'မင်္ဂလာဘာကို သွားတယ်။'
  if (choice === 'moe_wai') return 'မိုးဝေကျော်ကဖေးကို သွားတယ်။'
  if (choice === 'lotteria') return 'လော့တေးရီးယားကို သွားတယ်။'
  if (choice === 'sp_bakery') return 'အက်စ်ပီမုန့်ဆိုင်ကို သွားတယ်။'
  if (choice === 'thirty_oven') return 'သုံးဆယ်မုန့်ဆိုင်ကို သွားတယ်။'
  if (choice === 'hostel_tea') return 'ဟော့စတယ်လိပ်က ပိုသက်သာတယ်။'
  if (choice === 'white_coat') return 'အဖြူကုတ်ကော်ဖီကို သွားတယ်။'
  if (choice === 'night_pearls') return 'ညဆိုင်းပုလဲကို သွားတယ်။'
  if (choice === 'anatomy') return 'ခန္ဓာဗေဒနားနေဆိုင်ကို သွားတယ်။'
  return 'ဒီရွေးချယ်မှုက အမှတ်အများဆုံး။'
}

export function outingFor(state: string, choice: ChoiceKey, shopPrice: number) {
  if (choice === 'home' || shopPrice <= 0) return { withFriends: false, spendLevel: 0, spent: 0, cups: 0 }
  const wallet = Number(state.match(/Wallet: (\d+)/)?.[1] ?? 0)
  const social = Number(state.match(/social (\d)\/5/)?.[1] ?? 3)
  const roll = hashUnit(`${state}:${choice}:outing`)
  const withFriends = social >= 4 ? roll > 0.35 : social <= 2 ? roll > 0.82 : roll > 0.58
  const affordable = Math.min(withFriends ? 2 : 1, Math.floor(wallet / shopPrice))
  const spent = affordable * shopPrice
  const cups = choice === 'cafe_b' ? affordable : 0
  const spendLevel = spent <= 0 ? 0 : spent < 5000 ? 1 : spent <= 10000 ? 2 : 3
  return { withFriends, spendLevel, spent, cups }
}
