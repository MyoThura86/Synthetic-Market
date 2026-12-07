import type { Agent } from './types'

const firstNamesF = ['Hnin', 'Thida', 'Su', 'Aye', 'May', 'Phyu', 'Nilar', 'Khin']
const firstNamesM = ['Aung', 'Zaw', 'Min', 'Ko', 'Htet', 'Lin', 'Ye', 'Soe']

function makeAgent(id: number, tier2 = false): Agent {
  const female = id % 2 === 0
  const nameBase = female
    ? firstNamesF[id % firstNamesF.length]
    : firstNamesM[id % firstNamesM.length]
  const occupationPool = ['student', 'office_worker', 'daily_wage', 'freelancer', 'shop_owner']
  const occupation = occupationPool[id % occupationPool.length]
  const homeX = 29 + (id % 8)
  const homeY = 3 + ((id * 3) % 20)
  const workX = occupation === 'student' ? 5 + (id % 5) : 16 + (id % 8)
  const workY = occupation === 'student' ? 4 + (id % 4) : 11 + (id % 6)

  return {
    id,
    name: `${female ? 'Ma' : 'Ko'} ${nameBase}`,
    age: 18 + (id % 15),
    gender: female ? 'F' : 'M',
    occupation,
    township: id % 3 === 0 ? 'Chan Aye Thar San' : id % 3 === 1 ? 'Maha Aung Myay' : 'Aung Myay Thar San',
    home: { x: homeX, y: homeY },
    work: { x: workX, y: workY },
    incomeType:
      occupation === 'student'
        ? 'parent_allowance'
        : occupation === 'daily_wage'
          ? 'daily_wage'
          : 'monthly_salary',
    incomeAmount: occupation === 'student' ? 150000 : occupation === 'daily_wage' ? 250000 : 500000,
    personality: {
      priceSensitive: 0.3 + ((id * 17) % 70) / 100,
      social: 0.2 + ((id * 13) % 80) / 100,
      novelty: 0.2 + ((id * 11) % 70) / 100,
    },
    needs: {
      wifi: occupation === 'student' || occupation === 'freelancer' ? 0.85 : 0.4,
      aircon: 0.4 + ((id * 7) % 50) / 100,
    },
    friends: [((id + 1) % 30) + 1, ((id + 5) % 30) + 1, ((id + 9) % 30) + 1],
    tier2,
    interview: tier2
      ? {
          why_not_buy:
            occupation === 'student'
              ? 'အရသာကောင်းတယ်၊ ဒါပေမဲ့ တစ်ပတ်နှစ်ခါ ၈,၀၀၀ မတတ်နိုင်ဘူး။ အရွယ်သေးရှိရင် ပိုလာမယ်။'
              : 'Power cut ရှိတဲ့နေ့မှာ generator မရှိရင် မသွားဘူး။ ဖုန်းအားသွင်းချင်လို့။',
          why_buy:
            'သူငယ်ချင်းတွေ ခေါ်လို့ သွားကြည့်တယ်။ WiFi ကောင်းပြီး ထိုင်ရတာ အဆင်ပြေတယ်။',
          generator:
            'မီးပြတ်ရင် generator ရှိတဲ့ဆိုင်ကိုပဲ သွားမယ်။ စျေးနည်းနည်းပိုပေးရင်လည်း ရတယ်။',
          payday: 'လကုန်ပိုက်ဆံရရင် ကော်ဖီဆိုင်/ဘဘယ်လ်တီ သွားပြီး treat လုပ်တတ်တယ်။',
          default: 'ဒီနေ့ အခြေအနေပေါ်မူတည်ပြီး ဆုံးဖြတ်မယ်။',
        }
      : {},
  }
}

export const agents: Agent[] = Array.from({ length: 30 }, (_, i) => {
  const id = i + 1
  // First 8 are interviewable Tier-2 personas
  return makeAgent(id, id <= 8)
})
