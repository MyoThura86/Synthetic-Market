import { CHOICE_LABEL } from '../demo/places'
import { PRICE_MAX, type ChoiceKey } from '../demo/types'
import { weekPlan } from '../sim/report'
import { useSimulation } from '../state/SimulationContext'
import { Mark } from './Icons'
import { MonthCost } from './MonthCost'

function Bi({ my, en }: { my: string; en: string }) {
  return <p className="bi"><span>{my}</span><span>{en}</span></p>
}

export function Results() {
  const { lang, people, cups, revenue, price, power, setPanel, setAskReturn, status, highlight, setHighlight, run, done, day, limit, monthDone, continueWeek } = useSimulation()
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
      ? t('နည်းနည်းစိုးရိမ်ရတယ်။ ပြင်လို့ရပါသေးတယ်။', 'Risky, and it can be fixed')
      : t('ဒီနေ့ မစသေးဘူး', 'The day has not started')
  const plan = weekPlan(people, price, power, cups, day)
  const powerMy = plan.powerKind === 'solar' ? 'ဆိုလာ' : 'မီးစက်'
  const powerEn = plan.powerKind === 'solar' ? 'solar' : 'generator'
  const priceLine = cups === 0
    ? { my: 'ခွက်မရှိသေးလို့ ဈေးမပြင်ရသေးပါ။ Simulation ကို အရင်စလိုက်ပါ။', en: 'No cups yet, so there is no price change. Run the week first.' }
    : plan.uncovered
      ? { my: `တစ်လ ခွက် ${plan.monthlyCups} ဆိုရင် ၂၀,၀၀၀ ကျပ်တောင် လစဉ်စရိတ် မကာမိသေးဘူး။ ဈေးကို ၂၀,၀၀၀ ထားပါ။ ခွက်ပိုရမှ အရင်းပြန်ရမယ်။`, en: `At ${plan.monthlyCups} cups a month, even ${PRICE_MAX.toLocaleString('en-US')} Ks does not cover the monthly costs. Set the price to ${PRICE_MAX.toLocaleString('en-US')} Ks. The capital comes back only after there are more cups.` }
      : price >= plan.priceNext
        ? { my: `Signature drink ${price.toLocaleString('en-US')} ကျပ်က ၅,၀၀၀–၂၀,၀၀၀ ထဲမှာရှိပြီး အမြတ်ရနေပြီ။ မပြောင်းပါနဲ့။`, en: `The signature drink at ${price.toLocaleString('en-US')} Ks is inside 5,000–20,000 and already makes a profit. Keep it.` }
        : { my: `Signature drink ကို ${price.toLocaleString('en-US')} ကနေ ${plan.priceNext.toLocaleString('en-US')} ကျပ် တင်ပါ။ အမြတ်ရဖို့ ဒီဈေးလိုတယ်။`, en: `Raise the signature drink from ${price.toLocaleString('en-US')} to ${plan.priceNext.toLocaleString('en-US')} Ks. That price is what this week needs to make a profit.` }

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
        <article className="stat"><p>{done ? t(`${day} ရက် ခွက်`, `Cups in ${day} days`) : t('ခွက်', 'Cups')}</p><strong>{cups}</strong></article>
        <article className="stat"><p>{t('ဝင်ငွေ', 'Revenue')}</p><strong>{revenue.toLocaleString('en-US')} {t('ကျပ်', 'Ks')}</strong></article>
        <article className="stat"><p>{t('လာသူ / ဆုံးဖြတ်သူ', 'Came / decided')}</p><strong>{cups} / {decided.length}</strong></article>
        <article className="stat"><p>Brain</p><strong>{status.mode === 'qwen' ? 'Qwen' : t('အမြန်', 'Fast')}</strong></article>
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
        <p className="source-tag">{t('တန်းကို နှိပ်ရင် အဲဒီလူတွေ မြေပုံပေါ် လင်းလာမယ်။', 'Tap a bar and those people light up on the map.')}</p>
      </article>

      <article className="card">
        <h3 className="with-icon"><Mark name="complaints" size={18} />ဖောက်သည် တိုင်ကြားချက် · Customer complaints</h3>
        {plan.complaints.length === 0 && <Bi my="မလာတဲ့အကြောင်း မရှိသေးဘူး။" en="No complaints yet." />}
        {plan.complaints.map((item) => (
          <Bi key={item.my} my={`${item.my} (${item.n})`} en={item.en} />
        ))}
      </article>

      <article className="card">
        <h3 className="with-icon"><Mark name="decor" size={18} />ဆိုင်အလှဆင် · Shop decoration</h3>
        <Bi
          my={plan.favoriteVisits > 0 ? `လူတွေ အကြိုက်ဆုံးက ${plan.favoriteNameMy} — ${plan.favorite.my}။ ဒီအလှဆင်ကို သင့်ဆိုင်မှာ သုံးပါ။` : 'တစ်ပတ် မကုန်သေးလို့ ဘယ်အလှဆင်က အကြိုက်ဆုံးလဲ မပြောနိုင်သေးပါ။'}
          en={plan.favoriteVisits > 0 ? `People’s favorite is ${plan.favoriteName} — ${plan.favorite.en}. Use this decoration in your shop.` : 'The week has no visits yet, so there is no favorite decoration.'}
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
        <h3 className="with-icon"><Mark name="power" size={18} />မီးအရန် · Power kit</h3>
        <Bi
          my={`လေအေးစက် ${plan.aircons} လုံး။ ${powerMy} ${plan.powerCount} လုံး။ နှစ်မျိုးလုံး မတပ်ပါနဲ့။`}
          en={`${plan.aircons} air conditioner${plan.aircons === 1 ? '' : 's'}. ${plan.powerCount} ${powerEn}. Do not install both solar and a generator.`}
        />
      </article>

      <article className="card">
        <h3 className="with-icon"><Mark name="total" size={18} />လစဉ်စရိတ် · Monthly cost</h3>
        <MonthCost plan={plan} />
      </article>

      {done && (
        <article className="card">
          <h3 className="with-icon"><Mark name="capital" size={18} />အရင်းအနှီး · Opening capital</h3>
          {plan.costs.map((item) => (
            <Bi key={item.key} my={`${item.my} — ${item.value.toLocaleString('en-US')} ကျပ်`} en={`${item.en} — ${item.value.toLocaleString('en-US')} Ks`} />
          ))}
          <Bi
            my={`စုစုပေါင်း အရင်းအနှီး ${plan.capital.toLocaleString('en-US')} ကျပ်။ ဒီတစ်ပတ် simulation ပြီးမှ ခန့်မှန်းထားတာ။`}
            en={`Opening capital ${plan.capital.toLocaleString('en-US')} Ks. Counted after this week’s simulation.`}
          />
        </article>
      )}

      <article className="card">
        <h3 className="with-icon"><Mark name="capital" size={18} />ဈေး · Price</h3>
        <Bi my={priceLine.my} en={priceLine.en} />
        {cups > 0 && (
          <Bi
            my={`တစ်လ ခွက် ${plan.monthlyCups} ဆိုရင် အမြတ်ခန့် ${plan.profit.toLocaleString('en-US')} ကျပ်။ ခွက်တစ်ခွက် လုပ်ရင် ${plan.cupCost.toLocaleString('en-US')} ကျပ် ကုန်တယ်။`}
            en={`At ${plan.monthlyCups} cups a month, estimated profit is ${plan.profit.toLocaleString('en-US')} Ks. Each cup costs ${plan.cupCost.toLocaleString('en-US')} Ks to make.`}
          />
        )}
      </article>

      <article className="card">
        <h3>{t('နောက်ဆက်တွဲ', 'Follow-up')}</h3>
        <div className="follow-strip">
          <span>Day 0</span><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Open</span>
        </div>
        <p className="muted">{run === 'prerun' ? t('Shop A က အရင်တစ်ခေါက် simulation။', 'Shop A is the pre-run day.') : t('Shop B က အခု simulation။', 'Shop B is today’s live day.')}</p>
        <div className="telegram">
          <b>{t('Telegram ဥပမာ · မပို့ရသေး', 'Telegram example · not sent')}</b>
          <p>{t(`ဒီနေ့ ခွက် ${cups}။ မီးအရန် ${power === 'none' ? 'မရှိ' : 'ရှိ'}။ တကယ့်လမှာ ဒီစာကို ပို့မယ်။`, `Today: ${cups} cups. Backup power: ${power}. A real month would send this note.`)}</p>
        </div>
      </article>

      <div className="actions">
        {done && !monthDone && (
          <button type="button" className="btn yellow" onClick={continueWeek}>
            {t(`နောက်အပတ် ဆက်မယ် · ${limit + 7 > 28 ? 28 : limit + 7} ရက်အထိ`, `Run the next week · through day ${Math.min(28, limit + 7)}`)}
          </button>
        )}
        {monthDone && <p className="muted">{t('တစ်လ ပြည့်ပြီ။', 'The month is complete.')}</p>}
        <button type="button" className="btn btn-outline" onClick={() => { setAskReturn('results'); setPanel('interview') }}>{t('ဖောက်သည်ကို မေး', 'Ask a person')}</button>
        <button type="button" className="btn btn-primary" onClick={() => setPanel('whatif')}>{t('What-if စမ်း', 'Try a what-if')}</button>
        <button type="button" className="btn" onClick={() => window.print()}>{t('ပရင့်', 'Print')}</button>
      </div>
    </section>
    <section className="print-sheet">
      <p className="kicker">ကူညီ · {run === 'prerun' ? 'Shop A' : 'Shop B'} · {done ? `${day} days` : `Day ${day} of ${limit}`}</p>
      <h1>{title}</h1>
      <p>{t('ဆေးတက္ကသိုလ်ဝန်းကျင် · ၇ ရက် · လူ ၆၀', 'University of Medicine area · 7 days · 60 demo people')}</p>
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
      <h2>လစဉ်စရိတ် · Monthly cost</h2>
      <p>{plan.monthlyTotal.toLocaleString('en-US')} Ks · rent {plan.monthly[0].value.toLocaleString('en-US')} + wages {plan.monthly[1].value.toLocaleString('en-US')} + power {plan.monthly[2].value.toLocaleString('en-US')} + ingredients {plan.monthly[3].value.toLocaleString('en-US')}</p>
      {done && (
        <>
          <h2>အရင်းအနှီး · Opening capital</h2>
          <ul>
            {plan.costs.map((item) => (
              <li key={item.key}>{item.my} · {item.en} — {item.value.toLocaleString('en-US')} Ks</li>
            ))}
          </ul>
          <p>{plan.capital.toLocaleString('en-US')} Ks</p>
        </>
      )}
      <h2>ဈေး · Price</h2>
      <p>{priceLine.my}</p>
      <p>{priceLine.en}</p>
      <p>{t('လမ်းက OpenStreetMap။ ဆိုင်နဲ့ လူတွေရဲ့ ကိုယ်ရေးအချက်အလက်က နမူနာ။ ဒီစာရွက်က ဒီ simulation ကနေ။', 'Streets are OpenStreetMap. Shops and profiles are demo. This page is from this run.')}</p>
    </section>
    </>
  )
}
