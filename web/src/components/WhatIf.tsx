import { useMemo, useState } from 'react'
import { PRICE_MAX, PRICE_MIN, type Power } from '../demo/types'
import { localDecide, outingFor } from '../sim/client'
import { SLOTS, buildState, questionsFor, sampleChoice } from '../sim/format'
import { useSimulation } from '../state/SimulationContext'

function replayCups(people: ReturnType<typeof useSimulation>['people'], price: number, power: Power) {
  let cups = 0
  for (const slot of SLOTS) {
    const items = people.map((person) => ({
      id: person.id,
      state: buildState(person, slot),
      questions: questionsFor(person, slot, price, power),
    }))
    const result = localDecide(items)
    for (const answer of result.answers) {
      const choice = sampleChoice(answer.probabilities, `${answer.id}-${slot}`)
      if (choice !== 'cafe_b') continue
      const state = items.find((item) => item.id === answer.id)?.state ?? ''
      cups += outingFor(state, choice, price, answer).cups
    }
  }
  return cups
}

export function WhatIf() {
  const { lang, people, cups, price, power, setPanel } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)
  const [nextPrice, setNextPrice] = useState(price)
  const [nextPower, setNextPower] = useState<Power>(power === 'none' ? 'solar' : power)
  const after = useMemo(() => replayCups(people, nextPrice, nextPower), [people, nextPrice, nextPower])
  const before = useMemo(() => replayCups(people, price, power), [people, price, power])

  return (
    <section className="page">
      <h2>What-if</h2>
      <p className="sub">{t('ဒီနေ့တစ်နေ့လုံးကို ဒီလူတွေနဲ့ ပြန်တွက်တယ်။ Qwen ကို ထပ်မခေါ်ပါ။', 'Replays the whole day from these people. It does not call Qwen again.')}</p>

      <article className="card">
        <label className="slider-row">
          <span>{t('ဈေးနှုန်း', 'Price')}</span>
          <input type="range" min={PRICE_MIN} max={PRICE_MAX} step={100} value={nextPrice} onChange={(event) => setNextPrice(Math.min(PRICE_MAX, Math.max(PRICE_MIN, Number(event.target.value))))} />
          <b>{nextPrice.toLocaleString('en-US')} Ks</b>
        </label>
        <div className="segment">
          {(['none', 'generator', 'solar'] as const).map((option) => (
            <button key={option} type="button" className={nextPower === option ? 'on' : ''} onClick={() => setNextPower(option)}>
              {option === 'none' ? t('မီးမရှိ', 'No power') : option === 'generator' ? t('မီးစက်', 'Generator') : t('ဆိုလာ', 'Solar')}
            </button>
          ))}
        </div>
      </article>

      <div className="whatif-grid">
        <article className="scenario">
          <h3>{t('အရင်', 'Before')}</h3>
          <p>{t('ဈေး', 'Price')} {price.toLocaleString('en-US')} · {power}</p>
          <p><b>{before}</b> {t('ခွက်', 'cups')}</p>
          <p className="muted">{t('မြေပုံပေါ်က အရေအတွက်', 'Counted on the map')}: {cups}</p>
        </article>
        <article className="scenario active">
          <h3>{t('ပြောင်းပြီး', 'After')}</h3>
          <p>{t('ဈေး', 'Price')} {nextPrice.toLocaleString('en-US')} · {nextPower}</p>
          <p><b>{after}</b> {t('ခွက်', 'cups')}</p>
          <p className="muted">{after - before >= 0 ? '+' : ''}{after - before}</p>
        </article>
      </div>

      <button type="button" className="btn btn-outline wide" onClick={() => setPanel('results')}>{t('← ရလဒ်သို့', '← Results')}</button>
    </section>
  )
}
