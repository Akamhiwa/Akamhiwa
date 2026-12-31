import { sheet } from '../sheet.mjs'
import { createTypesetter } from '../type.mjs'

const SIZE = { width: 140, height: 48 }

const key = ({ label, face, lettering }) => ({ edition }) => {
  const typesetter = createTypesetter()
  return sheet({
    ...SIZE,
    edition,
    typesetter,
    title: label,
    body: `<rect class="accent" x="1" y="5" width="138" height="42" rx="6"/><rect class="${face}" stroke="var(--ink)" stroke-width="2" x="1" y="1" width="138" height="41" rx="6"/>${typesetter.set(label, { x: 70, y: 28, size: 18, weight: 700, anchor: 'middle', tone: lettering })}`,
  })
}

export const linkKeys = {
  'link-portfolio': key({ label: 'Portfolio', face: 'ink', lettering: 'paper' }),
  'link-linkedin': key({ label: 'LinkedIn', face: 'paper', lettering: 'ink' }),
}
