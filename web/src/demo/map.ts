import type { MapConfig } from './types'

export const mapConfig: MapConfig = {
  tileSize: 64,
  cols: 40,
  rows: 28,
  impassable: [],
  zones: {
    university: { x: 2, y: 2, w: 10, h: 8 },
    market: { x: 15, y: 10, w: 12, h: 8 },
    residential: { x: 28, y: 2, w: 10, h: 22 },
  },
}

// Build a soft border / building blocks as impassable
const blocks: Array<[number, number]> = []
for (let x = 0; x < mapConfig.cols; x++) {
  blocks.push([x, 0], [x, mapConfig.rows - 1])
}
for (let y = 0; y < mapConfig.rows; y++) {
  blocks.push([0, y], [mapConfig.cols - 1, y])
}
// University building interior walls
for (let x = 3; x <= 10; x++) {
  for (let y = 3; y <= 7; y++) {
    if (x === 3 || x === 10 || y === 3 || y === 7) blocks.push([x, y])
  }
}
mapConfig.impassable = blocks

export const businessIdea = {
  name: 'Chan Aye Bubble Lab',
  product: 'bubble tea',
  price: 8000,
  township: 'Chan Aye Thar San / University strip',
}
