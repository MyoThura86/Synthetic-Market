import { CHOICE_LABEL } from '../demo/places'
import type { ChoiceKey } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

export function Results() {
  const { lang, people, cups, revenue, price, power, setPanel, setAskReturn, status, highlight, setHighlight, run, done, day } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)
  const decided = people.filter((person) => person.choice)
  const lost = decided.filter((person) => person.choice !== 'cafe_b')
  const counts = new Map<ChoiceKey, number>()
  for (const person of lost) {
    if (!person.choice) continue
    counts.set(person.choice, (counts.get(person.choice) ?? 0) + 1)
  }
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const powerLoss = lost.filter((person) => person.reason.includes('မီး')).length
  const tone = cups >= 20 ? 'good' : power === 'none' && powerLoss > 0 ? 'warn' : cups > 0 ? 'warn' : 'bad'
  const light = tone === 'good' ? '🟢' : tone === 'warn' ? '🟡' : '🔴'
  const title = tone === 'good'
    ? t('ဒီနေ့ လူလာတယ်', 'People came today')
    : tone === 'warn'
      ? t('အန္တရာယ်ရှိတယ်၊ ဒါပေမယ့် ပြင်လို့ရတယ်', 'Risky, and it can be fixed')
      : t('ဒီနေ့ မစသေးဘူး', 'The day has not started')

  return (
    <>
    <section className="page">
      <div className={`result-header ${tone}`}>
        <div className="traffic-light">{light}</div>
        <div>
          <h2>{title}</h2>
          <p>
            {t('ဈေး', 'Price')} {price.toLocaleString('en-US')} {t('ကျပ်', 'Ks')} · {power === 'none' ? t('မီးအရန် မရှိ', 'No backup power') : power === 'solar' ? t('ဆိုလာ', 'Solar') : t('မီးစက်', 'Generator')}
          </p>
        </div>
      </div>

      <div className="stat-grid">
        <article className="stat"><p>{done ? t('၇ ရက် ခွက်', 'Cups in 7 days') : t('ခွက်', 'Cups')}</p><strong>{cups}</strong></article>
        <article className="stat"><p>{t('ဝင်ငွေ', 'Revenue')}</p><strong>{revenue.toLocaleString('en-US')} {t('ကျပ်', 'Ks')}</strong></article>
        <article className="stat"><p>{t('လာတယ် / ဆုံးဖြတ်တယ်', 'Came / decided')}</p><strong>{cups} / {decided.length}</strong></article>
        <article className="stat"><p>{t('ဦးနှောက်', 'Brain')}</p><strong>{status.mode === 'qwen' ? 'Qwen' : t('အမြန်', 'Fast')}</strong></article>
      </div>

      <article className="card">
        <h3>{t('ဘာကြောင့် မလာကြတာလဲ', 'Why people did not come')}</h3>
        {rows.length === 0 && <p className="muted">{t('ဆုံးဖြတ်ချက် မရှိသေးဘူး။', 'No decisions yet.')}</p>}
        {rows.map(([key, count]) => (
          <button type="button" className={`bar-row ${highlight === key ? 'on' : ''}`} key={key} onClick={() => setHighlight(highlight === key ? null : key)}>
            <div className="bar-label"><span>{CHOICE_LABEL[key]}</span><span>{count}</span></div>
            <div className="bar-track"><i style={{ width: `${decided.length ? Math.round((count / decided.length) * 100) : 0}%` }} /></div>
          </button>
        ))}
        <p className="source-tag">{t('ဘားကို နှိပ်ရင် အဲဒီလူတွေ မြေပုံပေါ်မှာ လင်းလာတယ်။', 'Tap a bar and those people light up on the map.')}</p>
      </article>

      <article className="card">
        <h3>{t('နောက်ဆက်တွဲ', 'Follow-up')}</h3>
        <div className="follow-strip">
          <span>Day 0</span><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Open</span>
        </div>
        <p className="muted">{run === 'prerun' ? t('Shop A က ကြိုတင်ပြေးထားတဲ့နေ့။', 'Shop A is the pre-run day.') : t('Shop B က ဒီနေ့ တိုက်ရိုက်။', 'Shop B is today’s live day.')}</p>
        <div className="telegram">
          <b>{t('Telegram ဥပမာ · မပို့ရသေး', 'Telegram example · not sent')}</b>
          <p>{t(`ဒီနေ့ ခွက် ${cups}။ မီးအရန် ${power === 'none' ? 'မရှိ' : 'ရှိ'}။ တကယ့်လမှာ ဒီစာကို ပို့မယ်။`, `Today: ${cups} cups. Backup power: ${power}. A real month would send this note.`)}</p>
        </div>
      </article>

      <div className="actions">
        <button type="button" className="btn btn-outline" onClick={() => { setAskReturn('results'); setPanel('interview') }}>{t('ဖောက်သည်ကို မေး', 'Ask a person')}</button>
        <button type="button" className="btn btn-primary" onClick={() => setPanel('whatif')}>{t('What-if စမ်း', 'Try a what-if')}</button>
        <button type="button" className="btn" onClick={() => window.print()}>{t('ပရင့်', 'Print')}</button>
      </div>
    </section>
    <section className="print-sheet">
      <p className="kicker">ကူညီ · {run === 'prerun' ? 'Shop A' : 'Shop B'} · {done ? '7 days' : `Day ${day} of 7`}</p>
      <h1>{title}</h1>
      <p>{t('ဆေးတက္ကသိုလ် ဧရိယာ · ၇ ရက် · နမူနာလူ ၆၀', 'University of Medicine area · 7 days · 60 demo people')}</p>
      <p>{t('ဈေး', 'Price')} {price.toLocaleString('en-US')} {t('ကျပ်', 'Ks')} · {power === 'none' ? t('မီးအရန် မရှိ', 'No backup power') : power === 'solar' ? t('ဆိုလာ', 'Solar') : t('မီးစက်', 'Generator')}</p>
      <p><strong>{cups}</strong> {t('ခွက်', 'cups')} · <strong>{revenue.toLocaleString('en-US')}</strong> {t('ကျပ်', 'Ks')} · {cups} / {decided.length}</p>
      {status.mode === 'qwen' && <p>Qwen 4B · GPU</p>}
      <h2>{t('ဘာကြောင့် မလာကြတာလဲ', 'Why people did not come')}</h2>
      <ul>
        {rows.map(([key, count]) => (
          <li key={key}>{CHOICE_LABEL[key]} — {count}</li>
        ))}
      </ul>
      <p>{t('လမ်းများက OpenStreetMap။ ဆိုင်နဲ့ လူ ကိုယ်ရေးအချက်အလက်က နမူနာ။ ဒီစာရွက်က ဒီပြေးမှုကနေ။', 'Streets are OpenStreetMap. Shops and profiles are demo. This page is from this run.')}</p>
    </section>
    </>
  )
}
