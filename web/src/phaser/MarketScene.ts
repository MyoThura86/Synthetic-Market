import Phaser from 'phaser'
import { agents } from '../demo/agents'
import { mapConfig } from '../demo/map'
import { shops } from '../demo/shops'
import type { DayBeat, Shop } from '../demo/types'
import { getSceneBridge } from './bridge'

export type SceneBridge = {
  onSelectShop: (id: string) => void
  onSelectAgent: (id: number) => void
}

type AgentSprite = Phaser.GameObjects.Container & { agentId: number }

const GRASS = ['tile_grass_a', 'tile_grass_b', 'tile_grass_c', 'tile_grass_d']
const DIRT = ['tile_dirt_a', 'tile_dirt_b', 'tile_dirt_c']

export class MarketScene extends Phaser.Scene {
  private tileSize = mapConfig.tileSize
  private agentSprites = new Map<number, AgentSprite>()
  private shopRoots = new Map<string, Phaser.GameObjects.Container>()
  private followId: number | null = null
  private catchment?: Phaser.GameObjects.Ellipse

  constructor() {
    super('MarketScene')
  }

  preload() {
    const base = '/assets/tiles'
    this.load.image('tile_grass_a', `${base}/rpgTile003.png`)
    this.load.image('tile_grass_b', `${base}/rpgTile004.png`)
    this.load.image('tile_grass_c', `${base}/rpgTile019.png`)
    this.load.image('tile_grass_d', `${base}/rpgTile021.png`)
    this.load.image('tile_dirt_a', `${base}/rpgTile005.png`)
    this.load.image('tile_dirt_b', `${base}/rpgTile006.png`)
    this.load.image('tile_dirt_c', `${base}/rpgTile023.png`)
    this.load.image('tile_water', `${base}/rpgTile013.png`)
    this.load.image('tile_wall', `${base}/rpgTile047.png`)
    this.load.image('tile_wall_b', `${base}/rpgTile051.png`)
    this.load.image('tile_wall_c', `${base}/rpgTile052.png`)
    this.load.image('tile_roof', `${base}/rpgTile101.png`)
    this.load.image('tile_roof_b', `${base}/rpgTile102.png`)
    this.load.image('tile_door', `${base}/rpgTile072.png`)
    this.load.image('tree_green', `${base}/rpgTile196.png`)
    this.load.image('tree_orange', `${base}/rpgTile198.png`)
    this.load.image('tree_dark', `${base}/rpgTile200.png`)
    this.load.image('bush_a', `${base}/rpgTile155.png`)
    this.load.image('bush_b', `${base}/rpgTile156.png`)
    this.load.image('bush_c', `${base}/rpgTile175.png`)
  }

  create() {
    const { cols, rows, tileSize, impassable, zones } = mapConfig
    const w = cols * tileSize
    const h = rows * tileSize

    this.cameras.main.setBounds(0, 0, w, h)
    this.cameras.main.setBackgroundColor('#6f9e3c')
    this.cameras.main.setZoom(0.85)

    // Grass carpet
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const key = GRASS[(x * 3 + y * 7) % GRASS.length]
        this.add.image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, key).setDisplaySize(tileSize, tileSize)
      }
    }

    // Dirt roads
    for (let y = 0; y < rows; y++) {
      for (const x of [13, 14]) {
        const key = DIRT[(x + y) % DIRT.length]
        this.add.image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, key).setDisplaySize(tileSize, tileSize)
      }
    }
    for (let x = 0; x < cols; x++) {
      for (const y of [9, 10]) {
        const key = DIRT[(x + y) % DIRT.length]
        this.add.image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, key).setDisplaySize(tileSize, tileSize)
      }
    }

    // Soft water pond near university
    for (const [x, y] of [
      [2, 12],
      [3, 12],
      [4, 12],
      [2, 13],
      [3, 13],
      [4, 13],
    ]) {
      this.add
        .image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, 'tile_water')
        .setDisplaySize(tileSize, tileSize)
        .setAlpha(0.95)
    }

    this.add
      .text(zones.university.x * tileSize + 12, zones.university.y * tileSize + 8, 'UNIVERSITY', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e8f4ff',
        backgroundColor: '#00000055',
        padding: { x: 4, y: 2 },
      })
      .setDepth(20)

    this.add
      .text(zones.market.x * tileSize + 12, zones.market.y * tileSize + 8, 'MARKET', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#ffe8c8',
        backgroundColor: '#00000055',
        padding: { x: 4, y: 2 },
      })
      .setDepth(20)

    this.add
      .text(zones.residential.x * tileSize + 12, zones.residential.y * tileSize + 8, 'HOMES', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e3ffd8',
        backgroundColor: '#00000055',
        padding: { x: 4, y: 2 },
      })
      .setDepth(20)

    // Impassable stone-ish walls as dark dirt blocks on border
    for (const [x, y] of impassable) {
      if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) {
        this.add
          .image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, 'tile_wall_c')
          .setDisplaySize(tileSize, tileSize)
          .setTint(0x6a7a6a)
          .setAlpha(0.85)
      }
    }

    // Scatter trees & bushes (pretty land)
    const decor: Array<[number, number, string]> = [
      [1, 1, 'tree_green'],
      [6, 1, 'tree_dark'],
      [11, 2, 'bush_a'],
      [15, 3, 'tree_orange'],
      [26, 2, 'tree_green'],
      [30, 4, 'bush_b'],
      [35, 3, 'tree_dark'],
      [37, 8, 'tree_green'],
      [1, 16, 'tree_orange'],
      [8, 17, 'bush_c'],
      [25, 20, 'tree_green'],
      [33, 18, 'tree_orange'],
      [36, 22, 'bush_a'],
      [4, 20, 'tree_dark'],
      [17, 1, 'bush_c'],
      [22, 22, 'tree_green'],
      [28, 14, 'bush_b'],
      [10, 22, 'tree_orange'],
    ]
    for (const [x, y, key] of decor) {
      this.add
        .image(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, key)
        .setDisplaySize(tileSize * 1.15, tileSize * 1.25)
        .setDepth(8)
    }

    // Pixel buildings for shops
    for (const shop of shops) {
      this.shopRoots.set(shop.id, this.buildShop(shop))
    }

    // Agents
    for (const agent of agents) {
      const body = this.add.circle(0, 0, 10, agent.tier2 ? 0xffd166 : 0x7eb6ff)
      body.setStrokeStyle(2, 0x1a1a1a, 0.8)
      const container = this.add.container(agent.home.x * tileSize, agent.home.y * tileSize, [body]) as AgentSprite
      container.agentId = agent.id
      container.setSize(22, 22)
      container.setInteractive(new Phaser.Geom.Circle(0, 0, 12), Phaser.Geom.Circle.Contains)
      container.on('pointerdown', () => getSceneBridge().onSelectAgent(agent.id))
      container.setDepth(12)
      this.agentSprites.set(agent.id, container)
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown || this.followId) return
      this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom
      this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y) / this.cameras.main.zoom
    })
  }

  private shopTint(shop: Shop): number {
    switch (shop.type) {
      case 'teashop':
        return 0xffe0a0
      case 'coffee':
        return 0xd2a679
      case 'premium_coffee':
        return 0xc9b8ff
      case 'bubble_tea':
        return 0xffb3d1
      default:
        return 0xb8e0b0
    }
  }

  private buildShop(shop: Shop): Phaser.GameObjects.Container {
    const { tileSize } = this
    const px = shop.tileX * tileSize
    const py = shop.tileY * tileSize
    const parts: Phaser.GameObjects.GameObject[] = []

    // walls
    for (let dy = 0; dy < shop.height; dy++) {
      for (let dx = 0; dx < shop.width; dx++) {
        const wallKey = (dx + dy) % 2 === 0 ? 'tile_wall' : 'tile_wall_b'
        const wall = this.add
          .image(dx * tileSize + tileSize / 2, dy * tileSize + tileSize / 2 + tileSize * 0.35, wallKey)
          .setDisplaySize(tileSize, tileSize)
          .setTint(this.shopTint(shop))
        parts.push(wall)
      }
    }

    // roof row
    for (let dx = 0; dx < shop.width; dx++) {
      const roof = this.add
        .image(dx * tileSize + tileSize / 2, tileSize * 0.05, dx % 2 === 0 ? 'tile_roof' : 'tile_roof_b')
        .setDisplaySize(tileSize, tileSize * 0.95)
      parts.push(roof)
    }

    // door
    const door = this.add
      .image((shop.width * tileSize) / 2, shop.height * tileSize * 0.75, 'tile_door')
      .setDisplaySize(tileSize * 0.7, tileSize * 0.85)
    parts.push(door)

    // generator badge
    if (shop.generator) {
      const badge = this.add.circle(shop.width * tileSize - 10, 14, 7, 0x57d68d)
      badge.setStrokeStyle(2, 0x0f3020)
      parts.push(badge)
    }

    const label = this.add
      .text(4, shop.height * tileSize + 4, shop.nameMy, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#fff8ef',
        backgroundColor: '#00000099',
        padding: { x: 3, y: 2 },
      })
      .setDepth(15)
    parts.push(label)

    const hit = this.add
      .rectangle((shop.width * tileSize) / 2, (shop.height * tileSize) / 2, shop.width * tileSize, shop.height * tileSize + 20, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true })
    hit.on('pointerdown', () => getSceneBridge().onSelectShop(shop.id))
    parts.push(hit)

    const root = this.add.container(px, py, parts)
    root.setDepth(9)
    return root
  }

  applyDay(beat: DayBeat, followAgentId: number | null, selectedShopId: string | null) {
    this.followId = followAgentId

    for (const shop of shops) {
      const root = this.shopRoots.get(shop.id)
      if (!root) continue
      const visits = beat.visitsByShop[shop.id] ?? 0
      const pulse = beat.events.includes('power_cut') && shop.generator
      root.setScale(1 + Math.min(visits, 10) * 0.012)
      root.setAlpha(pulse ? 1 : 0.98)
      if (pulse) {
        this.tweens.add({
          targets: root,
          alpha: { from: 0.85, to: 1 },
          duration: 450,
          yoyo: true,
          repeat: 1,
        })
      }
    }

    this.catchment?.destroy()
    this.catchment = undefined
    if (selectedShopId) {
      const shop = shops.find((s) => s.id === selectedShopId)
      if (shop) {
        this.catchment = this.add
          .ellipse(
            (shop.tileX + shop.width / 2) * this.tileSize,
            (shop.tileY + shop.height / 2) * this.tileSize,
            220,
            220,
            0x57d68d,
            0.14,
          )
          .setDepth(4)
      }
    }

    for (const a of beat.agents) {
      const sprite = this.agentSprites.get(a.agentId)
      const agent = agents.find((x) => x.id === a.agentId)
      if (!sprite || !agent) continue

      let tx = agent.home.x * this.tileSize
      let ty = agent.home.y * this.tileSize
      if (a.targetShopId) {
        const shop = shops.find((s) => s.id === a.targetShopId)
        if (shop) {
          tx = (shop.tileX + shop.width / 2) * this.tileSize + ((a.agentId % 5) - 2) * 10
          ty = (shop.tileY + shop.height) * this.tileSize + 8 + ((a.agentId % 3) - 1) * 8
        }
      } else if (a.state === 'work' || a.state === 'moving') {
        tx = agent.work.x * this.tileSize
        ty = agent.work.y * this.tileSize
      }

      const color =
        a.state === 'buying' ? 0xff6b6b :
        a.state === 'aware' ? 0xffd166 :
        a.state === 'home' ? 0x88a0b8 :
        0x7eb6ff

      const body = sprite.list[0] as Phaser.GameObjects.Arc
      body.setFillStyle(color)

      this.tweens.add({
        targets: sprite,
        x: tx,
        y: ty,
        duration: 550,
        ease: 'Sine.easeInOut',
      })
    }

    if (followAgentId) {
      const sprite = this.agentSprites.get(followAgentId)
      if (sprite) this.cameras.main.startFollow(sprite, true, 0.08, 0.08)
    } else {
      this.cameras.main.stopFollow()
    }
  }
}
