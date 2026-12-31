import { mkdirSync, writeFileSync } from 'node:fs'
import { linkKeys } from './scenes/links.mjs'
import { spread } from './scenes/spread.mjs'
import { stack } from './scenes/stack.mjs'

const outputFolder = new URL('../pages/', import.meta.url)

const desktopRuns = [
  { suffix: 'day', edition: 'day', layout: 'open' },
  { suffix: 'night', edition: 'night', layout: 'open' },
]
const allRuns = [...desktopRuns, { suffix: 'pocket', edition: 'pocket', layout: 'pocket' }]

const print = (scenes, runs) => {
  for (const [name, scene] of Object.entries(scenes)) {
    for (const { suffix, edition, layout } of runs) {
      const svg = scene({ edition, layout })
      writeFileSync(new URL(`${name}-${suffix}.svg`, outputFolder), svg)
      console.log(`${name}-${suffix}.svg ${(svg.length / 1024).toFixed(1)} KB`)
    }
  }
}

mkdirSync(outputFolder, { recursive: true })
print({ spread, stack }, allRuns)
print(linkKeys, desktopRuns)
