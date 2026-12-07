import type { SceneBridge } from './MarketScene'

let bridge: SceneBridge = {
  onSelectShop: () => undefined,
  onSelectAgent: () => undefined,
}

export function setSceneBridge(next: SceneBridge) {
  bridge = next
}

export function getSceneBridge() {
  return bridge
}
