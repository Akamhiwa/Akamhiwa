import * as icons from 'simple-icons'
import { createTimeline } from './timeline.mjs'
import { createTypesetter, measure } from './type.mjs'

const palette = { ink: '#E6EDF3', muted: '#8B949E', accent: '#FF8152', good: '#56D364', line: '#30363D', screen: '#10141B', bar: '#1A2029' }
const toneCss = Object.entries(palette).map(([tone, color]) => `.${tone}{fill:${color}}`).join('')
const LOOP = 16

const skills = [
  ['TypeScript', 'siTypescript'], ['JavaScript', 'siJavascript'], ['React', 'siReact'], ['Next.js', 'siNextdotjs'], ['Tailwind', 'siTailwindcss'], ['shadcn/ui', 'siShadcnui'],
  ['TanStack', 'siReactquery'], ['Framer', 'siFramer'], ['Node.js', 'siNodedotjs'], ['NestJS', 'siNestjs'], ['Express', 'siExpress'], ['Prisma', 'siPrisma'],
  ['Postgres', 'siPostgresql'], ['Supabase', 'siSupabase'], ['Socket.IO', 'siSocketdotio'], ['Docker', 'siDocker'], ['Git', 'siGit'], ['Vercel', 'siVercel'],
]

const finalCommands = ['git commit -m "final fix"', 'git commit -m "final fix fr this time"', 'git commit -m "forgot the import, my bad"', 'git push --force  # we ball']

const layouts = {
  wide: { width: 846, columns: 9, cell: 88, left: 28, languages: { x: 462, y: 72, width: 356 }, stackTop: 284 },
  pocket: { width: 360, columns: 5, cell: 65, left: 18, languages: { x: 18, y: 290, width: 324 }, stackTop: 474 },
}

const at = (x, y, content) => `<g transform="translate(${x} ${y})">${content}</g>`

const prompt = (typesetter, command) =>
  typesetter.set('$', { size: 15, weight: 700, tone: 'accent' }) + typesetter.set(command, { x: 18, size: 15, weight: 700 })

const identity = (typesetter, stats) => {
  const figures = [
    [stats.commits.toLocaleString('en'), 'total commits'],
    [stats.lastYear.toLocaleString('en'), 'contribs, last 12 mo'],
    [`${stats.longestStreak} days`, 'longest streak'],
    [String(stats.bestDay), 'most in one day'],
  ]
  return [
    prompt(typesetter, 'whoami'),
    typesetter.set('Akam Hiwa', { y: 34, size: 26, weight: 800 }),
    typesetter.set('front-end dev @ ovanya, erbil', { y: 57, size: 14 }),
    typesetter.set('powered by kurdish tea and typescript', { y: 77, size: 14, tone: 'muted' }),
    ...figures.map(([value, label], index) =>
      at((index % 2) * 172, 112 + Math.floor(index / 2) * 44, typesetter.set(value, { size: 20, weight: 800, tone: 'good' }) + typesetter.set(label, { y: 17, size: 12.5, tone: 'muted' })),
    ),
  ].join('')
}

const topLanguages = ({ typesetter, timeline, languages, width }) => {
  const barLeft = 100
  const barWidth = width - barLeft - 58
  const rows = languages.map(({ name, color, percent }, index) => {
    const filled = Math.max((barWidth * percent) / 100, 4)
    timeline.playOnce(`fill${index}`, 1 + index * 0.15, 'transform:scaleX(0)', 'transform:none')
    return at(
      0,
      32 + index * 28,
      [
        typesetter.set(name, { size: 14 }),
        `<rect class="bar" x="${barLeft}" y="-10" width="${barWidth}" height="11" rx="3"/>`,
        at(barLeft, -10, `<rect class="fill${index}" width="${filled.toFixed(1)}" height="11" rx="3" fill="${color}"/>`),
        typesetter.set(`${percent.toFixed(1)}%`, { x: width, size: 13, anchor: 'end', tone: 'muted' }),
      ].join(''),
    )
  })
  return prompt(typesetter, 'top --languages') + rows.join('')
}

const isLight = hex => [0, 2, 4].reduce((sum, offset, index) => sum + parseInt(hex.slice(offset, offset + 2), 16) * [0.299, 0.587, 0.114][index], 0) > 165

const techStack = ({ typesetter, timeline, columns, cell }) =>
  prompt(typesetter, 'ls ./tech-stack') +
  skills
    .map(([label, iconName], index) => {
      const { hex, path } = icons[iconName]
      const jumps = 0.6 + index * 0.12
      timeline.track(`hop${index}`, [[0, 'transform:none'], [jumps, 'transform:none'], [jumps + 0.2, 'transform:translateY(-6px)'], [jumps + 0.55, 'transform:none'], [LOOP, 'transform:none']])
      const tile = `<g class="hop${index}"><rect width="38" height="38" rx="8" fill="#${hex}" stroke="${palette.line}"/><path transform="translate(8 8) scale(.9167)" fill="${isLight(hex) ? '#111' : '#fff'}" d="${path}"/></g>`
      const labelSize = Math.min(12, (12 * (cell - 4)) / measure(label, { size: 12 }))
      const caption = typesetter.set(label, { x: 19, y: 53, size: labelSize, anchor: 'middle', tone: 'muted' })
      return at((index % columns) * cell + (cell - 38) / 2, 16 + Math.floor(index / columns) * 68, tile + caption)
    })
    .join('')

const commitHistory = ({ typesetter, timeline, size }) => {
  const turn = LOOP / finalCommands.length
  const dollar = typesetter.set('$', { size, weight: 700, tone: 'accent' })
  return (
    dollar +
    finalCommands
      .map((command, index) => {
        const start = index * turn
        const width = measure(command, { size })
        timeline.track(`line${index}`, [[0, `opacity:${index ? 0 : 1}`], [Math.max(start - 0.01, 0), `opacity:${index ? 0 : 1}`], [start, 'opacity:1'], [start + turn - 0.05, 'opacity:1'], [Math.min(start + turn - 0.04, LOOP), 'opacity:0'], [LOOP, 'opacity:0']], 'linear')
        timeline.track(`type${index}`, [[0, 'transform:none'], [start, 'transform:none'], [start + 1.6, `transform:translateX(${width.toFixed(1)}px)`], [LOOP, `transform:translateX(${width.toFixed(1)}px)`]], `steps(${command.length},end)`)
        const isResting = index === finalCommands.length - 1
        const cover = `<g class="type${index}"${isResting ? ` transform="translate(${width.toFixed(1)} 0)"` : ''}><rect class="screen" x="18" y="-16" width="420" height="24"/><rect class="accent" x="20" y="-13" width="8" height="17"/></g>`
        return `<g class="line${index}"${isResting ? '' : ' opacity="0"'}>${typesetter.set(command, { x: 18, size })}${cover}</g>`
      })
      .join('')
  )
}

export const terminal = ({ layout, stats }) => {
  const typesetter = createTypesetter()
  const timeline = createTimeline(LOOP)
  const { width, columns, cell, left, languages, stackTop } = layouts[layout]
  const commitTop = stackTop + 16 + Math.ceil(skills.length / columns) * 68 + 20
  const height = commitTop + 22
  const body = [
    at(left, 72, identity(typesetter, stats)),
    at(languages.x, languages.y, topLanguages({ typesetter, timeline, languages: stats.languages, width: languages.width })),
    at(left, stackTop, techStack({ typesetter, timeline, columns, cell })),
    at(left, commitTop, commitHistory({ typesetter, timeline, size: layout === 'wide' ? 15 : 12.5 })),
  ].join('')
  const windowBar = `<path class="bar" d="M1 36V11A10 10 0 0 1 11 1H${width - 11}A10 10 0 0 1 ${width - 1} 11V36Z"/><circle cx="22" cy="19" r="6" fill="#FF5F57"/><circle cx="42" cy="19" r="6" fill="#FEBC2E"/><circle cx="62" cy="19" r="6" fill="#28C840"/>${typesetter.set('akam@erbil: ~', { x: width / 2, y: 23, size: 13, anchor: 'middle', tone: 'muted' })}`
  const title = `Akam Hiwa, front-end dev at Ovanya, Erbil. ${stats.commits} commits, longest streak ${stats.longestStreak} days. Tech stack: ${skills.map(([label]) => label).join(', ')}.`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img"><title>${title}</title><style>${toneCss}${timeline.css()}</style><defs>${typesetter.defs()}<clipPath id="window"><rect width="${width}" height="${height}" rx="10"/></clipPath></defs><g clip-path="url(#window)"><rect class="screen" width="${width}" height="${height}"/>${windowBar}${body}</g><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="10" fill="none" stroke="${palette.line}"/></svg>\n`
}
