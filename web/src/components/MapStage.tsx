import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CAMPUS, STUDY_BOUNDS, places } from '../demo/places'
import type { ChoiceKey, Person, Place } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

interface OsmFeature {
  properties: {
    layer?: string
    highway?: string
    name?: string
    name_my?: string
  }
  geometry: { type: string; coordinates: number[][] }
}

export function MapStage() {
  const { people, minute, price, power, shop, selectPerson, setShop, selectedId, cups, deciding, lang, playing, highlight, follow, placing } = useSimulation()
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const peopleRef = useRef(people)
  const selectRef = useRef(selectPerson)
  const selectedRef = useRef(selectedId)
  const shopRef = useRef({ price, power, at: shop })
  const highlightRef = useRef<ChoiceKey | null>(highlight)
  const followRef = useRef(follow)
  const placingRef = useRef(placing)
  const setShopRef = useRef(setShop)
  const markers = useRef<L.Marker[]>([])
  const [hover, setHover] = useState<{ person: Person; x: number; y: number } | null>(null)
  const night = minute >= 18 * 60

  peopleRef.current = people
  selectRef.current = selectPerson
  selectedRef.current = selectedId
  shopRef.current = { price, power, at: shop }
  highlightRef.current = highlight
  followRef.current = follow
  placingRef.current = placing
  setShopRef.current = setShop

  useEffect(() => {
    const host = hostRef.current
    if (!host || mapRef.current) return

    const map = L.map(host, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 15,
      maxZoom: 18,
    })
    mapRef.current = map
    L.control.zoom({ position: 'topright' }).addTo(map)
    map.fitBounds(STUDY_BOUNDS, { padding: [4, 4] })
    map.on('click', (event) => {
      if (!placingRef.current) return
      setShopRef.current(event.latlng.lat, event.latlng.lng)
    })
    map.setMaxBounds([
      [21.964, 96.082],
      [21.985, 96.106],
    ])

    const campus = L.polygon(
      [
        [21.9735, 96.0927],
        [21.9735, 96.0953],
        [21.9757, 96.0953],
        [21.9757, 96.0927],
      ],
      { color: '#a33b2c', weight: 2, fillColor: '#a33b2c', fillOpacity: 0.28 },
    ).addTo(map)
    campus.bindTooltip('ဆေးတက္ကသိုလ် (မန္တလေး)', { permanent: true, direction: 'center', className: 'campus-tip' })

    L.circleMarker(CAMPUS, {
      radius: 6,
      color: '#fffdf8',
      weight: 2,
      fillColor: '#a33b2c',
      fillOpacity: 1,
    }).addTo(map)

    void loadRoads(map)

    map.on('mousemove', (event: L.LeafletMouseEvent) => {
      const point = map.latLngToContainerPoint(event.latlng)
      let best: Person | null = null
      let bestDist = 16
      for (const person of peopleRef.current) {
        const spot = map.latLngToContainerPoint([person.lat, person.lng])
        const dist = Math.hypot(spot.x - point.x, spot.y - point.y)
        if (dist < bestDist) {
          best = person
          bestDist = dist
        }
      }
      setHover(best ? { person: best, x: point.x, y: point.y } : null)
    })
    map.on('click', (event: L.LeafletMouseEvent) => {
      const point = map.latLngToContainerPoint(event.latlng)
      let best: Person | null = null
      let bestDist = 16
      for (const person of peopleRef.current) {
        const spot = map.latLngToContainerPoint([person.lat, person.lng])
        const dist = Math.hypot(spot.x - point.x, spot.y - point.y)
        if (dist < bestDist) {
          best = person
          bestDist = dist
        }
      }
      selectRef.current(best ? best.id : null)
    })

    const canvas = canvasRef.current
    let raf = 0
    const draw = () => {
      const list = places(shopRef.current.price, shopRef.current.power, shopRef.current.at)
      const pinned = peopleRef.current.find((person) => person.id === selectedRef.current)
      if (followRef.current && pinned) {
        const from = map.latLngToContainerPoint(map.getCenter())
        const to = map.latLngToContainerPoint([pinned.lat, pinned.lng])
        if (Math.hypot(from.x - to.x, from.y - to.y) > 90) map.panTo([pinned.lat, pinned.lng], { animate: true, duration: 0.4 })
      }
      paintPeople(canvas, map, peopleRef.current, selectedRef.current, list, highlightRef.current)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    const fix = () => map.invalidateSize()
    const observer = new ResizeObserver(fix)
    observer.observe(host)
    window.addEventListener('resize', fix)
    window.setTimeout(fix, 60)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', fix)
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markers.current.forEach((marker) => marker.remove())
    markers.current = places(price, power, shop).map((place) => {
      const marker = L.marker([place.lat, place.lng], { icon: shopIcon(place, night), title: place.name })
      const score = place.rating ? ` · ${place.rating}` : ''
      marker.bindTooltip(`${place.nameMy} · ${place.name}${score}`, { direction: 'top', offset: [0, -18] })
      marker.bindPopup(shopPopup(place), { className: 'shop-popup', maxWidth: 280 })
      marker.addTo(map)
      return marker
    })
  }, [price, power, shop, night])

  return (
    <div className={`map-stage ${night ? 'is-night' : ''} ${minute >= 18 * 60 && minute < 21 * 60 ? 'is-cut' : ''} ${minute < 7 * 60 ? 'is-dawn' : ''}`}>
      <div ref={hostRef} className="leaflet-host" />
      <div className="sky" />
      <canvas ref={canvasRef} className="people-layer" />
      {minute < 7 * 60 && !playing && (
        <div className="dawn-card">
          <strong>06:00</strong>
          <span>{lang === 'my' ? 'လမ်းတွေ နိုးလာပြီ' : 'The streets are waking up'}</span>
        </div>
      )}
      {placing && <div className="dawn-card">{lang === 'my' ? 'မြေပုံပေါ်မှာ ဆိုင်နေရာရွေးပါ' : 'Click the map to place your shop'}</div>}
      {deciding && <div className="map-events"><span className="event-chip">{deciding}</span></div>}
      {minute >= 18 * 60 && minute < 21 * 60 && (
        <div className="map-events" style={{ top: deciding ? 48 : 12 }}>
          <span className="event-chip">⚡ {lang === 'my' ? 'မီးပြတ် 18:00–21:00' : 'Power cut 18:00–21:00'}</span>
        </div>
      )}
      <div className="map-stats">
        <div className="map-stat aware"><b>{people.filter((person) => person.state === 'deciding').length}</b><span>{lang === 'my' ? 'ဆုံးဖြတ်နေ' : 'Deciding'}</span></div>
        <div className="map-stat approaching"><b>{people.filter((person) => person.state === 'walking').length}</b><span>{lang === 'my' ? 'လာနေ' : 'Walking'}</span></div>
        <div className="map-stat buying"><b>{people.filter((person) => person.choice === 'cafe_b' && person.visits > 0).length}</b><span>{lang === 'my' ? 'ဝယ်တယ်' : 'Bought'}</span></div>
        <div className="map-stat lost"><b>{people.filter((person) => person.choice && person.choice !== 'cafe_b').length}</b><span>{lang === 'my' ? 'မလာဘူး' : 'Went elsewhere'}</span></div>
      </div>
      <div className="map-total">{lang === 'my' ? 'ရောင်းပြီး' : 'Sold'} <b>{cups}</b> {lang === 'my' ? 'ခွက်' : 'cups'}</div>
      {hover && (
        <div className="hover-card" style={{ left: hover.x + 12, top: hover.y + 12 }}>
          <strong>{hover.person.name}</strong>
          <span>{hover.person.reason || hover.person.state}</span>
        </div>
      )}
      <p className="map-legend">demo shops · OSM roads · © OpenStreetMap contributors</p>
    </div>
  )
}

async function loadRoads(map: L.Map) {
  const res = await fetch('/data/osm.geojson')
  const data = (await res.json()) as { features: OsmFeature[] }
  const seen = new Set<string>()
  for (const feature of data.features) {
    if (feature.properties.layer !== 'road' || feature.geometry.type !== 'LineString') continue
    const line = feature.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number])
    const style = roadStyle(feature.properties.highway)
    L.polyline(line, { color: '#c8bfb2', weight: style.weight + 2, opacity: 0.9, interactive: false }).addTo(map)
    L.polyline(line, { color: style.color, weight: style.weight, opacity: 0.95, dashArray: style.dash, interactive: false }).addTo(map)
    const name = feature.properties.name
    if (!name || seen.has(name) || seen.size > 18 || !/\d/.test(name)) continue
    if (!/Street|လမ်း/.test(name) && !/Street|လမ်း/.test(feature.properties.name_my ?? '')) continue
    seen.add(name)
    const mid = line[Math.floor(line.length / 2)]
    if (!mid) continue
    const label = feature.properties.name_my || name
    L.marker(mid, {
      interactive: false,
      icon: L.divIcon({
        className: 'street-label',
        html: `<span>${label}</span>`,
        iconSize: [80, 16],
        iconAnchor: [40, 8],
      }),
    }).addTo(map)
  }
}

function roadStyle(highway?: string) {
  if (highway === 'primary' || highway === 'secondary' || highway === 'primary_link') {
    return { color: '#fffdf8', weight: 5, dash: undefined }
  }
  if (highway === 'service' || highway === 'footway' || highway === 'track') {
    return { color: '#efe6d4', weight: 1.4, dash: '2 6' }
  }
  return { color: '#fffdf8', weight: 2.4, dash: undefined }
}

function esc(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch)
}

function shopPopup(place: Place) {
  const facts = [
    place.rating ? `<p><b>${place.rating}</b> · ${place.reviewCount ?? 0} reviews</p>` : '',
    place.address ? `<p>${esc(place.address)}</p>` : '',
    place.hours ? `<p>${esc(place.hours)}</p>` : '',
    place.phone ? `<p>${esc(place.phone)}</p>` : '',
    `<p>${place.price.toLocaleString('en-US')} Ks</p>`,
  ].join('')
  const quotes = (place.reviews ?? []).map((review) => (
    `<blockquote><small>${esc(review.source)} · ${esc(review.date)}${review.rating ? ` · ${review.rating}` : ''}</small>${esc(review.text)}</blockquote>`
  )).join('')
  const empty = place.reviews && place.reviews.length === 0
    ? '<p>No review text on the public pages we have.</p>'
    : ''
  return `<div class="shop-pop"><h3>${esc(place.nameMy)}</h3><p>${esc(place.name)}</p>${facts}${quotes}${empty}</div>`
}

function shopIcon(place: Place, night: boolean) {
  const lit = night && place.power !== 'none'
  const dark = night && place.power === 'none'
  return L.divIcon({
    className: 'shop-icon',
    html: `<div class="building ${place.yours ? 'yours' : ''} ${place.type === 'tea shop' ? 'tea' : ''} ${place.type === 'bubble tea' ? 'bubble' : ''} ${lit ? 'lit' : ''} ${dark ? 'dark' : ''}"><b>${place.yours ? 'သင့်' : place.name.split(' ')[0]}</b></div>`,
    iconSize: [54, 28],
    iconAnchor: [27, 24],
  })
}

interface TrailDot {
  x: number
  y: number
  life: number
}

const trails = new Map<string, TrailDot[]>()
let lastPaint = 0

function paintPeople(
  canvas: HTMLCanvasElement | null,
  map: L.Map,
  people: Person[],
  selectedId: string | null,
  shops: Place[],
  highlight: ChoiceKey | null,
) {
  if (!canvas) return
  const rect = map.getContainer().getBoundingClientRect()
  const ratio = window.devicePixelRatio || 1
  if (canvas.width !== Math.floor(rect.width * ratio) || canvas.height !== Math.floor(rect.height * ratio)) {
    canvas.width = Math.floor(rect.width * ratio)
    canvas.height = Math.floor(rect.height * ratio)
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const now = performance.now()
  const dt = lastPaint ? Math.min(0.05, (now - lastPaint) / 1000) : 0.016
  lastPaint = now
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, rect.width, rect.height)

  for (const place of shops) {
    const count = people.filter((person) => person.state === 'buying' && person.choice === place.optionKey).length
    if (!place.yours && count === 0) continue
    const spot = map.latLngToContainerPoint([place.lat, place.lng])
    const pulse = place.yours ? 1 + Math.sin(now / 400) * 0.08 : 1
    ctx.beginPath()
    ctx.arc(spot.x, spot.y, (place.yours ? 22 : 14) * pulse + count * 1.6, 0, Math.PI * 2)
    ctx.strokeStyle = place.yours ? 'rgba(232,128,36,0.7)' : 'rgba(22,22,22,0.28)'
    ctx.lineWidth = 2
    ctx.stroke()
    if (place.yours) {
      ctx.fillStyle = 'rgba(232,128,36,0.14)'
      ctx.fill()
    }
  }

  const spots = people.map((person) => {
    const spot = map.latLngToContainerPoint([person.lat, person.lng])
    const phase = phaseOf(person.id)
    let x = spot.x
    let y = spot.y
    if (person.state === 'home') {
      const wander = now / 900
      x += Math.cos(wander + phase) * 2.4
      y += Math.sin(wander * 1.3 + phase) * 2.4
    } else if (person.state === 'walking') {
      y += Math.sin(now / 80 + phase) * 1.6
    }
    return { person, x, y, phase }
  })

  for (const trail of trails.values()) {
    for (const point of trail) point.life -= dt * 0.45
  }

  for (const { person, x, y } of spots) {
    let trail = trails.get(person.id)
    if (person.state === 'walking') {
      if (!trail) {
        trail = []
        trails.set(person.id, trail)
      }
      const last = trail[trail.length - 1]
      if (!last || Math.hypot(x - last.x, y - last.y) > 5) {
        trail.push({ x, y, life: 1 })
        if (trail.length > 16) trail.shift()
      }
    }
    if (!trail) continue
    const kept = trail.filter((point) => point.life > 0)
    if (kept.length === 0) trails.delete(person.id)
    else if (kept.length !== trail.length) trails.set(person.id, kept)
    if (kept.length < 2) continue
    const rgb = person.choice === 'cafe_b' ? '232,128,36' : '140,125,105'
    ctx.beginPath()
    ctx.strokeStyle = `rgba(${rgb},0.28)`
    ctx.lineWidth = 2
    ctx.moveTo(kept[0].x, kept[0].y)
    for (let index = 1; index < kept.length; index += 1) ctx.lineTo(kept[index].x, kept[index].y)
    ctx.stroke()
  }

  const brainX = rect.width - 28
  const brainY = 18
  const told = new Set<string>()
  let arcs = 0
  for (const { person, x, y } of spots) {
    if (person.state !== 'buying' || person.choice !== 'cafe_b' || arcs >= 3) continue
    const friend = spots.find((other) => (
      other.person.id !== person.id
      && !told.has(other.person.id)
      && other.person.state === 'home'
      && other.person.choice !== 'cafe_b'
    ))
    if (!friend) continue
    told.add(friend.person.id)
    arcs += 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo((x + friend.x) / 2, Math.min(y, friend.y) - 28, friend.x, friend.y)
    ctx.strokeStyle = 'rgba(232,128,36,0.45)'
    ctx.setLineDash([4, 4])
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.setLineDash([])
  }
  if (spots.some((spot) => spot.person.state === 'deciding')) {
    ctx.beginPath()
    ctx.arc(brainX, brainY, 8 + Math.sin(now / 200) * 2, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(15,106,98,0.9)'
    ctx.fill()
    for (const spot of spots) {
      if (spot.person.state !== 'deciding') continue
      ctx.beginPath()
      ctx.moveTo(spot.x, spot.y)
      ctx.lineTo(brainX, brainY)
      ctx.strokeStyle = 'rgba(15,106,98,0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  for (const { person, x, y, phase } of spots) {
    const bought = person.state === 'buying' && person.choice === 'cafe_b'
    const headingYours = person.state === 'walking' && person.choice === 'cafe_b'
    if (person.state === 'deciding' || headingYours) {
      const readiness = person.state === 'deciding'
        ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now / 280 + phase))
        : 0.9
      ctx.beginPath()
      ctx.arc(x, y, 8 + readiness * 7, 0, Math.PI * 2)
      ctx.strokeStyle = person.state === 'deciding'
        ? `rgba(15,106,98,${0.25 + readiness * 0.45})`
        : `rgba(232,128,36,${0.15 + readiness * 0.35})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    if (bought) {
      ctx.beginPath()
      ctx.arc(x, y, 14, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(46,158,91,0.22)'
      ctx.fill()
    }
    const size = bought ? 8
      : person.state === 'walking' ? 5
        : person.state === 'deciding' ? 4.6
          : person.choice === 'home' ? 4
            : person.choice ? 4.4
              : 3.2
    const dim = highlight !== null && person.choice !== highlight
    ctx.save()
    if (dim) ctx.globalAlpha = 0.18
    ctx.beginPath()
    ctx.arc(x, y, person.id === selectedId ? size + 2 : size, 0, Math.PI * 2)
    ctx.fillStyle = personColor(person)
    ctx.fill()
    if (bought) {
      ctx.strokeStyle = '#fffdf8'
      ctx.lineWidth = 2
      ctx.stroke()
    } else if (person.id === selectedId) {
      ctx.strokeStyle = '#161616'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    if (person.flashUntil > now && person.choice === 'cafe_b') {
      const age = 1 - (person.flashUntil - now) / 1100
      ctx.globalAlpha = Math.max(0, 1 - age)
      ctx.fillStyle = '#E88024'
      ctx.font = '700 12px "Source Sans 3", sans-serif'
      ctx.fillText('☕ +1', x + 8, y - 8 - age * 18)
    }
    ctx.restore()
  }
}

function phaseOf(id: string) {
  let value = 0
  for (let index = 0; index < id.length; index += 1) value = (value + id.charCodeAt(index) * 17) % 1000
  return (value / 1000) * Math.PI * 2
}

function personColor(person: Person) {
  if (person.state === 'deciding') return '#0F6A62'
  if (person.state === 'buying' && person.choice === 'cafe_b') return '#2E9E5B'
  if (person.choice === 'cafe_b') return '#E88024'
  if (person.choice === 'home') return '#D4443A'
  if (person.choice === 'tea_shop') return '#8a5a32'
  if (person.choice === 'bubble_tea') return '#b43d6d'
  if (person.choice === 'premium_cafe') return '#2d6a9f'
  if (person.choice === 'unique_tea') return '#6b4a2a'
  if (person.choice === 'min_thiha') return '#3d6b4f'
  if (person.choice === 'mingalabar') return '#8a3d2a'
  if (person.choice === 'moe_wai') return '#3d4a8a'
  if (person.choice === 'lotteria') return '#a33b3b'
  if (person.choice === 'sp_bakery') return '#8a6a2a'
  return 'rgba(140,125,105,0.85)'
}
