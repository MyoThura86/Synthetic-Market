import { useSimulation } from '../state/SimulationContext'


export function Evidence() {
  const { lang, setPanel, status, feed } = useSimulation()
  const t = (my: string, en: string) => (lang === 'my' ? my : en)

  return (
    <section className="page">
      <h2>{t('ဒီအချက်တွေက အမှန်တကယ် ဟုတ်လို့လား', 'What is real?')}</h2>
      <p className="sub">{t('ဒီစာမျက်နှာမှာ အတုဂဏန်း မထည့်ထားပါ။', 'This page does not repeat placeholder numbers.')}</p>
      <div className="evidence-grid">
        <article className="card">
          <h3>{t('အမှန်တကယ်', 'Real')}</h3>
          <p>{t('OpenStreetMap လမ်းများ © OpenStreetMap contributors', 'OpenStreetMap roads © OpenStreetMap contributors')}</p>
          {status.mode === 'qwen' && <p>{t('Qwen 4B က အခု ဖြေနေတယ်။', 'Qwen 4B is answering now.')}</p>}
          <p>{t('တစ်နေ့တာ မှတ်ထားသော batches', 'Saved batches today')}: {feed.length > 0 ? t('ရှိတယ်', 'yes') : t('မရှိသေး', 'not yet')}</p>
        </article>
        <article className="card">
          <h3>{t('နမူနာ', 'Demo')}</h3>
          <p>{t('ဆိုင် ၈ ဆိုင်နဲ့ သင့်ဆိုင်။ လူ ၆၀ ရဲ့ ကိုယ်ရေးအချက်အလက်။', 'The 8 shops and your shop. The 60 profiles.')}</p>
          <p>{t('၇ ရက်။ ရာသီဥတု၊ မီးပြတ်၊ စာမေးပွဲက နေ့အလိုက် ပြောင်းတယ်။ Accuracy ကို မတိုင်းရသေးလို့ ရာခိုင်နှုန်း မပြပါ။', 'Seven days. Weather, the power cut, and exams change by day. Accuracy is not measured, so there is no percentage.')}</p>
        </article>
        <article className="card">
          <h3>{t('နောက်တစ်ဆင့်', 'Next')}</h3>
          <p>{t('ကွင်းဆင်းဆိုင်မှတ်တမ်း၊ စစ်တမ်းအဖြေတွေနဲ့ ထပ်လေ့ကျင့် ဖွင့်ပြီးမှ တကယ့်ရောင်းအားနဲ့ ယှဉ်။', 'A field walk, more survey answers, then a comparison with real sales after opening.')}</p>
        </article>
      </div>
      <button type="button" className="btn btn-primary wide" onClick={() => setPanel('sim')}>{t('မြေပုံသို့', 'Back to the map')}</button>
    </section>
  )
}
