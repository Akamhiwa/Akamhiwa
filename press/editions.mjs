const day = {
  paper: '#EDF0EE',
  ground: '#EDF0EE',
  edge: '#C3CBCD',
  block: '#D3DADF',
  ink: '#17235C',
  muted: '#4C5787',
  accent: '#EA4B1F',
  light: '#FFDD94',
  overprint: 'multiply',
}

const night = {
  paper: '#1B2342',
  ground: '#1B2342',
  edge: '#35406B',
  block: '#2B3560',
  ink: '#EEF1FB',
  muted: '#AEB9E0',
  accent: '#FF8152',
  light: '#FFDD94',
  overprint: 'normal',
}

const projected = {
  paper: '#FFF6DF',
  ground: '#FFDD94',
  block: '#F6C56B',
  ink: '#17235C',
  muted: '#6A5A6B',
  accent: '#E5441A',
  light: '#FFDD94',
}

const asVariables = tokens =>
  Object.entries(tokens)
    .map(([name, value]) => `--${name}:${value}`)
    .join(';')

export const projectedCss = `.lit{${asVariables(projected)}}`

export const editions = {
  day: `:root{${asVariables(day)}}`,
  night: `:root{${asVariables(night)}}`,
  pocket: `:root{${asVariables(day)}}@media (prefers-color-scheme:dark){:root{${asVariables(night)}}}`,
}
