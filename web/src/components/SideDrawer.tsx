import { useMemo, useState } from 'react'
import { useSimulation } from '../state/SimulationContext'

export function SideDrawer() {
  const { selection, beat, clearSelection, day } = useSimulation()
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'you' | 'them'; text: string }>>([])

  const visits = useMemo(() => {
    if (!selection || selection.kind !== 'shop') return 0
    return beat.visitsByShop[selection.shop.id] ?? 0
  }, [selection, beat])

  if (!selection) {
    return (
      <aside className="drawer empty">
        <h2>Inspect</h2>
        <p>Click a shop building or a person on the map.</p>
        <ul className="legend">
          <li><span className="dot buying" /> Buying now</li>
          <li><span className="dot aware" /> Aware / deciding</li>
          <li><span className="dot home" /> At home</li>
          <li><span className="dot tier2" /> Tier-2 (interviewable)</li>
        </ul>
      </aside>
    )
  }

  if (selection.kind === 'shop') {
    const s = selection.shop
    return (
      <aside className="drawer">
        <div className="drawer-head">
          <h2>{s.nameMy}</h2>
          <button type="button" className="btn" onClick={clearSelection}>
            Close
          </button>
        </div>
        <p className="muted">{s.name}</p>
        <dl className="facts">
          <div><dt>Type</dt><dd>{s.type}</dd></div>
          <div><dt>Price</dt><dd>{s.price.toLocaleString()} Ks</dd></div>
          <div><dt>WiFi</dt><dd>{s.wifi ? 'Yes' : 'No'}</dd></div>
          <div><dt>Generator</dt><dd>{s.generator ? 'Yes' : 'No'}</dd></div>
          <div><dt>Aircon</dt><dd>{s.aircon ? 'Yes' : 'No'}</dd></div>
          <div><dt>Visits today</dt><dd>{visits}</dd></div>
        </dl>
        {beat.events.includes('power_cut') && s.generator && (
          <p className="callout">Power cut day — generator shops are pulling the crowd.</p>
        )}
        {s.id === 'bubble_lab' && (
          <p className="callout soft">This is the founder shop in the demo story.</p>
        )}
      </aside>
    )
  }

  const a = selection.agent
  const dayState = beat.agents.find((x) => x.agentId === a.id)

  const ask = (prompt: string) => {
    const key =
      /generator|မီး|power/i.test(prompt) ? 'generator' :
      /payday|လကုန်|treat/i.test(prompt) ? 'payday' :
      /why.*(not|မ)|မဝယ်/i.test(prompt) ? 'why_not_buy' :
      /why|ဘာလို့|ဝယ်/i.test(prompt) ? 'why_buy' :
      'default'
    const reply = a.interview[key] ?? a.interview.default ?? 'ဒီ demo မှာ interview script မရှိသေးပါ။'
    setMessages((m) => [...m, { role: 'you', text: prompt }, { role: 'them', text: reply }])
  }

  return (
    <aside className="drawer">
      <div className="drawer-head">
        <h2>{a.name}</h2>
        <button type="button" className="btn" onClick={clearSelection}>
          Close
        </button>
      </div>
      <p className="muted">
        {a.age} · {a.occupation} · {a.township}
        {a.tier2 ? ' · Tier-2' : ''}
      </p>
      <dl className="facts">
        <div><dt>Wallet</dt><dd>{(dayState?.wallet ?? 0).toLocaleString()} Ks</dd></div>
        <div><dt>Mood</dt><dd>{(dayState?.mood ?? 0).toFixed(2)}</dd></div>
        <div><dt>Today</dt><dd>{dayState?.targetShopId ?? 'home'}</dd></div>
        <div><dt>Price sens.</dt><dd>{a.personality.priceSensitive.toFixed(2)}</dd></div>
      </dl>

      {a.tier2 ? (
        <div className="interview">
          <h3>Interview · Day {day}</h3>
          <div className="chat">
            {messages.length === 0 && (
              <p className="muted">Ask why they buy / skip / care about generator.</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="quick">
            <button type="button" className="btn" onClick={() => ask('Why didn’t you buy?')}>
              Why not buy?
            </button>
            <button type="button" className="btn" onClick={() => ask('Does generator matter?')}>
              Generator?
            </button>
            <button type="button" className="btn" onClick={() => ask('What about payday?')}>
              Payday?
            </button>
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (!chatInput.trim()) return
              ask(chatInput.trim())
              setChatInput('')
            }}
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a question…"
            />
            <button type="submit" className="btn primary">
              Ask
            </button>
          </form>
        </div>
      ) : (
        <p className="muted">Math agent — pick a gold-ring Tier-2 persona to interview.</p>
      )}
    </aside>
  )
}
