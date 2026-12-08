import type { weekPlan } from '../sim/report'
import { Mark } from './Icons'

type Plan = ReturnType<typeof weekPlan>

export function MonthCost({ plan }: { plan: Plan }) {
  return (
    <>
      <p className="bi cost-note">
        <span>တိုင်းထားတဲ့ ဘေလ် မဟုတ်ပါ။ ဆိုင်ငယ်တစ်ဆိုင်လို့ ခန့်မှန်းထားတဲ့ ဂဏန်းပါ။ တစ်လခွက် = ဒီတစ်ပတ်ခွက် × ၃၀/၇။</span>
        <span>Not a measured bill. Planning assumptions for a small shop. Monthly cups = this week’s cups × 30/7.</span>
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
