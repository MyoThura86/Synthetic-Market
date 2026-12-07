import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { mapConfig } from '../demo/map'
import { setSceneBridge } from '../phaser/bridge'
import { MarketScene } from '../phaser/MarketScene'
import { useSimulation } from '../state/SimulationContext'

export function MapStage() {
  const hostRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const sceneReady = useRef(false)
  const { beat, followAgentId, selection, selectShop, selectAgent } = useSimulation()

  useEffect(() => {
    setSceneBridge({
      onSelectShop: selectShop,
      onSelectAgent: selectAgent,
    })
  }, [selectShop, selectAgent])

  useEffect(() => {
    if (!hostRef.current || gameRef.current) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      width: hostRef.current.clientWidth || 960,
      height: hostRef.current.clientHeight || 640,
      backgroundColor: '#6f9e3c',
      scene: [MarketScene],
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    })

    gameRef.current = game
    const markReady = () => {
      sceneReady.current = true
    }
    game.events.once('ready', markReady)
    window.setTimeout(markReady, 200)

    return () => {
      sceneReady.current = false
      game.destroy(true)
      gameRef.current = null
    }
  }, [])

  useEffect(() => {
    const game = gameRef.current
    if (!game || !beat) return

    const apply = () => {
      const scene = game.scene.getScene('MarketScene') as MarketScene | null
      if (!scene || !scene.sys?.isActive()) return false
      const selectedShopId = selection?.kind === 'shop' ? selection.shop.id : null
      scene.applyDay(beat, followAgentId, selectedShopId)
      return true
    }

    if (!apply()) {
      const id = window.setInterval(() => {
        if (apply()) window.clearInterval(id)
      }, 100)
      return () => window.clearInterval(id)
    }
  }, [beat, followAgentId, selection])

  return (
    <div className="map-stage">
      <div ref={hostRef} className="map-canvas" />
      <div className="map-hint">
        Drag to pan · Click shop or agent · Grass/buildings: Kenney CC0 tiles
        <span className="map-size">
          {mapConfig.cols}×{mapConfig.rows} · pixel art
        </span>
      </div>
    </div>
  )
}
