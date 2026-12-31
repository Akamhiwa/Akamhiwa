import * as icons from 'simple-icons'
import { at, layer, paperSheet, sheet } from '../sheet.mjs'
import { createTimeline } from '../timeline.mjs'
import { createTypesetter } from '../type.mjs'

const groups = [
  { heading: 'Languages', skills: [['TypeScript', 'siTypescript'], ['JavaScript', 'siJavascript'], ['HTML', 'siHtml5'], ['CSS', 'siCss'], ['Python', 'siPython']] },
  { heading: 'Front-end', skills: [['React', 'siReact'], ['Next.js', 'siNextdotjs'], ['Tailwind', 'siTailwindcss'], ['shadcn/ui', 'siShadcnui'], ['TanStack', 'siReactquery'], ['Framer', 'siFramer'], ['Zustand', null]] },
  { heading: 'Back-end', skills: [['Node.js', 'siNodedotjs'], ['NestJS', 'siNestjs'], ['Express', 'siExpress'], ['Prisma', 'siPrisma'], ['PostgreSQL', 'siPostgresql'], ['Supabase', 'siSupabase'], ['Strapi', 'siStrapi'], ['Socket.IO', 'siSocketdotio']] },
  { heading: 'Tools', skills: [['Figma', 'siFigma'], ['Git', 'siGit'], ['GitHub', 'siGithub'], ['Docker', 'siDocker'], ['Vercel', 'siVercel'], ['Electron', 'siElectron'], ['Sentry', 'siSentry']] },
]

const TITLE = `My tech stack. ${groups.map(({ heading, skills }) => `${heading}: ${skills.map(([label]) => label).join(', ')}.`).join(' ')}`
const LOOP = 12
const TILE = 52
const NO_LOGO = { hex: '443E38' }

const layouts = {
  open: { width: 846, columns: 8, cellWidth: 82, tilesLeft: 138, tilesTop: 0, left: 28, headingY: 33 },
  pocket: { width: 360, columns: 4, cellWidth: 82, tilesLeft: 0, tilesTop: 34, left: 16, headingY: 18 },
}
const ROW_HEIGHT = 88
const GROUP_GAP = 14
const PADDING = 28

const luminance = hex => {
  const [red, green, blue] = [0, 2, 4]
    .map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map(channel => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}
const logoColor = hex => (luminance(hex) > 0.4 ? '#111111' : '#FFFFFF')

const findLogo = iconName => {
  if (!iconName) return NO_LOGO
  if (!icons[iconName]) throw new Error(`simple-icons has no ${iconName}`)
  return icons[iconName]
}

const tile = ({ typesetter, label, iconName, className }) => {
  const { path, hex } = findLogo(iconName)
  const mark = path
    ? `<path transform="translate(12 12) scale(1.1667)" fill="${logoColor(hex)}" d="${path}"/>`
    : `<g style="--ink:#fff">${typesetter.set(label[0], { x: TILE / 2, y: 36, size: 29, weight: 800, anchor: 'middle' })}</g>`
  const face = `<rect width="${TILE}" height="${TILE}" rx="11" fill="#${hex}" stroke="var(--edge)" stroke-width="1.5"/>${mark}`
  return layer(className, face) + typesetter.set(label, { x: TILE / 2, y: TILE + 19, size: 13, weight: 600, anchor: 'middle' })
}

const hop = (timeline, name, order) => {
  const jumps = 0.6 + order * 0.13
  timeline.track(name, [
    [0, 'transform:none'],
    [jumps, 'transform:none'],
    [jumps + 0.22, 'transform:translateY(-9px)'],
    [jumps + 0.6, 'transform:none'],
    [LOOP, 'transform:none'],
  ])
}

export const stack = ({ edition, layout }) => {
  const typesetter = createTypesetter()
  const timeline = createTimeline(LOOP)
  const { width, columns, cellWidth, tilesLeft, tilesTop, left, headingY } = layouts[layout]
  let y = PADDING
  let order = 0
  const body = groups
    .map(({ heading, skills }) => {
      const tiles = skills.map(([label, iconName], index) => {
        const className = `hop${order}`
        hop(timeline, className, order++)
        const cellLeft = tilesLeft + (index % columns) * cellWidth + (cellWidth - TILE) / 2
        return at(cellLeft, tilesTop + Math.floor(index / columns) * ROW_HEIGHT, tile({ typesetter, label, iconName, className }))
      })
      const section = at(left, y, typesetter.set(heading, { y: headingY, size: 20, weight: 800 }) + tiles.join(''))
      y += tilesTop + Math.ceil(skills.length / columns) * ROW_HEIGHT + GROUP_GAP
      return section
    })
    .join('')
  const height = y - GROUP_GAP + 12
  return sheet({ width, height, edition, typesetter, title: TITLE, css: timeline.css(), body: paperSheet(width, height) + body })
}
