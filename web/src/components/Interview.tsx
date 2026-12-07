import { useState } from 'react'
import type { Person } from '../demo/types'
import { useSimulation } from '../state/SimulationContext'

const QUESTIONS = [
  { my: 'ဒီနေ့ ဘာလို့ မလာတာလဲ?', en: 'Why didn’t you come today?' },
  { my: 'ဘာဖြစ်ရင် လာမလဲ?', en: 'What would make you come?' },
  { my: 'ဈေးဘယ်လောက်ဆို အဆင်ပြေလဲ?', en: 'What price is okay?' },
  { my: 'ဘယ်အချိန် အလာများလဲ?', en: 'When do you usually come?' },
]

function reply(person: Person, index: number, price: number) {
  if (index === 0) {
    return person.choice === 'cafe_b'
      ? `${person.name} ဒီနေ့ လာခဲ့တယ်။ ${person.reason}`
      : person.reason || `${person.name} မဆုံးဖြတ်ရသေးဘူး။`
  }
  if (index === 1) {
    return person.reason.includes('မီး')
      ? 'မီးလင်းနေရင်၊ ဒါမှမဟုတ် ဆိုလာရှိရင် လာမယ်။'
      : `ဈေး ${Math.max(800, price - 500).toLocaleString('en-US')} ကျပ်လောက်ဆို ပိုလွယ်တယ်။`
  }
  if (index === 2) {
    return `ပိုက်ဆံ ${person.wallet.toLocaleString('en-US')} ကျပ် ကျန်တယ်။ ${Math.min(person.wallet, 2500).toLocaleString('en-US')} ကျပ်အောက်ဆို စဉ်းစားမယ်။`
  }
  return person.group === 'student' ? 'နေ့လည်နဲ့ ညနေ စာကျက်ချိန်။' : 'နေ့လည်စာနဲ့ ညနေ။'
}

export function Interview() {
  const { lang, people, price, selectPerson, selectedId } = useSimulation()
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
      <h2>{t('လူတစ်ယောက်ကို မေးပါ', 'Ask one person')}</h2>
      <p className="sub">{t('အဖြေက သူ့ဒီနေ့အခြေအနေနဲ့ ဆုံးဖြတ်ချက်ကနေ ဖြည့်ထားတာ။ စကားအသစ် မဖန်တီးပါ။', 'Answers are filled from this person’s day. They are not newly written by a chat model.')}</p>
      <div className="people-list">
        {list.length === 0 && <p className="muted">{t('အရင်နေ့ကို ဖွင့်ပါ။', 'Run the day first.')}</p>}
        {list.map((person) => (
          <button
            key={person.id}
            type="button"
            className={`interview-card ${selected?.id === person.id ? 'on' : ''}`}
            onClick={() => { selectPerson(person.id); setChat([]) }}
          >
            <strong>{person.name}</strong>
            <span>{person.age} · {person.occupation}</span>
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
                <p className="chat-source">{t('ဒီလူရဲ့ simulation ကနေ', 'From this person’s simulation')} · {selected.brain === 'qwen' ? 'Qwen' : t('အမြန်ဦးနှောက်', 'fast brain')}</p>
              </div>
            ))}
          </div>
        </article>
      )}
    </section>
  )
}
