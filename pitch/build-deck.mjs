import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const PptxGenJS = require('pptxgenjs')
const { applyTheme } = require('C:/Users/Surface/.claude/skills/synced/9e42cded-4c52-42f4-85f1-00a6891bcbb0_1622ea1a-5fc4-4838-b0cf-cc84f9f5dd4f/pptx/scripts/apply_theme.js')

const THEME = {
  name: 'Kuyi',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '161616',
    lt1: 'FFFDF8',
    dk2: '5C564C',
    lt2: 'F6F1E6',
    accent1: 'FFE14A',
    accent2: '6D4AFF',
    accent3: 'E88024',
    accent4: '0F6A62',
    accent5: 'A33B2C',
    accent6: '2E9E5B',
    hlink: '6D4AFF',
    folHlink: 'E88024',
  },
}

const pres = new PptxGenJS()
pres.layout = 'LAYOUT_WIDE'
pres.author = 'Kuyi'
pres.title = 'Kuyi demo'
pres.subject = 'Hackathon day 3'
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace }

const titleBox = { name: 'title', type: 'title', x: 0.7, y: 0.42, w: 11.8, h: 0.7, fontFace: 'Calibri', fontSize: 32, bold: true, color: '161616' }
const bodyBox = { name: 'body', type: 'body', x: 0.7, y: 1.35, w: 11.8, h: 5.4, fontFace: 'Calibri', fontSize: 22, color: '161616' }

pres.defineSlideMaster({
  title: 'DARK',
  background: { color: '161616' },
  objects: [
    { rect: { x: 0, y: 0, w: 0.22, h: 7.5, fill: { color: 'FFE14A' } } },
    { placeholder: { options: { ...titleBox, y: 2.05, h: 1.9, fontSize: 44, color: 'FFFDF8' }, text: '' } },
    { placeholder: { options: { ...bodyBox, y: 4.15, h: 1.4, fontSize: 24, color: 'FFE14A' }, text: '' } },
  ],
})

pres.defineSlideMaster({
  title: 'LIGHT',
  background: { color: 'F6F1E6' },
  objects: [
    { rect: { x: 0, y: 0, w: 13.3, h: 0.12, fill: { color: 'FFE14A' } } },
    { placeholder: { options: titleBox, text: '' } },
    { placeholder: { options: bodyBox, text: '' } },
  ],
  slideNumber: { x: 12.2, y: 7.05, color: '5C564C', fontFace: 'Calibri', fontSize: 12 },
})

pres.addSection({ title: 'Pitch' })

function light(title, lines, notes) {
  const slide = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Pitch' })
  slide.addText(title, { placeholder: 'title' })
  slide.addText(lines.map((text, index) => ({ text, options: { bullet: true, breakLine: index < lines.length - 1 } })), { placeholder: 'body' })
  slide.addNotes(notes)
  return slide
}

const open = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Pitch' })
open.addText('Test the shop before you open it.', { placeholder: 'title' })
open.addText('ကူညီ  ·  University of Medicine, Mandalay', { placeholder: 'body' })
open.addNotes('Silence for a few seconds on the map. Then: this is the streets around the medical university. Do not quote a cup count until the screen shows one.')

light(
  'Opening is a bet',
  [
    'A power cut, a payday, and exam week change who buys a drink.',
    'Guessing with your savings is expensive.',
    'A month of testing should happen before the shop opens.',
  ],
  'Do not claim we already ran a month. The service is the offer. The demo is one day.',
)

light(
  'What the judges see',
  [
    'One map. The streets stay on screen.',
    'Shop A is a pre-run with the fast brain.',
    'Shop B is the live day. The badge names the brain.',
    'Then the report, a what-if, and one person.',
  ],
  '0:00 map. 0:40 decision wave. 1:25 speed to 18:00. 1:50 read the report. 2:05 read the what-if. 2:20 ask. 2:45 evidence. Read numbers off the screen. Never say 41 to 61 or 38 percent unless those exact figures are showing.',
)

light(
  'How a decision is made',
  [
    'Sixty demo people. Four times in one day.',
    'Each situation uses the survey sentence format.',
    'The fast brain answers until the badge says Qwen 4B.',
    'The card shows the probabilities and the text that was sent.',
  ],
  'If they ask accuracy: it has not been measured on held-out people. Do not invent a percent.',
)

light(
  'The month before opening',
  [
    'One run a day, with that day’s power and weather.',
    'A weekly note to the owner.',
    'The phone on screen is an example. It was not sent.',
    'After opening, real sales would be compared with the run.',
  ],
  'Telegram is a mock. Say that out loud.',
)

light(
  'Real, demo, next',
  [
    'Real: OpenStreetMap streets.',
    'Demo: eight shops, sixty profiles, this day’s story.',
    'Next: walk every shop, more survey answers, connect the GPU.',
    'Every number on the report is from the run in front of them.',
  ],
  'Q&A. Accuracy: not measured yet, we show a range from this run. Not ChatGPT: a local decision format, and the fast brain does not invent a story. Power cut: turn on solar in the what-if and read the new cup count. Money: free for a young founder to test, paid later for owners. Google Maps: not used. Privacy: the people are synthetic.',
)

const close = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Pitch' })
close.addText('Fewer shops that open and fail.', { placeholder: 'title' })
close.addText('Test it here first.', { placeholder: 'body' })
close.addNotes('Stop. Take questions. One person clicks, one person talks. If the Wi-Fi drops, the badge stays on the fast brain and the map keeps moving.')

const out = join(dirname(fileURLToPath(import.meta.url)), 'kuyi-demo.pptx')
await pres.writeFile({ fileName: out })
await applyTheme(out, THEME)
console.log(out)
