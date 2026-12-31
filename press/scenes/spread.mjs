import { namedCursor } from '../cursor.mjs'
import { at, layer, paperSheet, sheet } from '../sheet.mjs'
import { createTimeline } from '../timeline.mjs'
import { createTypesetter, measure } from '../type.mjs'
import { codeFigure, designFigure, directionFigure, FIGURE } from './figures.mjs'

const TITLE =
  'Akam Hiwa, front-end developer at Ovanya, Erbil. I design it, then I build it. A cursor named Akam clicks three buttons: a button is designed in Figma, then written in React, then shipped on a page that flips from English to Kurdish.'

const LOOP = 18
const CURSOR_TRAVEL = 0.9

const buttons = [
  { x: 56, press: 1, release: 6.7 },
  { x: 174.5, press: 7.6, release: 12.5 },
  { x: 293, press: 13.4, release: 17.5 },
]
const BUTTON_Y = 330

const captions = [
  ['1. Design it in Figma. Move it 2px.', 'Move it back.'],
  ['2. Build it in React. Remember those', '2px. Fix those 2px.'],
  ['3. Ship it in both directions.', 'Only the padding complained.'],
]

const editionNotes = {
  day: 'Light mode edition. Rare. Hold on to it.',
  night: 'Dark mode edition. Very common.',
  pocket: 'Pocket edition. Same jokes, less room.',
}

const figureAt = [designFigure, codeFigure, directionFigure]

const namePlate = ({ typesetter, timeline, edition }) => {
  timeline.playOnce('misprint', 1.4, 'transform:translate(-20px,13px);opacity:0', 'transform:none;opacity:1')
  const nameInk = tone =>
    [
      typesetter.set('Akam', { x: -4, y: 158, size: 122, weight: 800, tone }),
      typesetter.set('Hiwa', { x: -4, y: 268, size: 122, weight: 800, tone }),
      typesetter.set('ئاکام هیوا', { x: 352, y: 358, size: 63.5, weight: 800, anchor: 'end', tone }),
    ].join('')
  return [
    typesetter.set('Front-end developer at Ovanya, Erbil', { y: 28, size: 16, weight: 500 }),
    layer('misprint', at(-5, 4, nameInk('accent'))),
    layer('overprint', nameInk('ink')),
    typesetter.set('I design it, then I build it.', { y: 412, size: 21, weight: 650 }),
    typesetter.set(editionNotes[edition], { y: 442, size: 13.5, weight: 500, tone: 'muted' }),
  ].join('')
}

const stage = ({ typesetter, timeline }) => {
  const scenes = buttons.map(({ x, press, release }, index) => {
    const name = `scene${index}`
    timeline.track(`beam${index}`, [
      [0, 'transform:scale(0);opacity:1'],
      [press + 0.1, 'transform:scale(0);opacity:1'],
      [press + 0.8, 'transform:scale(1);opacity:1'],
      [release - 0.3, 'transform:scale(1);opacity:1'],
      [release, 'transform:scale(1);opacity:0'],
      [LOOP, 'transform:scale(1);opacity:0'],
    ])
    timeline.showBetween(name, press + 0.2, release)
    timeline.showBetween(`caption${index}`, press + 0.3, release)
    const resting = index === 0 ? '' : ' hidden'
    const figure = figureAt[index]({ timeline, typesetter, measure, start: press + 0.2, end: release })
    return {
      light: at(x, FIGURE.height, layer(`beam${index}${resting}`, '<circle class="light" r="400"/>')),
      figure: layer(`lit ${name}${resting}`, figure),
      caption: layer(
        `caption${index}${resting}`,
        captions[index].map((line, row) => typesetter.set(line, { y: 226 + row * 18, size: 14.5, weight: 500 })).join(''),
      ),
    }
  })
  timeline.track('invitation', [
    [0, 'opacity:1'],
    [0.9, 'opacity:1'],
    [1.2, 'opacity:0'],
    [LOOP - 0.5, 'opacity:0'],
    [LOOP - 0.1, 'opacity:1'],
    [LOOP, 'opacity:1'],
  ])
  const invitation = layer(
    'invitation hidden',
    typesetter.set('Click 1, 2 or 3', { x: FIGURE.width / 2, y: 107, size: 20, weight: 600, anchor: 'middle', tone: 'muted' }),
  )
  const frame = `<rect class="line-ink" stroke-width="2" width="${FIGURE.width}" height="${FIGURE.height}" rx="6"/>`
  const clipped = `<g clip-path="url(#stage)">${scenes.map(({ light, figure }) => light + figure).join('')}${invitation}</g>`
  return `${clipped}${frame}${scenes.map(({ caption }) => caption).join('')}`
}

const controls = ({ typesetter, timeline }) =>
  buttons
    .map(({ x, press, release }, index) => {
      timeline.track(`ring${index}`, [
        [0, 'transform:scale(.8);opacity:0'],
        [press, 'transform:scale(.8);opacity:0'],
        [press + 0.05, 'transform:scale(.8);opacity:1'],
        [press + 0.9, 'transform:scale(2.1);opacity:0'],
        [LOOP, 'transform:scale(2.1);opacity:0'],
      ])
      timeline.showBetween(`lit${index}`, press, release, 0.12)
      timeline.track(`push${index}`, [
        [0, 'transform:none'],
        [press - 0.08, 'transform:none'],
        [press, 'transform:scale(.88)'],
        [press + 0.35, 'transform:none'],
        [LOOP, 'transform:none'],
      ])
      const digit = tone => typesetter.set(String(index + 1), { y: 8, size: 23, weight: 800, anchor: 'middle', tone })
      const lit = layer(`lit${index}${index === 0 ? '' : ' hidden'}`, `<circle class="accent" r="22"/>${digit('paper')}`)
      const button = layer(`push${index}`, `<circle class="paper" stroke="var(--ink)" stroke-width="2" r="22"/>${digit('ink')}${lit}`)
      return at(x, BUTTON_Y, `<circle class="line-accent ring${index} hidden" stroke-width="3" r="22"/>${button}`)
    })
    .join('')

const CURSOR_REST_Y = BUTTON_Y + 5

const moveCursor = timeline => {
  const over = ({ x }) => `transform:translate(${x}px,${CURSOR_REST_Y}px)`
  const travel = [[0, over(buttons[0])]]
  buttons.forEach((button, index) => {
    travel.push([button.press, over(button)])
    const next = buttons[index + 1]
    if (next) travel.push([next.press - CURSOR_TRAVEL, over(button)])
  })
  travel.push([LOOP - CURSOR_TRAVEL, over(buttons.at(-1))], [LOOP, over(buttons[0])])
  timeline.track('cursor-travel', travel, 'cubic-bezier(.6,0,.2,1)')

  const pressing = (lifted, touching) =>
    [
      [0, lifted],
      ...buttons.flatMap(({ press }) => [
        [press - 0.3, lifted],
        [press, touching],
        [press + 0.3, touching],
        [press + 0.9, lifted],
      ]),
      [LOOP, lifted],
    ]
  timeline.track('cursor-lift', pressing('transform:translate(5px,9px) scale(1.08)', 'transform:none'))
}

const cursor = ({ typesetter, timeline }) => {
  moveCursor(timeline)
  return `<g class="cursor-travel" transform="translate(${buttons[0].x} ${CURSOR_REST_Y})">${layer('cursor-lift', namedCursor(typesetter))}</g>`
}

const css = '.overprint{mix-blend-mode:var(--overprint)}'

const layouts = {
  open: { width: 846, height: 510, leftPage: { x: 40, y: 34, scale: 1 }, rightPage: { x: 429, y: 60, scale: 1.08 } },
  pocket: { width: 360, height: 816, leftPage: { x: 24, y: 24, scale: 0.88 }, rightPage: { x: 21, y: 438, scale: 0.9 } },
}

const place = ({ x, y, scale }, content) => at(x, y, content, scale)

export const spread = ({ edition, layout }) => {
  const typesetter = createTypesetter()
  const timeline = createTimeline(LOOP)
  const { width, height, leftPage, rightPage } = layouts[layout]
  const tools = { typesetter, timeline, edition }

  const left = place(leftPage, namePlate(tools))
  const right = place(rightPage, stage(tools) + controls(tools) + cursor(tools))

  const defs = `<clipPath id="stage"><rect width="${FIGURE.width}" height="${FIGURE.height}" rx="6"/></clipPath>`

  return sheet({
    width,
    height,
    edition,
    title: TITLE,
    css: css + timeline.css(),
    defs,
    typesetter,
    body: paperSheet(width, height) + left + right,
  })
}
