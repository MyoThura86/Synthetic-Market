import { CHOICE_LABEL } from '../demo/places'
import type { ChoiceKey } from '../demo/types'
import { weekPlan } from '../sim/report'
import { useSimulation } from '../state/SimulationContext'

function Bi({ my, en }: { my: string; en: string }) {
  return <p className="bi"><span>{my}</span><span>{en}</span></p>
}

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
  const plan = weekPlan(people, price, power, cups)
  const powerMy = plan.powerKind === 'solar' ? 'ဆိုလာ' : 'မီးစက်'
  const powerEn = plan.powerKind === 'solar' ? 'solar' : 'generator'
  const priceLine = cups === 0
    ? { my: 'ခွက်မရှိသေးလို့ ဈေးအကြံမပေးသေးပါ။ အပတ်ကို အရင်ပြေးပါ။', en: 'No cups yet, so there is no price change. Run the week first.' }
    : plan.uncovered
      ? { my: `တစ်လကို ခွက် ${plan.monthlyCups} ဆိုရင် ၁၀,၀၀၀ ကျပ်တောင် လစဉ်စရိတ် မကာမိသေးပါ။ ဈေးကို ၁၀,၀၀၀ ထားပြီး ခွက်ပိုရမှ အရင်းအနှီး ပြန်ရမယ်။`, en: `At ${plan.monthlyCups} cups a month, even 10,000 Ks does not cover the monthly costs. Set the price to 10,000 Ks. The capital comes back only after there are more cups.` }
      : plan.priceNext === price
        ? { my: `ပင်တိုင်သောက်စရာ ${price.toLocaleString('en-US')} ကျပ်က ဒီအရင်းအနှီးနဲ့ အမြတ်ရနေပြီ။ မပြောင်းပါနဲ့။`, en: `The signature drink at ${price.toLocaleString('en-US')} Ks already fits this capital and makes a profit. Keep it.` }
        : { my: `ပင်တိုင်သောက်စရာကို ${price.toLocaleString('en-US')} ကနေ ${plan.priceNext.toLocaleString('en-US')} ကျပ် ပြောင်းပါ။ ဒီအရင်းအနှီးထဲဝင်ပြီး အမြတ်ရနိုင်တယ်။`, en: `Change the signature drink from ${price.toLocaleString('en-US')} to ${plan.priceNext.toLocaleString('en-US')} Ks so it fits this capital and can make a profit.` }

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
        <h3>ဖောက်သည် တိုင်ကြားချက် · Customer complaints</h3>
        {plan.complaints.length === 0 && <Bi my="မလာတဲ့အကြောင်း မရှိသေးဘူး။" en="No complaints yet." />}
        {plan.complaints.map((item) => (
          <Bi key={item.my} my={`${item.my} (${item.n})`} en={item.en} />
        ))}
      </article>

      <article className="card">
        <h3>ဆိုင်အလှဆင် · Shop decoration</h3>
        <Bi
          my={plan.favoriteVisits > 0 ? `ဘော့တွေ အကြိုက်ဆုံးက ${plan.favoriteNameMy} — ${plan.favorite.my}။ ဒီအလှဆင်ကို သင့်ဆိုင်မှာ သုံးပါ။` : 'အပတ်မပြေးရသေးလို့ အကြိုက်ဆုံး အလှဆင် မရွေးရသေးပါ။'}
          en={plan.favoriteVisits > 0 ? `The bots’ favorite is ${plan.favoriteName} — ${plan.favorite.en}. Use this decoration in your shop.` : 'The week has no visits yet, so there is no favorite decoration.'}
        />
        {plan.decorList.map((row) => (
          <div key={row.id} className={`decor-row ${row.favorite ? 'pick' : ''}`}>
            <strong>{row.nameMy} · {row.name}</strong>
            <span>{row.decor.my}</span>
            <span className="muted">{row.decor.en}</span>
          </div>
        ))}
      </article>

      <article className="card">
        <h3>မီးအရန် · Power kit</h3>
        <Bi
          my={`လေအေးစက် ${plan.aircons} လုံး။ ${powerMy} ${plan.powerCount} လုံး။ နှစ်မျိုးလုံး မတပ်ပါနဲ့။`}
          en={`${plan.aircons} air conditioner${plan.aircons === 1 ? '' : 's'}. ${plan.powerCount} ${powerEn}. Do not install both solar and a generator.`}
        />
      </article>

      <article className="card">
        <h3>အရင်းအနှီးနဲ့ ဈေး · Capital and price</h3>
        <Bi
          my={`အရင်းအနှီး ${plan.capital.toLocaleString('en-US')} ကျပ်။ အလှဆင်၊ လေအေးစက်၊ ${powerMy}၊ အငှား ၂ လ၊ ကုန်ပစ္စည်း၊ ပထမလ လုပ်အားခ။ ဒါက ဒီအပတ်ကနေ ခန့်မှန်းထားတာ။`}
          en={`Capital needed: ${plan.capital.toLocaleString('en-US')} Ks. Decoration, air conditioners, one ${powerEn}, two months’ rent, opening stock, and the first month of wages. This is a planning estimate from this week.`}
        />
        <Bi my={priceLine.my} en={priceLine.en} />
        {cups > 0 && (
          <Bi
            my={`တစ်လကို ခွက် ${plan.monthlyCups} ဆိုရင် ခန့်မှန်းအမြတ် ${plan.profit.toLocaleString('en-US')} ကျပ်။ ခွက်တစ်ခွက် ကုန်ကျ ${plan.cupCost.toLocaleString('en-US')} ကျပ်။`}
            en={`At ${plan.monthlyCups} cups a month, estimated profit is ${plan.profit.toLocaleString('en-US')} Ks. Each cup costs ${plan.cupCost.toLocaleString('en-US')} Ks to make.`}
          />
        )}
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
      <h2>ဖောက်သည် တိုင်ကြားချက် · Customer complaints</h2>
      <ul>
        {plan.complaints.map((item) => (
          <li key={item.my}>{item.my} — {item.en}</li>
        ))}
      </ul>
      <h2>ဆိုင်အလှဆင် · Shop decoration</h2>
      <p>{plan.favoriteVisits > 0 ? `${plan.favoriteNameMy} / ${plan.favoriteName}: ${plan.favorite.my} · ${plan.favorite.en}` : '—'}</p>
      <h2>မီးအရန် · Power kit</h2>
      <p>{plan.aircons} aircons · {plan.powerCount} {powerEn}</p>
      <h2>အရင်းအနှီးနဲ့ ဈေး · Capital and price</h2>
      <p>{plan.capital.toLocaleString('en-US')} Ks</p>
      <p>{priceLine.my}</p>
      <p>{priceLine.en}</p>
      <p>{t('လမ်းများက OpenStreetMap။ ဆိုင်နဲ့ လူ ကိုယ်ရေးအချက်အလက်က နမူနာ။ ဒီစာရွက်က ဒီပြေးမှုကနေ။', 'Streets are OpenStreetMap. Shops and profiles are demo. This page is from this run.')}</p>
    </section>
    </>
  )
}
