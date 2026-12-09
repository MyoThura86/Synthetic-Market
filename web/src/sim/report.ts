import { places, shopDecor } from '../demo/places'
import { PRICE_MAX, PRICE_MIN, type ChoiceKey, type Person, type Power } from '../demo/types'

// A small seated café near the medical university, not a tea stall.
// Rent, two staff, power, and the drink itself. On a normal week of about
// 60 cups the break-even price sits near 10,000 Ks, inside 5,000–20,000.
// A cheap cup loses money. A busy week can make a lower price work.
const CUP_COST = 2800
const RENT_MONTH = 900_000
const WAGES_MONTH = 700_000
const POWER_BILL = 150_000
const AIRCON_UNIT = 250_000
const GENERATOR = 400_000
const SOLAR = 800_000
const STOCK = 120_000
const DECOR_COST = { plain: 180_000, cafe: 400_000, bright: 650_000 }

const REASON_EN: Array<[string, string]> = [
  ['ပိုက်ဆံ နည်း', 'Not enough money, so they stayed home.'],
  ['လက်ဖက်ရည်ဆိုင်က ပိုသက်သာ', 'The tea shop is cheaper.'],
  ['ဟော့စတယ်လိပ်က ပိုသက်သာ', 'Hostel Lane Tea costs less.'],
  ['မီးလင်းဖို့ လိုတယ်', 'They needed lights. This shop has no backup power.'],
  ['မီးအရန် မရှိ', 'They came, but the shop has no backup power.'],
  ['မီးနဲ့ wifi', 'They picked a café that has power and wifi.'],
  ['အေးတဲ့သောက်စရာ', 'They wanted a cold drink.'],
  ['ယူနိခ်', 'They went to Unique Mandalay Tea Room.'],
  ['မင်းသီဟ', 'They went to Min Thiha Cafe.'],
  ['မင်္ဂလာဘာ', 'They went to Mingalabar.'],
  ['မိုးဝေ', 'They went to Grand Moe Wai Kyaw Cafe.'],
  ['လော့တေးရီးယား', 'They went to Lotteria 30th.'],
  ['အက်စ်ပီ', 'They went to SP Bakery and Cafe.'],
  ['သုံးဆယ်', 'They went to Thirty Oven.'],
  ['အဖြူကုတ်', 'They went to White Coat Coffee.'],
  ['ညဆိုင်း', 'They went to Night Shift Pearls.'],
  ['ခန္ဓာဗေဒ', 'They went to Anatomy Break.'],
]

export function complaintEn(reason: string) {
  const hit = REASON_EN.find(([needle]) => reason.includes(needle))
  return hit ? hit[1] : 'They chose somewhere else.'
}

export function topComplaints(people: Person[]) {
  const counts = new Map<string, { my: string; en: string; n: number }>()
  for (const person of people) {
    if (!person.choice || person.choice === 'cafe_b' || !person.reason) continue
    const my = person.reason.includes('ပိုက်ဆံ') ? 'ပိုက်ဆံ နည်းနေလို့ အိမ်မှာနေတယ်။' : person.reason
    const row = counts.get(my) ?? { my, en: complaintEn(my), n: 0 }
    row.n += 1
    counts.set(my, row)
  }
  return [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 4)
}

export function weekPlan(people: Person[], price: number, power: Power, cups: number, days = 7) {
  const tally = new Map<ChoiceKey, number>()
  for (const person of people) {
    for (const [key, count] of Object.entries(person.picks ?? {})) {
      tally.set(key as ChoiceKey, (tally.get(key as ChoiceKey) ?? 0) + (count ?? 0))
    }
  }
  const shops = places(price, power)
  const ranked = [...tally.entries()]
    .filter(([key]) => key !== 'home')
    .sort((a, b) => b[1] - a[1])
  const cafeRanked = ranked.filter(([key]) => {
    const place = shops.find((item) => item.optionKey === key)
    return place && place.type !== 'tea shop'
  })
  const favoriteKey = (cafeRanked[0] ?? ranked[0])?.[0] ?? null
  const favoriteShop = shops.find((place) => place.optionKey === favoriteKey) ?? shops[0]
  const favorite = shopDecor(favoriteShop.id)
  const decorList = shops.map((place) => ({
    id: place.id,
    name: place.name,
    nameMy: place.nameMy,
    decor: shopDecor(place.id),
    yours: place.yours,
    favorite: place.id === favoriteShop.id && favoriteKey !== null,
  }))

  const aircons = 1
  let solarPicks = 0
  let generatorPicks = 0
  for (const [key, count] of tally) {
    const place = shops.find((item) => item.optionKey === key)
    if (!place || place.power === 'none') continue
    if (place.power === 'solar') solarPicks += count
    if (place.power === 'generator') generatorPicks += count
  }
  const powerKind: Power = power !== 'none' ? power : solarPicks > generatorPicks ? 'solar' : 'generator'
  const powerCount = 1
  const powerCost = powerKind === 'solar' ? SOLAR : GENERATOR

  const decorCost = DECOR_COST[favorite.tier]
  const capital = decorCost + aircons * AIRCON_UNIT + powerCount * powerCost + RENT_MONTH * 4 + STOCK + WAGES_MONTH * 2
  const span = Math.max(7, Math.min(30, days))
  const monthlyCups = cups > 0 ? Math.round(cups * (30 / span)) : 0
  const overhead = RENT_MONTH + WAGES_MONTH + POWER_BILL
  const raw = monthlyCups > 0 ? CUP_COST + overhead / monthlyCups : price
  const priceNext = Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.ceil(raw / 100) * 100))
  const profit = monthlyCups > 0 ? Math.round(monthlyCups * (price - CUP_COST) - overhead) : 0
  const uncovered = monthlyCups > 0 && CUP_COST + overhead / monthlyCups > PRICE_MAX
  const ingredient = CUP_COST * monthlyCups
  const powerKey = powerKind === 'solar' ? 'solar' : 'generator'
  const costs: Array<{ key: 'decor' | 'aircon' | 'solar' | 'generator' | 'rent' | 'stock' | 'wages'; my: string; en: string; value: number }> = [
    { key: 'decor', my: 'အလှဆင်', en: 'Decoration', value: decorCost },
    { key: 'aircon', my: 'လေအေးစက်', en: 'Air conditioners', value: aircons * AIRCON_UNIT },
    { key: powerKey, my: powerKind === 'solar' ? 'ဆိုလာ' : 'မီးစက်', en: powerKind === 'solar' ? 'Solar' : 'Generator', value: powerCost },
    { key: 'rent', my: 'အငှား ၄ လ', en: 'Four months’ rent', value: RENT_MONTH * 4 },
    { key: 'stock', my: 'ကုန်ပစ္စည်း', en: 'Opening stock', value: STOCK },
    { key: 'wages', my: 'ပထမ ၂ လ လုပ်အားခ', en: 'First two months of wages', value: WAGES_MONTH * 2 },
  ]
  const monthly: Array<{ key: 'rent' | 'wages' | 'power' | 'cups'; my: string; en: string; value: number; detail: string }> = [
    { key: 'rent', my: 'အငှား', en: 'Rent', value: RENT_MONTH, detail: '' },
    { key: 'wages', my: 'လုပ်အားခ', en: 'Wages', value: WAGES_MONTH, detail: '' },
    { key: 'power', my: 'မီးဖိုး', en: 'Power bill', value: POWER_BILL, detail: '' },
    { key: 'cups', my: 'ပစ္စည်းဖိုး', en: 'Ingredients', value: ingredient, detail: `${monthlyCups} × ${CUP_COST.toLocaleString('en-US')}` },
  ]

  return {
    complaints: topComplaints(people),
    decorList,
    favorite,
    favoriteName: favoriteShop.name,
    favoriteNameMy: favoriteShop.nameMy,
    favoriteVisits: ranked[0]?.[1] ?? 0,
    aircons,
    powerKind,
    powerCount,
    capital,
    costs,
    monthly,
    monthlyTotal: overhead + ingredient,
    priceNext,
    profit,
    monthlyCups,
    uncovered,
    cupCost: CUP_COST,
    overhead,
  }
}
