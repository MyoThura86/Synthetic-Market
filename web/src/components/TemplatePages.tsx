import { useState } from 'react'
import { AGENT_COUNT } from '../demo/people'
import { places } from '../demo/places'
import type { Power } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

const POWER_LABEL: Record<Power, string> = {
  none: 'မရှိ',
  generator: 'မီးစက်',
  solar: 'ဆိုလာ + ဘက်ထရီ',
}

function advise(question: string, price: number, power: Power, cups: number, decided: number) {
  const powerLine = power === 'none'
    ? 'This shop has no generator or solar. From 18:00 to 21:00 the day includes a power cut, and the fast brain scores a powered shop higher during that cut. That is a score change, not a measured percent.'
    : `This shop uses ${POWER_LABEL[power]}. From 18:00 to 21:00 the day includes a power cut, and the fast brain keeps that power in the shop score.`
  const runLine = decided === 0
    ? 'This day has no decisions yet. စမ်းသပ်မယ် starts the 60 people.'
    : `This day so far: ${cups} cups, ${decided} decisions, latte at ${price.toLocaleString('en-US')} Ks.`
  const asked = question.trim()
  return `${asked ? `About “${asked}”: ` : ''}${powerLine} The map is the University of Medicine, Mandalay study area. ${runLine}`
}

const SETTINGS = ['General', 'Simulation', 'Notification'] as const

export function ProfilePage() {
  const { profile, setProfile } = useSimulation()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [role, setRole] = useState(profile.role)

  return (
    <section className="template-page">
      <h2>My Profile</h2>
      <div className="profile-head">
        <div>
          <p className="kicker">This browser</p>
          <p className="role-line">{profile.role}</p>
        </div>
        <button
          type="button"
          className="btn yellow"
          onClick={() => {
            if (editing) {
              setProfile({
                name: name.trim() || profile.name,
                role: role.trim() || profile.role,
              })
              setEditing(false)
              return
            }
            setName(profile.name)
            setRole(profile.role)
            setEditing(true)
          }}
        >
          {editing ? 'Save profile' : 'Edit Profile'}
        </button>
      </div>
      {editing ? (
        <form className="profile-edit" onSubmit={(event) => event.preventDefault()}>
          <label>
            Full name
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Role
            <input value={role} onChange={(event) => setRole(event.target.value)} />
          </label>
        </form>
      ) : (
        <dl className="profile-list">
          <div><dt>Full Name</dt><dd>{profile.name}</dd></div>
          <div><dt>Role</dt><dd>{profile.role}</dd></div>
          <div><dt>Saved</dt><dd>This browser</dd></div>
        </dl>
      )}
    </section>
  )
}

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
      {tab === 'Profit' && <p className="lede">Profit needs those costs. This day only knows cups times the latte price.</p>}
    </section>
  )
}

export function InsightsPage() {
  const { price, power, cups, revenue, people } = useSimulation()
  const decided = people.filter((person) => person.probs).length
  const shops = places(price, power).length - 1

  return (
    <section className="template-page">
      <h2>Data & insights</h2>
      <p className="lede">What this study actually contains, plus whatever this day has counted so far.</p>
      <dl className="profile-list">
        <div><dt>People</dt><dd>{AGENT_COUNT} demo profiles around the University of Medicine</dd></div>
        <div><dt>Shops</dt><dd>{shops} field shops, plus yours</dd></div>
        <div><dt>Latte</dt><dd>{price.toLocaleString('en-US')} Ks</dd></div>
        <div><dt>Power</dt><dd>{POWER_LABEL[power]}</dd></div>
        <div><dt>Scenario</dt><dd>Day 27, sunny, power cut 18:00–21:00</dd></div>
        <div><dt>Decisions</dt><dd>{decided}</dd></div>
        <div><dt>Cups</dt><dd>{cups}</dd></div>
        <div><dt>Revenue</dt><dd>{revenue.toLocaleString('en-US')} Ks</dd></div>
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
