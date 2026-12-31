import { readFileSync, writeFileSync } from 'node:fs'
import { terminal } from './terminal.mjs'

const stats = JSON.parse(readFileSync(new URL('./stats.json', import.meta.url), 'utf8'))

for (const layout of ['wide', 'pocket']) {
  writeFileSync(new URL(`../pages/terminal-${layout}.svg`, import.meta.url), terminal({ layout, stats }))
}
