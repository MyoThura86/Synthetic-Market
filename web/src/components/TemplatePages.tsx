import { useState } from 'react'
import { AGENT_COUNT } from '../demo/people'
import { CHOICE_LABEL, places } from '../demo/places'
import type { ChoiceKey, Power } from '../demo/types'
import { weekPlan } from '../sim/report'
import { useSimulation } from '../state/SimulationContext'
import { Mark, type MarkName } from './Icons'
import { MonthCost } from './MonthCost'

const POWER_LABEL: Record<Power, string> = {
  none: 'မရှိ',
  generator: 'မီးစက်',
  solar: 'ဆိုလာ + ဘက်ထရီ',
}

function advise(question: string, price: number, power: Power, cups: number, decided: number) {
  const powerLine = power === 'none'
    ? 'This shop has no generator or solar. Some evenings in the week include a power cut, and a powered shop scores higher during that cut. That is a score change, not a measured accuracy.'
    : `This shop uses ${POWER_LABEL[power]}. Some evenings in the week include a power cut, and that power stays in the shop score.`
  const runLine = decided === 0
    ? 'This day has no decisions yet. စမ်းသပ်မယ် starts the 60 people.'
    : `This day so far: ${cups} cups, ${decided} decisions, latte at ${price.toLocaleString('en-US')} Ks.`
  const asked = question.trim()
  return `${asked ? `About “${asked}”: ` : ''}${powerLine} The map is the University of Medicine, Mandalay study area. ${runLine}`
}

const SETTINGS = ['General', 'Simulation', 'Notification'] as const

export function SettingsPage() {
  const [tab, setTab] = useState<(typeof SETTINGS)[number]>('General')

  return (
    <section className="template-page">
      <h2>Settings</h2>
      <div className="setting-tabs">
        {SETTINGS.map((item) => (
          <button key={item} type="button" className={tab === item ? 'on' : ''} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      {tab === 'General' && (
        <dl className="setting-list">
          <div><dt>Map Provider</dt><dd>Standard (Recommended)</dd></div>
          <div><dt>Currency</dt><dd>MMK (Kyat)</dd></div>
          <div><dt>Auto Save Projects</dt><dd>On</dd></div>
        </dl>
      )}
      {tab !== 'General' && <p className="lede">{tab} settings use the same account as General.</p>}
    </section>
  )
}

export function AdvisorPage() {
  const { price, power, cups, people } = useSimulation()
  const decided = people.filter((person) => person.probs).length
  const [draft, setDraft] = useState('')
  const [turns, setTurns] = useState<Array<{ q: string; a: string }>>([])
  const opening = advise('', price, power, cups, decided)

  return (
    <section className="template-page">
      <h2>AI Business Advisor</h2>
      <article className="advisor-q">Where should this shop open, and does power matter?</article>
      <article className="advisor-a">{opening}</article>
      {turns.map((turn) => (
        <div key={turn.q}>
          <article className="advisor-q">{turn.q}</article>
          <article className="advisor-a">{turn.a}</article>
        </div>
      ))}
      <form
        className="advisor-ask"
        onSubmit={(event) => {
          event.preventDefault()
          const q = draft.trim()
          if (!q) return
          setTurns((current) => [...current, { q, a: advise(q, price, power, cups, decided) }])
          setDraft('')
        }}
      >
        <input
          value={draft}
          placeholder="Ask about price, power, or this day"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="btn yellow">Ask</button>
      </form>
    </section>
  )
}

export function ResultsPage() {
  const { cups, revenue, price, people } = useSimulation()
  const decided = people.filter((person) => person.probs).length
  const yours = people.filter((person) => person.choice === 'cafe_b').length
  const tabs = ['Demand', 'Revenue', 'Cost', 'Profit'] as const
  const [tab, setTab] = useState<(typeof tabs)[number]>('Demand')

  return (
    <section className="template-page">
      <h2>Simulation Results</h2>
      <div className="setting-tabs">
        {tabs.map((item) => (
          <button key={item} type="button" className={tab === item ? 'on' : ''} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      <p className="lede">
        {decided === 0
          ? 'This day has not recorded a decision yet. The figures below stay at zero until someone chooses.'
          : `Counted from this day only. ${decided} of ${people.length} people have decided.`}
      </p>
      {tab === 'Demand' && (
        <div className="result-stats">
          <article><span>Decisions</span><strong>{decided}</strong></article>
          <article><span>Cups at your shop</span><strong>{cups}</strong></article>
          <article><span>Chose your shop</span><strong>{yours}</strong></article>
        </div>
      )}
      {tab === 'Revenue' && (
        <div className="result-stats">
          <article><span>Revenue</span><strong>{revenue.toLocaleString('en-US')} Ks</strong></article>
          <article><span>Latte price</span><strong>{price.toLocaleString('en-US')} Ks</strong></article>
          <article><span>Cups</span><strong>{cups}</strong></article>
        </div>
      )}
      {tab === 'Cost' && <p className="lede">This demo does not record rent, wages, or stock, so there is no cost figure.</p>}
      {tab === 'Profit' && <p className="lede">Profit needs those costs. This run only knows the money spent at your shop.</p>}
    </section>
  )
}

function Bars({ rows }: { rows: Array<{ label: string; value: number; text?: string; down?: boolean; icon?: MarkName }> }) {
  const max = Math.max(1, ...rows.map((row) => Math.abs(row.value)))
  if (rows.length === 0 || rows.every((row) => row.value === 0)) {
    return <p className="muted">မဆုံးဖြတ်ရသေးဘူး။ Simulation ကို အရင်စလိုက်ပါ။ · No decisions yet. Run the week first.</p>
  }
  return (
    <div className="bars-chart">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="bars-chart-label">
            <span className="with-icon">{row.icon && <Mark name={row.icon} />}{row.label}</span>
            <b>{row.text ?? row.value.toLocaleString('en-US')}</b>
          </div>
          <div className="bar-track">
            <i className={row.down ? 'down' : ''} style={{ width: `${Math.max(4, Math.round((Math.abs(row.value) / max) * 100))}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function InsightsPage() {
  const { price, power, cups, revenue, people } = useSimulation()
  const plan = weekPlan(people, price, power, cups)
  const decided = people.filter((person) => person.choice).length
  const yours = people.reduce((sum, person) => sum + (person.picks?.cafe_b ?? 0), 0)
  const tally = new Map<ChoiceKey, number>()
  for (const person of people) {
    for (const [key, count] of Object.entries(person.picks ?? {})) {
      if (!count) continue
      const choice = key as ChoiceKey
      tally.set(choice, (tally.get(choice) ?? 0) + count)
    }
  }
  const went = [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ label: CHOICE_LABEL[key], value }))
  const shops = places(price, power).length - 1

  return (
    <section className="template-page">
      <h2>Data & insights</h2>
      <p className="lede">Simulation results from this run. Figures stay at zero until people decide. · ဒီ simulation ရဲ့ ရလဒ်။ လူတွေ မဆုံးဖြတ်ရသေးရင် သုညပဲ။</p>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="went" size={18} />ဘယ်ကို သွားလဲ · Where they went</h3>
        <Bars rows={went} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="demand" size={18} />ဝယ်လိုအား · Demand</h3>
        <Bars rows={[
          { label: 'ဆုံးဖြတ်ချက် · Decisions', value: decided },
          { label: 'ခွက် · Cups', value: cups },
          { label: 'သင့်ဆိုင် · Visits to your shop', value: yours },
        ]} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="revenue" size={18} />ဝင်ငွေ · Revenue</h3>
        <Bars rows={[
          { label: 'ဝင်ငွေ · Revenue', value: revenue, text: `${revenue.toLocaleString('en-US')} Ks` },
          { label: 'Signature drink', value: price, text: `${price.toLocaleString('en-US')} Ks` },
          { label: 'သင့်တော်မယ့်ဈေး · Suggested price', value: plan.priceNext, text: `${plan.priceNext.toLocaleString('en-US')} Ks` },
        ]} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="capital" size={18} />အရင်းအနှီး · Opening capital</h3>
        <Bars rows={plan.costs.map((item) => ({ icon: item.key, label: `${item.my} · ${item.en}`, value: item.value, text: `${item.value.toLocaleString('en-US')} Ks` }))} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="total" size={18} />လစဉ်စရိတ် · Monthly cost</h3>
        <MonthCost plan={plan} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name={plan.profit < 0 ? 'loss' : 'profit'} size={18} />အမြတ် · Profit</h3>
        <Bars rows={[{
          label: 'တစ်လ အမြတ်ခန့် · Estimated month',
          value: plan.profit,
          text: `${plan.profit.toLocaleString('en-US')} Ks`,
          down: plan.profit < 0,
        }]} />
      </article>
      <article className="insight-block card">
        <h3 className="with-icon"><Mark name="complaints" size={18} />တိုင်ကြားချက် · Complaints</h3>
        <Bars rows={plan.complaints.map((item) => ({ label: item.my, value: item.n, text: String(item.n) }))} />
      </article>
      <dl className="profile-list">
        <div><dt>People</dt><dd>{AGENT_COUNT} demo profiles around the University of Medicine</dd></div>
        <div><dt>Shops</dt><dd>{shops} field shops, plus yours</dd></div>
        <div><dt>Power</dt><dd>{POWER_LABEL[power]}</dd></div>
        <div><dt>Scenario</dt><dd>Seven days, 21–27. Weather, the evening cut, and who has exams change by day. No accuracy figure.</dd></div>
      </dl>
    </section>
  )
}

export function ProjectsPage() {
  const { price, power, cups, revenue, people, setPanel } = useSimulation()
  const decided = people.filter((person) => person.probs).length

  return (
    <section className="template-page">
      <h2>Projects</h2>
      <p className="lede">One project is kept in this browser: the shop you are running now.</p>
      <article className="project-card">
        <h3>ဆေးတက္ကသိုလ် ဆိုင်</h3>
        <p>{price.toLocaleString('en-US')} Ks · {POWER_LABEL[power]}</p>
        <p>{decided === 0 ? 'Not started yet.' : `${cups} cups · ${revenue.toLocaleString('en-US')} Ks · ${decided} decisions`}</p>
        <button type="button" className="btn yellow" onClick={() => setPanel('sim')}>Open dashboard</button>
      </article>
    </section>
  )
}
