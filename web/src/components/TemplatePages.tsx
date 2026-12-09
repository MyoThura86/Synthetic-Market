import { useState } from 'react'
import { AGENT_COUNT } from '../demo/people'
import { CHOICE_LABEL, places } from '../demo/places'
import { PRICE_MAX, PRICE_MIN, type ChoiceKey, type Power } from '../demo/types'
import { weekPlan } from '../sim/report'
import { useSimulation } from '../state/SimulationContext'
import { Mark, type MarkName } from './Icons'
import { MonthCost } from './MonthCost'

const POWER_LABEL: Record<Power, string> = {
  none: 'မရှိ',
  generator: 'မီးစက်',
  solar: 'ဆိုလာ + ဘက်ထရီ',
}

type DemoTurn = { qMy: string; qEn: string; aMy: string; aEn: string }

function demoTurns(price: number, power: Power, cups: number, people: ReturnType<typeof useSimulation>['people'], days: number): DemoTurn[] {
  const plan = weekPlan(people, price, power, cups, days)
  const money = (value: number) => value.toLocaleString('en-US')
  const powerMy = power === 'none' ? 'မီးအရန် မရှိ' : POWER_LABEL[power]
  const powerEn = power === 'none' ? 'no backup power' : power
  const complaints = plan.complaints
  const complaintMy = complaints.length === 0
    ? 'မဆုံးဖြတ်ရသေးဘူး။ Simulation ကို အရင်စလိုက်ပါ။'
    : complaints.map((item) => `${item.my} (${item.n})`).join(' ')
  const complaintEn = complaints.length === 0
    ? 'No decisions yet. Run the week first.'
    : complaints.map((item) => `${item.en} (${item.n})`).join(' ')
  const priceMy = cups === 0
    ? `၅,၀၀၀ ကနေ ၂၀,၀၀၀ ကျပ်ကြားထားပါ။ အခု ${money(price)} ကျပ်။ ခွက်မရသေးလို့ ဈေးအသစ် မပြောနိုင်သေးပါ။`
    : plan.uncovered
      ? `တစ်လ ခွက် ${plan.monthlyCups} ဆိုရင် ၂၀,၀၀၀ ကျပ်တောင် လစဉ်စရိတ် မကာမိသေးဘူး။ ဈေးကို ၂၀,၀၀၀ ထားပါ။`
      : price >= plan.priceNext
        ? `အခု ${money(price)} ကျပ်က ဒီအပတ်ရဲ့ ခွက်နဲ့ လစဉ်စရိတ် ကာမိတယ်။ မပြောင်းပါနဲ့။`
        : `အခု ${money(price)} ကျပ်ကနေ ${money(plan.priceNext)} ကျပ်လောက် တင်ကြည့်ပါ။`
  const priceEn = cups === 0
    ? `Keep it between ${money(PRICE_MIN)} and ${money(PRICE_MAX)} Ks. It is ${money(price)} Ks now. No cups yet, so there is no new price.`
    : plan.uncovered
      ? `At ${plan.monthlyCups} cups a month, even ${money(PRICE_MAX)} Ks does not cover the monthly cost. Set the price to ${money(PRICE_MAX)} Ks.`
      : price >= plan.priceNext
        ? `${money(price)} Ks covers rent, wages, and the drink at this week's volume. Keep it.`
        : `Try raising it from ${money(price)} Ks to about ${money(plan.priceNext)} Ks.`

  return [
    {
      qMy: 'ဆိုင်ကို ဘယ်နေရာမှာ ဖွင့်ရမလဲ?',
      qEn: 'Where should this shop open?',
      aMy: 'မြေပုံက ဆေးတက္ကသိုလ် (မန္တလေး) ပတ်ဝန်းကျင် လမ်းတွေပါ။ သင့်ဆိုင်က ခြံဝင်းအပြင်၊ တောင်ဘက်လမ်းပေါ်မှာ စထားတယ်။ လမ်းရွှေ့ပြီး တစ်ပတ် simulation ပြေးကြည့်ပါ။ ဘယ်လမ်းက အကောင်းဆုံးလဲဆိုတာ မတိုင်းရသေးပါ။',
      aEn: 'The map is the streets around the University of Medicine, Mandalay. Your shop starts on the street south of the campus. Move it and run a week. The best corner is not measured yet.',
    },
    {
      qMy: 'မီးစက် ထားမလား၊ ဆိုလာ ထားမလား?',
      qEn: 'Generator or solar?',
      aMy: `ညနေတချို့မှာ မီးပြတ်တယ်။ မီးအရန်ရှိတဲ့ဆိုင်ကို အဲဒီအချိန် လူတွေ ပိုရွေးတယ်။ အခု သင့်ဆိုင်က ${powerMy}။ မီးစက်နဲ့ ဆိုလာ နှစ်ခုလုံး မတပ်ပါနဲ့။ တစ်ခုပဲ ရွေးပါ။`,
      aEn: `Some evenings have a power cut, and people lean toward a shop that stays lit. Yours has ${powerEn}. Install a generator or solar, not both.`,
    },
    {
      qMy: 'Signature drink ဈေး ဘယ်လောက်ထားရမလဲ?',
      qEn: 'What should the signature drink cost?',
      aMy: priceMy,
      aEn: priceEn,
    },
    {
      qMy: 'လူတွေ ဘာလို့ မလာကြတာလဲ?',
      qEn: 'Why are people not coming?',
      aMy: complaintMy,
      aEn: complaintEn,
    },
    {
      qMy: 'ဆိုင်ဖွင့်ဖို့ အရင်း ဘယ်လောက်လိုလဲ?',
      qEn: 'How much capital does opening need?',
      aMy: `အရင်းအနှီး ${money(plan.capital)} ကျပ်ခန့်။ အလှဆင်၊ လေအေးစက် ${plan.aircons} လုံး၊ ${plan.powerKind === 'solar' ? 'ဆိုလာ' : 'မီးစက်'} တစ်ခု၊ အငှား ၄ လ၊ ကုန်ပစ္စည်း၊ ပထမ ၂ လ လုပ်အားခ ပါဝင်တယ်။ လစဉ်စရိတ်က သီးသန့်ပါ။ ဒါဟာ တကယ့်တိုင်းတာထားတဲ့ ကိန်းဂဏန်း မဟုတ်ပါဘူး။`,
      aEn: `About ${money(plan.capital)} Ks. That covers decoration, ${plan.aircons} air conditioner${plan.aircons === 1 ? '' : 's'}, one ${plan.powerKind === 'solar' ? 'solar set' : 'generator'}, four months’ rent, stock, and two months of wages. The monthly cost is separate. This is a planning estimate, not a measured bill.`,
    },
  ]
}

function matchDemo(question: string, turns: DemoTurn[]) {
  const text = question.toLowerCase()
  const hit = (needles: string[], index: number) => needles.some((needle) => text.includes(needle)) ? turns[index] : null
  return hit(['နေရာ', 'လမ်း', 'where', 'location'], 0)
    ?? hit(['မီး', 'ဆိုလာ', 'generator', 'solar', 'power'], 1)
    ?? hit(['ဈေး', 'စျေး', 'price', 'drink', 'signature'], 2)
    ?? hit(['မလာ', 'တိုင်', 'why', 'complaint'], 3)
    ?? hit(['အရင်း', 'capital', 'cost', 'ငွေ'], 4)
    ?? {
      qMy: question,
      qEn: question,
      aMy: 'ဒီနမူနာက နေရာ၊ မီး၊ ဈေး၊ မလာတဲ့အကြောင်း၊ အရင်း ဒီငါးခုပဲ ဖြေပါတယ်။',
      aEn: 'This demo only answers place, power, price, why people stay away, and capital.',
    }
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

function Bilingual({ my, en }: { my: string; en: string }) {
  return <p className="bi"><span>{my}</span><span>{en}</span></p>
}

export function AdvisorPage() {
  const { price, power, cups, people, day } = useSimulation()
  const samples = demoTurns(price, power, cups, people, day)
  const [draft, setDraft] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const [extra, setExtra] = useState<DemoTurn[]>([])
  const shown = picked === null ? null : samples[picked]

  return (
    <section className="template-page">
      <h2>Advisor</h2>
      <p className="lede">Suggested questions · အကြံပြုမေးခွန်း</p>
      <div className="suggest-row">
        {samples.map((turn, index) => (
          <button
            key={turn.qEn}
            type="button"
            className={picked === index ? 'on' : ''}
            aria-pressed={picked === index}
            onClick={() => setPicked((current) => (current === index ? null : index))}
          >
            <span>{turn.qMy}</span>
            <small>{turn.qEn}</small>
          </button>
        ))}
      </div>
      {shown && (
        <article className="advisor-a"><Bilingual my={shown.aMy} en={shown.aEn} /></article>
      )}
      {extra.map((turn, index) => (
        <div key={`${turn.qMy}-${index}`}>
          <article className="advisor-q"><Bilingual my={turn.qMy} en={turn.qEn} /></article>
          <article className="advisor-a"><Bilingual my={turn.aMy} en={turn.aEn} /></article>
        </div>
      ))}
      <form
        className="advisor-ask"
        onSubmit={(event) => {
          event.preventDefault()
          const q = draft.trim()
          if (!q) return
          setExtra((current) => [...current, matchDemo(q, samples)])
          setDraft('')
        }}
      >
        <input
          value={draft}
          placeholder="မေးကြည့်ပါ · Ask a demo question"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="btn yellow">Ask</button>
      </form>
    </section>
  )
}

export function ResultsPage() {
  const { cups, revenue, price, power, people, done, day } = useSimulation()
  const plan = weekPlan(people, price, power, cups, day)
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
      {tab === 'Cost' && (done ? (
        <div className="result-stats">
          {plan.costs.map((item) => (
            <article key={item.key}><span>{item.en}</span><strong>{item.value.toLocaleString('en-US')} Ks</strong></article>
          ))}
          <article><span>Opening capital</span><strong>{plan.capital.toLocaleString('en-US')} Ks</strong></article>
        </div>
      ) : (
        <p className="lede">Opening capital is added after the 7-day simulation finishes.</p>
      ))}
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
  const { price, power, cups, revenue, people, done, day } = useSimulation()
  const plan = weekPlan(people, price, power, cups, day)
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
      {done && (
        <article className="insight-block card">
          <h3 className="with-icon"><Mark name="capital" size={18} />အရင်းအနှီး · Opening capital</h3>
          <Bars rows={[
            ...plan.costs.map((item) => ({ icon: item.key, label: `${item.my} · ${item.en}`, value: item.value, text: `${item.value.toLocaleString('en-US')} Ks` })),
            { icon: 'capital' as const, label: 'စုစုပေါင်း · Opening capital', value: plan.capital, text: `${plan.capital.toLocaleString('en-US')} Ks` },
          ]} />
        </article>
      )}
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
        <div><dt>Scenario</dt><dd>Seven days, day 1 to day 7. Weather, the evening cut, and who has exams change by day. No accuracy figure.</dd></div>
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
