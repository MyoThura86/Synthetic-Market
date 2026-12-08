import { useState } from 'react'
import type { Person } from '../demo/types'
import { jobLabel } from '../demo/people'
import { hashUnit } from '../sim/format'
import { useSimulation } from '../state/SimulationContext'

const QUESTIONS = [
  { my: 'ဒီနေ့ ဘာလို့ မလာတာလဲ?', en: 'Why didn’t you come today?' },
  { my: 'ဘာဖြစ်ရင် လာမလဲ?', en: 'What would make you come?' },
  { my: 'ဈေးဘယ်လောက်ဆို အဆင်ပြေလဲ?', en: 'What price is okay?' },
  { my: 'ဘယ်အချိန် အလာများလဲ?', en: 'When do you usually come?' },
]

function pick(seed: string, lines: string[]) {
  return lines[Math.floor(hashUnit(seed) * lines.length)] ?? lines[0]
}

function whyNot(person: Person, price: number) {
  if (!person.choice) return `${person.name} မဆုံးဖြတ်ရသေးဘူး။`
  if (person.choice === 'cafe_b') return `${person.name} ဒီနေ့ လာခဲ့တယ်။ ${person.reason}`
  const priceText = price.toLocaleString('en-US')
  const mine = person.gender === 'F' ? 'ကျွန်မအတွက်' : person.gender === 'M' ? 'ကျွန်တော့်အတွက်' : 'ကိုယ့်အတွက်'
  let lines = [
    `${priceText} ကျပ်က နေ့တိုင်းသောက်ဖို့ များတယ်။`,
    'သူငယ်ချင်းတွေ အဲဒီဆိုင်ကို မရွေးလို့ တစ်ယောက်တည်း မသွားချင်ဘူး။',
    'လမ်းလျှောက်ရတာ ဝေးတယ်။ စာသင်ချိန်နဲ့ မကိုက်ဘူး။',
    'ထိုင်ခုံပြည့်နေမှာ စိုးလို့ ဂိတ်ဝကပဲ ဝင်လိုက်တယ်။',
    'ဒီနေ့ တစ်ခွက် သောက်ပြီးသားမို့ ထပ်မဝယ်တော့ဘူး။',
    'ဆိုင်ရှေ့မှာ ဆိုင်ကယ်တွေ ပိတ်နေလို့ မဝင်ဖြစ်ဘူး။',
  ]
  if (person.reason.includes('မီး') || person.needsAircon >= 4) {
    lines = lines.concat([
      'မီးပြတ်ချိန်ဆို ပူလို့ ထိုင်လို့မရဘူး။ ဖုန်းလည်း အားကုန်တယ်။',
      'မီးအရန်မရှိရင် စာမကျက်နိုင်လို့ မလာဘူး။',
      'ညနေမီးပျက်ရင် အိမ်ပြန်တာက ပိုကောင်းတယ်။',
      'လေအေးမရှိ၊ မီးလည်း မသေချာလို့ မဝင်ဘူး။',
      'မီးစက်သံ ဆူလွန်းရင် စကားမပြောနိုင်ဘူး။',
    ])
  }
  if (person.choice === 'home') {
    lines = lines.concat([
      'ပိုက်ဆံမကျန်လို့ အိမ်က ရေနွေးကြမ်းပဲ သောက်လိုက်တယ်။',
      'လစာမရခင်မို့ ကော်ဖီဖြတ်ထားတယ်။',
      'ပင်ပန်းလို့ အိပ်ရာကနေ မထဘူး။',
      'အိမ်က ချက်ပြီးသား ရှိလို့ မဝယ်တော့ဘူး။',
      'မိုးရွာမယ့်ပုံရှိလို့ အပြင်မထွက်ဘူး။',
    ])
  }
  if (person.choice === 'tea_shop' || person.choice === 'unique_tea' || person.choice === 'min_thiha') {
    lines = lines.concat([
      'လက်ဖက်ရည်ဆိုင်က ပိုသက်သာတယ်။ နေ့တိုင်းဖို့ ဒါပဲ တတ်တယ်။',
      'လက်ဖက်ရည်ဆိုင်မှာ သူငယ်ချင်းတွေ စောင့်နေတယ်။',
      'လက်ဖက်ရည်တစ်ခွက်နဲ့ မုန့်တစ်ချပ်က ပိုဝတယ်။',
      'အကျင့်ရှိတဲ့ဆိုင်ကိုပဲ သွားတယ်။ ဆိုင်အသစ် စမ်းဖို့ မအားဘူး။',
      'စျေးက ကွာလွန်းလို့ လက်ဖက်ရည်ဘက်ကို ပြန်ရွေးလိုက်တယ်။',
      'လက်ဖက်ရည်ဆိုင်က မှာရတာ မြန်တယ်။ နောက်ကျနေပြီ။',
    ])
  }
  if (person.choice === 'bubble_tea') {
    lines = lines.concat([
      'ပူလို့ အေးတဲ့သောက်စရာပဲ လိုချင်တယ်။',
      'ပုလဲလက်ဖက်ရည်က ပိုသောက်ချင်နေတာ။',
      'ကော်ဖီက ခါးလွန်းတယ်။ ချိုတဲ့ဖက်ကို ရွေးလိုက်တယ်။',
      'ရေခဲပါတဲ့ဖက်က ဒီနေ့ ခံစားချက်နဲ့ ပိုကိုက်တယ်။',
    ])
  }
  if (person.choice === 'premium_cafe' || person.choice === 'moe_wai' || person.choice === 'sp_bakery') {
    lines = lines.concat([
      'မီးနဲ့ wifi သေချာတဲ့ဆိုင်ကိုပဲ ထိုင်ချင်တယ်။',
      'အရင်က သောက်နေကျ ကော်ဖီဆိုင်မှာပဲ ယူလိုက်တယ်။',
      'မုန့်ပါ ပါတဲ့ဆိုင်က ပိုတန်တယ်။',
      'ကော်ဖီအရသာက အဲဒီဆိုင်မှာ ပိုကျင်တယ်။',
    ])
  }
  if (person.choice === 'thirty_oven' || person.choice === 'sp_bakery') {
    lines = lines.concat([
      'မုန့်ပါတဲ့ဆိုင်က ပိုတန်တယ်။ ကော်ဖီတစ်ခွက်တည်း မဝယ်ဖြစ်ဘူး။',
      'ပေါင်မုန့်က ဒီနေ့ပဲ စားချင်လို့ အဲဒီဆိုင်ကို ဝင်လိုက်တယ်။',
    ])
  }
  if (person.choice === 'hostel_tea') {
    lines = lines.concat([
      'အဆောင်နားက လက်ဖက်ရည်က ပိုနီးပြီး ပိုသက်သာတယ်။',
      'ဟော့စတယ်ရှေ့က ဆိုင်မှာ သူငယ်ချင်းတွေ ရှိပြီးသား။',
    ])
  }
  if (person.choice === 'white_coat' || person.choice === 'anatomy') {
    lines = lines.concat([
      'စာကျက်ဖို့ wifi သေချာတဲ့ဆိုင်ကိုပဲ ထိုင်တယ်။',
      'ဆေးရုံဝန်ထမ်းတွေ ထိုင်နေကျဆိုင်မှာပဲ ယူလိုက်တယ်။',
    ])
  }
  if (person.choice === 'night_pearls') {
    lines = lines.concat([
      'ညဘက်ဖွင့်တဲ့ ပုလဲဆိုင်က ပိုအဆင်ပြေတယ်။',
      'ချိုတဲ့အေးတဲ့ဖက်ပဲ သောက်ချင်လို့ ပုလဲဆိုင်ကို ရွေးလိုက်တယ်။',
    ])
  }
  if (person.choice === 'lotteria' || person.choice === 'mingalabar') {
    lines = lines.concat([
      'ဆာလို့ ထမင်းစားမယ့်ဆိုင်ကို သွားလိုက်တယ်။ ကော်ဖီမဝယ်ဖြစ်ဘူး။',
      'နေ့လည်စာအရင် စားရမယ်။ သောက်စရာက နောက်မှ။',
      'သူငယ်ချင်းက ထမင်းစားဖို့ ခေါ်လို့ မလာဖြစ်ဘူး။',
      'ဟင်းပွဲတစ်ပွဲက ကော်ဖီတစ်ခွက်ထက် ပိုဝတယ်။',
    ])
  }
  if (person.group === 'student') {
    lines = lines.concat([
      'စာသင်ချိန်နီးနေလို့ ဂိတ်ဝက လက်ဖက်ရည်ပဲ ဝင်လိုက်တယ်။',
      'စာကြည့်တိုက်မှာ နေမယ်။ ဆိုင်ထိ အချိန်မရဘူး။',
      'အုပ်စုစာကျက်တာ ရှိလို့ ဆိုင်ကို မရောက်ဘူး။',
    ])
  }
  if (person.priceSensitivity >= 4) {
    lines = lines.concat([
      `${priceText} ကျပ်က ${mine} ဈေးကြီးတယ်။`,
      'တစ်ပတ် တစ်ခါလောက်ပဲ ဒီဈေးကို တတ်နိုင်တယ်။',
      'လျှော့ဈေး ဒါမှမဟုတ် သေးတဲ့ခွက်ရှိရင် စဉ်းစားမယ်။',
    ])
  }
  return pick(`${person.id}:why`, lines)
}

function okayAnswer(person: Person, price: number) {
  const ok = person.okayPrice.toLocaleString('en-US')
  const wallet = person.wallet.toLocaleString('en-US')
  const shop = price.toLocaleString('en-US')
  const lines = [
    `ပိုက်ဆံ ${wallet} ကျပ် ကျန်တယ်။ ${ok} ကျပ်အောက်ဆို စဉ်းစားမယ်။`,
    `${ok} ကျပ်ဝန်းကျင်ဆို နေ့တိုင်းလာနိုင်တယ်။ အခု ${shop} က ${person.priceSensitivity >= 4 ? 'များတယ်' : 'တစ်ခါတစ်လေ ရတယ်'}။`,
    `လက်ဖက်ရည်ဈေးနဲ့ မကွာသေးရင် လာမယ်။ ${ok} ကျပ်လောက်က အဆင်ပြေတယ်။`,
    person.group === 'student'
      ? `ကျောင်းသားဆို ${ok} ကျပ်က အမြင့်ဆုံးပဲ။`
      : `လစာထဲက ${ok} ကျပ်လောက်ပဲ သောက်စရာအတွက် ဖယ်ထားတယ်။`,
    `သူငယ်ချင်းနဲ့ဆို ${ok} ကျပ်တောင် နှစ်ခွက်မတတ်ဘူး။ တစ်ခွက်ဈေးကို အဲဒီအောက်ထားပါ။`,
    `ဒီနေ့ ပိုက်ဆံ ${wallet} ကျန်တယ်။ ${ok} ကျပ်ထက် ပိုရင် နောက်နေ့မှ။`,
    person.payday === 'daily'
      ? `နေ့စဉ်ဝင်ငွေနဲ့ ${ok} ကျပ်က လုံလောက်တယ်။ အပတ်စဉ်ဆို မတတ်ဘူး။`
      : `လစာရက်နားနီးမှ ${shop} လောက်ကို ပေးနိုင်တယ်။ ကျန်ရက်တွေ ${ok} ကျပ်။`,
  ]
  return pick(`${person.id}:price`, lines)
}

function whenAnswer(person: Person) {
  const student = [
    'နံနက် ၇ နာရီခွဲ၊ စာမသင်ခင်။',
    'နေ့လည် ၁၂ နာရီခွဲ နားချိန်။',
    'ညနေ ၃ နာရီ စာသင်ပြီး။',
    'ညနေ ၆ နာရီခွဲ၊ အဆောင်မပြန်ခင်။',
    'နေ့လည်နဲ့ ညနေ။ မနက်စာက အိမ်က စားတယ်။',
    'စာကြည့်တိုက်က ထွက်မှ။ များသောအားဖြင့် ၃ နာရီကျော်။',
  ]
  const worker = [
    'ရုံးမသွားခင် ၇ နာရီခွဲ။',
    'နေ့လည်စာချိန် ၁၂ နာရီခွဲ။',
    'ရုံးဆင်း ညနေ ၆ နာရီဝန်းကျင်။',
    'နေ့လည်တစ်ခါ၊ ညနေတစ်ခါ။ မနက်က မအားဘူး။',
    'လစာရက်ဆို ညနေပိုင်း ပိုလာတယ်။',
    person.payday === 'daily' ? 'နေ့စဉ် လက်ဖက်ရည်ချိန် ညနေ ၄ နာရီ။' : 'ရုံးပိတ်ရက်မှ နေ့လည်ကြာကြာ ထိုင်တယ်။',
  ]
  return pick(`${person.id}:when`, person.group === 'student' ? student : worker)
}

function reply(person: Person, index: number, price: number) {
  if (index === 0) return whyNot(person, price)
  if (index === 1) {
    return person.reason.includes('မီး')
      ? 'မီးလင်းနေရင်၊ ဒါမှမဟုတ် ဆိုလာရှိရင် လာမယ်။'
      : `ဈေး ${Math.max(800, price - 500).toLocaleString('en-US')} ကျပ်လောက်ဆို ပိုလွယ်တယ်။`
  }
  if (index === 2) return okayAnswer(person, price)
  return whenAnswer(person)
}

export function Interview() {
  const { lang, people, price, selectPerson, selectedId, setPanel, askReturn } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)
  const [chat, setChat] = useState<Array<{ q: string; a: string }>>([])
  const list = people.filter((person) => person.choice).slice(0, 8)
  const selected = people.find((person) => person.id === selectedId) ?? list[0]

  const ask = (index: number) => {
    if (!selected) return
    const q = t(QUESTIONS[index].my, QUESTIONS[index].en)
    setChat((current) => [...current, { q, a: reply(selected, index, price) }])
  }

  return (
    <section className="page">
      <button type="button" className="btn" onClick={() => setPanel(askReturn)}>{t('ပြန်မယ်', 'Back')}</button>
      <h2>{t('လူတစ်ယောက်ကို မေးပါ', 'Ask one person')}</h2>
      <p className="sub">{t('အဖြေက သူ့ဒီနေ့အခြေအနေကနေပဲ။ စကားအသစ် ထပ်မရေးပါ။', 'Answers are filled from this person’s day. They are not newly written by a chat model.')}</p>
      <div className="people-list">
        {list.length === 0 && <p className="muted">{t('Simulation ကို အရင်စလိုက်ပါ။', 'Run the day first.')}</p>}
        {list.map((person) => (
          <button
            key={person.id}
            type="button"
            className={`interview-card ${selected?.id === person.id ? 'on' : ''}`}
            onClick={() => { selectPerson(person.id); setChat([]) }}
          >
            <strong>{person.name}</strong>
            <span>{person.age} · {jobLabel(person.occupation, lang, person.gender)}</span>
            <em className={person.choice === 'cafe_b' ? 'loyal' : 'lost'}>{person.choice === 'cafe_b' ? t('လာတယ်', 'Came') : t('မလာဘူး', 'Did not come')}</em>
          </button>
        ))}
      </div>
      {selected && (
        <article className="card">
          <div className="quick-questions">
            {QUESTIONS.map((question, index) => (
              <button key={question.my} type="button" className="btn btn-outline" onClick={() => ask(index)}>
                {t(question.my, question.en)}
              </button>
            ))}
          </div>
          <div className="chat">
            {chat.map((turn, index) => (
              <div key={`${turn.q}-${index}`}>
                <p className="chat-bubble user">{turn.q}</p>
                <p className="chat-bubble bot">{turn.a}</p>
                <p className="chat-source">{t('ဒီလူရဲ့ simulation ကနေ', 'From this person’s simulation')}{selected.brain === 'qwen' ? ' · Qwen' : ''}</p>
              </div>
            ))}
          </div>
        </article>
      )}
    </section>
  )
}
