import type { ChoiceKey, Place, Power } from './types'

export const CAMPUS: [number, number] = [21.9745, 96.094]
export const STUDY_BOUNDS: [[number, number], [number, number]] = [
  [21.967, 96.086],
  [21.982, 96.102],
]

export const CHOICE_LABEL: Record<ChoiceKey, string> = {
  home: 'Stay home',
  tea_shop: 'Tea shop',
  cafe_b: 'Your shop',
  premium_cafe: 'Gate Latte',
  bubble_tea: 'Ward Bubble',
}

const FIELD: Place[] = [
  {
    id: 'gate',
    name: 'Gate Latte',
    nameMy: 'ဂိတ်လက်တီ',
    type: 'café',
    lat: 21.9748,
    lng: 96.0933,
    price: 7000,
    power: 'generator',
    wifi: true,
    aircon: true,
    seats: 30,
    yours: false,
    optionKey: 'premium_cafe',
  },
  {
    id: 'tea74',
    name: 'Seventy-Four Tea',
    nameMy: '၇၄ လက်ဖက်ရည်',
    type: 'tea shop',
    lat: 21.973,
    lng: 96.0954,
    price: 1600,
    power: 'none',
    wifi: false,
    aircon: false,
    seats: 40,
    yours: false,
    optionKey: 'tea_shop',
  },
  {
    id: 'ward',
    name: 'Ward Bubble',
    nameMy: 'ဝပ်ဘာဘယ်',
    type: 'bubble tea',
    lat: 21.9764,
    lng: 96.0922,
    price: 5600,
    power: 'solar',
    wifi: true,
    aircon: true,
    seats: 16,
    yours: false,
    optionKey: 'bubble_tea',
  },
  {
    id: 'oven',
    name: 'Thirty Oven',
    nameMy: 'သုံးဆယ်မုန့်',
    type: 'bakery-café',
    lat: 21.9742,
    lng: 96.0966,
    price: 5000,
    power: 'generator',
    wifi: true,
    aircon: true,
    seats: 22,
    yours: false,
    optionKey: null,
  },
  {
    id: 'hostel-tea',
    name: 'Hostel Lane Tea',
    nameMy: 'ဟော့စတယ်လိပ်',
    type: 'tea shop',
    lat: 21.9718,
    lng: 96.0916,
    price: 1400,
    power: 'none',
    wifi: false,
    aircon: false,
    seats: 24,
    yours: false,
    optionKey: null,
  },
  {
    id: 'whitecoat',
    name: 'White Coat Coffee',
    nameMy: 'အဖြူကုတ်ကော်ဖီ',
    type: 'café',
    lat: 21.9702,
    lng: 96.0948,
    price: 6000,
    power: 'generator',
    wifi: true,
    aircon: true,
    seats: 18,
    yours: false,
    optionKey: null,
  },
  {
    id: 'pearls',
    name: 'Night Shift Pearls',
    nameMy: 'ညဆိုင်းပုလဲ',
    type: 'bubble tea',
    lat: 21.9762,
    lng: 96.0974,
    price: 6400,
    power: 'generator',
    wifi: true,
    aircon: true,
    seats: 12,
    yours: false,
    optionKey: null,
  },
  {
    id: 'anatomy',
    name: 'Anatomy Break',
    nameMy: 'ခန္ဓာဗေဒနားနေ',
    type: 'café',
    lat: 21.9776,
    lng: 96.0902,
    price: 6400,
    power: 'solar',
    wifi: true,
    aircon: false,
    seats: 26,
    yours: false,
    optionKey: null,
  },
]

export const YOUR_SHOP = { lat: 21.9739, lng: 96.0946 }

export function yourShop(price: number, power: Power, at: { lat: number; lng: number } = YOUR_SHOP): Place {
  return {
    id: 'yours',
    name: 'Your Café',
    nameMy: 'မင်းရဲ့ဆိုင်',
    type: 'café',
    lat: at.lat,
    lng: at.lng,
    price,
    power,
    wifi: true,
    aircon: power !== 'none',
    seats: 20,
    yours: true,
    optionKey: 'cafe_b',
  }
}

export function places(price: number, power: Power, at: { lat: number; lng: number } = YOUR_SHOP): Place[] {
  return [yourShop(price, power, at), ...FIELD]
}

export function choicePlaces(price: number, power: Power, at: { lat: number; lng: number } = YOUR_SHOP): Place[] {
  return places(price, power, at).filter((place) => place.optionKey)
}
