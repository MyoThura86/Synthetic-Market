import { useEffect, useState } from 'react'
import { jobLabel } from '../demo/people'
import { CHOICE_LABEL } from '../demo/places'
import { PRICE_MAX, PRICE_MIN, type Power, type SpendKey } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

const POWERS: { value: Power; label: string }[] = [
  { value: 'none', label: 'မရှိ' },
  { value: 'generator', label: 'မီးစက်' },
  { value: 'solar', label: 'ဆိုလာ + ဘက်ထရီ' },
]

const SPEND_LABELS: Array<[SpendKey, string, string]> = [
  ['0', 'မသုံး', 'Spend nothing'],
  ['1', '၅,၀၀၀ အောက်', 'Under 5,000 Ks'],
  ['2', '၅,၀၀၀ – ၁၀,၀၀၀', '5,000–10,000 Ks'],
  ['3', '၁၀,၀၀၀ အထက်', 'Over 10,000 Ks'],
]

function prettyQuestions(raw: string) {
  try {
    return JSON.stringify(JSON.parse(raw), null, 1)
  } catch {
    return raw
  }
}

export function QuickSim() {
  const { price, power, setPrice, setPower, feed, deciding, togglePlay, playing, done, monthDone, continueWeek, startDay, selectedId, people, selectPerson, setPanel, setAskReturn, setFollow, follow, setPlacing, placing, lang } = useSimulation()
  const selected = people.find((person) => person.id === selectedId) ?? null
  const [priceText, setPriceText] = useState(String(price))
  const [priceFocused, setPriceFocused] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  useEffect(() => {
    if (!priceFocused) setPriceText(String(price))
  }, [price, priceFocused])
  useEffect(() => {
    if (selectedId) setSheetOpen(true)
  }, [selectedId])

  function commitPrice(raw: string) {
    const next = Number(raw)
    if (Number.isFinite(next) && raw.trim() !== '') setPrice(next)
    setPriceFocused(false)
  }

  return (
    <aside className={`quick ${sheetOpen ? 'is-open' : ''}`}>
      <header>
        <span className="quick-title">Quick simulation</span>
        <button type="button" className="sheet-toggle" aria-expanded={sheetOpen} onClick={() => setSheetOpen((open) => !open)}>
          {sheetOpen
            ? (lang === 'my' ? 'ပိတ်မယ် ▴' : 'Close ▴')
            : `Signature drink · ${price.toLocaleString('en-US')} Ks ▾`}
        </button>
      </header>
      <div className="quick-body">
        {selected ? (
          <article className="person-card">
            <div className="drawer-head">
              <h2>{selected.name}</h2>
              <button type="button" className="btn" onClick={() => selectPerson(null)}>{lang === 'my' ? 'ပိတ်မယ်' : 'Close'}</button>
            </div>
            <p className="muted">{selected.age} · {jobLabel(selected.occupation, lang, selected.gender)}{selected.township ? ` · ${selected.township}` : ''}</p>
            <p>{selected.wallet.toLocaleString('en-US')} Ks · {selected.mood}</p>
            <div className="wallet-track"><i style={{ width: `${Math.min(100, Math.round((selected.wallet / 20000) * 100))}%` }} /></div>
            {(selected.brain === 'qwen' || selected.brain === 'saved' || selected.memory) && (
              <p className="muted">{[selected.brain === 'qwen' ? 'Qwen 4B' : selected.brain === 'saved' ? 'Saved answer' : '', selected.memory].filter(Boolean).join(' · ')}</p>
            )}
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setAskReturn('sim'); setPanel('interview') }}>{lang === 'my' ? 'မေးမယ်' : 'Ask'}</button>
              <button type="button" className={`btn ${follow ? 'yellow' : ''}`} onClick={() => setFollow(!follow)}>{lang === 'my' ? 'လိုက်မယ်' : 'Follow'}</button>
            </div>
            <ul className="bars">
              {(Object.entries(selected.probs ?? {}) as Array<[keyof typeof CHOICE_LABEL, number]>)
                .sort((a, b) => b[1] - a[1])
                .map(([key, value]) => (
                  <li key={key}>
                    <span>{CHOICE_LABEL[key]}{selected.choice === key ? ' ←' : ''}</span>
                    <b>{Math.round(value * 100)}%</b>
                    <i style={{ width: `${Math.round(value * 100)}%` }} />
                  </li>
                ))}
            </ul>
            {selected.friendsChance !== null && (
              <p className="muted">
                {lang === 'my' ? 'သူငယ်ချင်းနဲ့ အတူ' : 'With friends'}: <b>{Math.round(selected.friendsChance * 100)}%</b>
                {selected.choice && selected.choice !== 'home' && ` → ${selected.withFriends ? (lang === 'my' ? 'အတူသွား' : 'went with friends') : (lang === 'my' ? 'တစ်ယောက်တည်း' : 'went alone')}`}
              </p>
            )}
            {selected.spendChances && (
              <ul className="bars">
                {SPEND_LABELS.map(([key, my, en]) => {
                  const value = selected.spendChances?.[key] ?? 0
                  return (
                    <li key={key}>
                      <span>{lang === 'my' ? my : en}{selected.choice !== 'home' && selected.spendLevel === Number(key) ? ' ←' : ''}</span>
                      <b>{Math.round(value * 100)}%</b>
                      <i style={{ width: `${Math.round(value * 100)}%` }} />
                    </li>
                  )
                })}
              </ul>
            )}
            {selected.reason && <p className="why">{selected.reason}</p>}
            {selected.sentState && (
              <details>
                <summary>Brain trace</summary>
                <pre>{selected.sentState}</pre>
                {selected.sentQuestions && <pre>{prettyQuestions(selected.sentQuestions)}</pre>}
              </details>
            )}
          </article>
        ) : (
          <>
            <label className="price-field">
              Signature drink
              <span className="hint">၅,၀၀၀ – ၂၀,၀၀၀ ကျပ် · 5,000–20,000 Ks</span>
              <strong>{price.toLocaleString('en-US')} Ks</strong>
              <input
                type="text"
                inputMode="numeric"
                enterKeyHint="done"
                autoComplete="off"
                min={PRICE_MIN}
                max={PRICE_MAX}
                value={priceText}
                aria-label="Signature drink"
                onFocus={() => setPriceFocused(true)}
                onChange={(event) => {
                  const raw = event.target.value.replace(/[^\d]/g, '')
                  setPriceText(raw)
                  const next = Number(raw)
                  if (raw.length >= 4 && next >= PRICE_MIN && next <= PRICE_MAX) setPrice(next)
                  else if (next > PRICE_MAX) setPrice(PRICE_MAX)
                }}
                onBlur={(event) => commitPrice(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
                }}
              />
              <input type="range" min={PRICE_MIN} max={PRICE_MAX} step={100} value={price} onChange={(event) => setPrice(Number(event.target.value))} />
            </label>
            <p className="field-label">မီးစက် / ဆိုလာ</p>
            <div className="segment">
              {POWERS.map((option) => (
                <button key={option.value} type="button" className={power === option.value ? 'on' : ''} onClick={() => setPower(option.value)}>
                  {option.label}
                </button>
              ))}
            </div>
            <button type="button" className={`btn block ${placing ? 'yellow' : ''}`} onClick={() => setPlacing(!placing)}>
              {placing ? (lang === 'my' ? 'မြေပုံပေါ် နှိပ်ပါ' : 'Click the map') : (lang === 'my' ? 'ဆိုင်နေရာ ရွှေ့မယ်' : 'Move your shop')}
            </button>
            {done && (
              <button type="button" className="btn yellow block" onClick={() => setPanel('results')}>
                {lang === 'my' ? 'အစီရင်ခံစာ ထုတ်မယ်' : 'Generate report'}
              </button>
            )}
            {done && !monthDone && (
              <button type="button" className="btn block" onClick={continueWeek}>
                {lang === 'my' ? 'နောက်အပတ် ဆက်မယ်' : 'Run the next week'}
              </button>
            )}
            <button
              type="button"
              className="btn yellow block"
              onClick={() => {
                if (playing) togglePlay()
                else if (done || feed.length === 0) startDay()
                else togglePlay()
              }}
            >
              {playing ? 'ရပ်မယ်' : done || feed.length === 0 ? 'စမ်းသပ်မယ်' : 'ဆက်မယ်'}
            </button>
          </>
        )}
        <div className="feed">
          <p className="field-label">{deciding ?? (lang === 'my' ? 'ဆုံးဖြတ်ချက်' : 'Decisions')}</p>
          {feed.length === 0 && <p className="hint">{lang === 'my' ? '၇:၃၀၊ ၁၂:၃၀၊ ၃ နာရီ၊ ၆:၃၀ မှာ ရွေးကြတယ်။' : 'People decide at 07:30, 12:30, 15:00, and 18:30.'}</p>}
          <ul>
            {feed.map((line) => (
              <li key={line.id} className={line.yours ? 'yours' : ''}>
                <button type="button" onClick={() => selectPerson(line.id.slice(line.id.lastIndexOf('-') + 1))}>
                  <span>{line.time}</span>
                  {line.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
