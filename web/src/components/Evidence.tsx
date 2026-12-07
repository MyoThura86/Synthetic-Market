import { useSimulation } from '../state/SimulationContext'

export function Evidence() {
  const { lang, setPanel, status, feed } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)

  return (
    <section className="page">
      <h2>{t('ဒါက တကယ်လား', 'What is real?')}</h2>
      <p className="sub">{t('ဂဏန်းအတုတွေကို ဒီစာမျက်နှာမှာ မထည့်ပါ။', 'This page does not repeat placeholder numbers.')}</p>
      <div className="evidence-grid">
        <article className="card">
          <h3>{t('တကယ်', 'Real')}</h3>
          <p>{t('OpenStreetMap လမ်းများ © OpenStreetMap contributors', 'OpenStreetMap roads © OpenStreetMap contributors')}</p>
          <p>{status.mode === 'qwen' ? t('Qwen 4B က အခု ဖြေနေတယ်။', 'Qwen 4B is answering now.') : t('Qwen မချိတ်သေးလို့ အမြန်ဦးနှောက်က ဖြေနေတယ်။', 'Qwen is not connected, so the fast brain is answering.')}</p>
          <p>{t('ဒီနေ့ သိမ်းထားတဲ့ အသုတ်', 'Saved batches today')}: {feed.length > 0 ? t('ရှိတယ်', 'yes') : t('မရှိသေး', 'not yet')}</p>
        </article>
        <article className="card">
          <h3>{t('နမူနာ', 'Demo')}</h3>
          <p>{t('ဆိုင် ၈ ဆိုင်နဲ့ သင့်ဆိုင်။ လူ ၆၀ ရဲ့ ပရိုဖိုင်။', 'The 8 shops and your shop. The 60 profiles.')}</p>
          <p>{t('နေ့ ၂၇၊ နေသာ၊ ည ၆ နာရီ မီးပြတ်က ဒီပွဲအတွက် ဇာတ်လမ်း။', 'Day 27, sunny, and the 6pm cut are the story for this demo.')}</p>
        </article>
        <article className="card">
          <h3>{t('နောက်တစ်ဆင့်', 'Next')}</h3>
          <p>{t('ကွင်းဆင်းဆိုင်မှတ်တမ်း။ စစ်တမ်းအဖြေတွေနဲ့ ထပ်လေ့ကျင့်။ ဖွင့်ပြီးမှ တကယ့်ရောင်းအားနဲ့ ယှဉ်။', 'A field walk, more survey answers, then a comparison with real sales after opening.')}</p>
        </article>
      </div>
      <button type="button" className="btn btn-primary wide" onClick={() => setPanel('sim')}>{t('မြေပုံသို့', 'Back to the map')}</button>
    </section>
  )
}
