import { AirVent, Banknote, Coffee, Fuel, Home, MapPin, MessageCircle, Package, Paintbrush, Receipt, Sun, TrendingDown, TrendingUp, Users, Wallet, Zap } from 'lucide-react'

const MARKS = {
  rent: Home,
  wages: Users,
  power: Zap,
  cups: Coffee,
  decor: Paintbrush,
  aircon: AirVent,
  solar: Sun,
  generator: Fuel,
  stock: Package,
  went: MapPin,
  demand: Users,
  revenue: Banknote,
  capital: Wallet,
  profit: TrendingUp,
  loss: TrendingDown,
  complaints: MessageCircle,
  total: Receipt,
} as const

export type MarkName = keyof typeof MARKS

export function Mark({ name, size = 16 }: { name: MarkName; size?: number }) {
  const Icon = MARKS[name]
  return <Icon size={size} aria-hidden strokeWidth={2.25} />
}
