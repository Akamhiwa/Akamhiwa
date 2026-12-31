import { at, layer } from '../sheet.mjs'

export const FIGURE = { width: 349, height: 200 }

const BUTTON = { x: 84.5, y: 66, width: 180, height: 64 }
const buttonLabel = (typesetter, tone) =>
  typesetter.set('Click me', { x: FIGURE.width / 2, y: 107, size: 25, weight: 700, anchor: 'middle', tone })

export const designFigure = ({ timeline, typesetter, start }) => {
  const nudge = start + 2
  timeline.track('nudge', [
    [0, 'transform:none'],
    [nudge, 'transform:none'],
    [nudge + 0.3, 'transform:translateX(14px)'],
    [nudge + 1.1, 'transform:translateX(14px)'],
    [nudge + 1.4, 'transform:none'],
    [timeline.duration, 'transform:none'],
  ])
  timeline.track('outline', [
    [0, 'stroke-dashoffset:1'],
    [start + 0.3, 'stroke-dashoffset:1'],
    [start + 1.3, 'stroke-dashoffset:0'],
    [timeline.duration, 'stroke-dashoffset:0'],
  ])
  const { x, y, width, height } = BUTTON
  const guides = `<path class="line-muted" stroke-width="1" stroke-dasharray="4 5" opacity=".6" d="M0 ${y}H349M0 ${y + height}H349M${x} 0V200M${x + width} 0V200"/>`
  const handles = [[x, y], [x + width, y], [x, y + height], [x + width, y + height]]
    .map(([cornerX, cornerY]) => `<rect class="paper" stroke="var(--accent)" stroke-width="2" x="${cornerX - 5}" y="${cornerY - 5}" width="10" height="10"/>`)
    .join('')
  const size = at(FIGURE.width / 2, y + height + 14, `<rect class="accent" x="-38" width="76" height="24" rx="4"/>${typesetter.set('180 x 64', { y: 17, size: 14, weight: 700, anchor: 'middle', tone: 'paper' })}`)
  const drawing = `<rect class="line-accent outline" stroke-width="2.5" pathLength="1" stroke-dasharray="1" x="${x}" y="${y}" width="${width}" height="${height}"/>${buttonLabel(typesetter, 'ink')}${handles}${size}`
  return guides + layer('nudge', drawing)
}

const codeLines = [
  { indent: 0, parts: [['<Button', 'accent']] },
  { indent: 26, parts: [['size=', 'muted'], ['"large"', 'ink']] },
  { indent: 26, parts: [['onClick=', 'muted'], ['{ship}', 'ink']] },
  { indent: 0, parts: [['>', 'accent']] },
  { indent: 26, parts: [['Click me', 'ink']] },
  { indent: 0, parts: [['</Button>', 'accent']] },
]

export const codeFigure = ({ timeline, typesetter, measure, start }) =>
  codeLines
    .map(({ indent, parts }, row) => {
      const typed = start + 0.3 + row * 0.4
      timeline.track(`code${row}`, [
        [0, 'transform:translateX(-14px);opacity:0'],
        [typed, 'transform:translateX(-14px);opacity:0'],
        [typed + 0.3, 'transform:none;opacity:1'],
        [timeline.duration, 'transform:none;opacity:1'],
      ])
      const y = 36 + row * 28
      let x = 52 + indent
      const code = parts
        .map(([text, tone]) => {
          const placed = typesetter.set(text, { x, y, size: 19, weight: 600, tone })
          x += measure(text, { size: 19, weight: 600 })
          return placed
        })
        .join('')
      const lineNumber = typesetter.set(String(row + 1), { x: 30, y, size: 14, anchor: 'end', tone: 'muted' })
      return lineNumber + layer(`code${row}`, code)
    })
    .join('')

const pageParts = [
  { x: 224, y: 60, width: 104, height: 122, tone: 'block' },
  { x: 22, y: 20, width: 26, height: 18, tone: 'accent' },
  { x: 236, y: 26, width: 24, height: 6, tone: 'muted' },
  { x: 270, y: 26, width: 24, height: 6, tone: 'muted' },
  { x: 304, y: 26, width: 24, height: 6, tone: 'muted' },
  { x: 22, y: 124, width: 150, height: 7, tone: 'muted' },
  { x: 22, y: 139, width: 112, height: 7, tone: 'muted' },
  { x: 22, y: 160, width: 74, height: 22, tone: 'accent' },
]

export const directionFigure = ({ timeline, typesetter, start, end }) => {
  const flip = start + 1.3
  timeline.showBetween('greeting-latin', start, flip + 0.35, 0.2)
  timeline.showBetween('greeting-kurdish', flip + 0.15, end + 0.4, 0.3)
  const blocks = pageParts
    .map(({ x, y, width, height, tone }, index) => {
      const mirrored = `transform:translateX(${FIGURE.width - width - 2 * x}px)`
      const turns = flip + index * 0.05
      timeline.track(`mirror${index}`, [
        [0, 'transform:none'],
        [turns, 'transform:none'],
        [turns + 0.8, mirrored],
        [timeline.duration, mirrored],
      ])
      return `<rect class="${tone} mirror${index}" x="${x}" y="${y}" width="${width}" height="${height}" rx="4"/>`
    })
    .join('')
  return [
    blocks,
    layer('greeting-latin hidden', typesetter.set('Hello', { x: 20, y: 105, size: 50, weight: 800 })),
    layer('greeting-kurdish hidden', typesetter.set('سڵاو', { x: 329, y: 105, size: 50, weight: 800, anchor: 'end' })),
  ].join('')
}
