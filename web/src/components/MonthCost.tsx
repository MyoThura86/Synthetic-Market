import type { weekPlan } from '../sim/report'
import { Mark } from './Icons'

type Plan = ReturnType<typeof weekPlan>

export function MonthCost({ plan }: { plan: Plan }) {
  return (
    <>
      <p className="bi cost-note">
        <span>ဒါဟာ တကယ့်တိုင်းတာထားတဲ့ ကိန်းဂဏန်း မဟုတ်ပါဘူး။ ဆိုင်ငယ်လေးတစ်ဆိုင်အတွက် ခန့်မှန်းထားတဲ့ ပမာဏပါ။ တစ်လစာ တွက်ချက်ပုံက - ဒီတစ်ပတ်စာ အရေအတွက်ကို (၃၀/၇) နဲ့ မြှောက်ထားတာပါ။</span>
        <span>Not a measured figure. An estimate for a small shop. A month is this week’s count multiplied by 30/7.</span>
      </p>
      <ul className="cost-lines">
        {plan.monthly.map((item) => (
          <li key={item.key}>
            <span className="with-icon">
              <Mark name={item.key} />
              {item.my} · {item.en}{item.detail ? ` · ${item.detail}` : ''}
            </span>
            <b>{item.value.toLocaleString('en-US')} Ks</b>
          </li>
        ))}
      </ul>
      <p className="cost-total">
        <span className="with-icon"><Mark name="total" />လစဉ်စုစုပေါင်း · Month total</span>
        <b>{plan.monthlyTotal.toLocaleString('en-US')} Ks</b>
      </p>
    </>
  )
}
