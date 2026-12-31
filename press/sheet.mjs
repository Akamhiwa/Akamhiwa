import { editions, projectedCss } from './editions.mjs'

const toneCss = ['paper', 'edge', 'block', 'ink', 'muted', 'accent', 'light', 'ground']
  .map(tone => `.${tone}{fill:var(--${tone})}.line-${tone}{fill:none;stroke:var(--${tone});stroke-linecap:round;stroke-linejoin:round}`)
  .join('')

const escapeXml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export const sheet = ({ width, height, title, edition, css = '', defs = '', typesetter, body }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(title).replace(/"/g, '&quot;')}"><title>${escapeXml(title)}</title><style>${editions[edition]}${toneCss}${projectedCss}.hidden{opacity:0}${css}</style><defs>${typesetter.defs()}${defs}</defs>${body}</svg>\n`

export const at = (x, y, content, scale = 1) =>
  `<g transform="translate(${x} ${y})${scale === 1 ? '' : ` scale(${scale})`}">${content}</g>`

export const paperSheet = (width, height) =>
  `<path class="edge" d="M4 6H${width - 2}V${height}H4Z"/><path class="paper" d="M0 0H${width - 5}V${height - 5}H0Z"/>`

export const layer = (className, content) => `<g class="${className}">${content}</g>`
