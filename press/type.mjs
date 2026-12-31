import { readFileSync } from 'node:fs'
import * as hb from 'harfbuzzjs'

const fontFile = readFileSync(new URL('./fonts/JetBrainsMono.ttf', import.meta.url))
const face = new hb.Face(new hb.Blob(fontFile))
const fontsByWeight = new Map()

const fontAtWeight = weight => {
  if (!fontsByWeight.has(weight)) {
    const font = new hb.Font(face)
    font.setVariations([new hb.Variation('wght', weight)])
    fontsByWeight.set(weight, font)
  }
  return fontsByWeight.get(weight)
}

const shapeLine = (text, weight) => {
  const buffer = new hb.Buffer()
  buffer.addText(text)
  buffer.guessSegmentProperties()
  hb.shape(fontAtWeight(weight), buffer)
  const positions = buffer.getGlyphPositions()
  return buffer.getGlyphInfos().map(({ codepoint }, index) => {
    if (codepoint === 0) throw new Error(`JetBrains Mono has no glyph for part of "${text}"`)
    return { glyphId: codepoint, ...positions[index] }
  })
}

const round = value => Number(value.toFixed(2))
const roundPath = path => path.replace(/-?\d+\.\d+/g, number => String(Math.round(Number(number))))

export const measure = (text, { size, weight = 500 }) =>
  shapeLine(text, weight).reduce((width, glyph) => width + glyph.xAdvance, 0) * (size / face.upem)

export const wrap = (text, { width, ...style }) =>
  text.split(' ').reduce((lines, word) => {
    const extended = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && measure(extended, style) <= width) return [...lines.slice(0, -1), extended]
    return [...lines, word]
  }, [])

const anchorShift = { start: 0, middle: 0.5, end: 1 }

export const createTypesetter = () => {
  const outlines = new Map()

  const outlineId = (glyphId, weight) => {
    const id = `k${weight}-${glyphId}`
    if (!outlines.has(id)) outlines.set(id, roundPath(fontAtWeight(weight).glyphToPath(glyphId)))
    return id
  }

  const set = (text, { x = 0, y = 0, size, weight = 500, anchor = 'start', tone = 'ink' }) => {
    const scale = size / face.upem
    const left = x - measure(text, { size, weight }) * anchorShift[anchor]
    let pen = 0
    const glyphs = shapeLine(text, weight).map(({ glyphId, xAdvance, xOffset, yOffset }) => {
      const id = outlineId(glyphId, weight)
      const placed = `<use href="#${id}" x="${round(pen + xOffset)}" y="${round(-yOffset)}"/>`
      pen += xAdvance
      return outlines.get(id) ? placed : ''
    })
    return `<g class="${tone}"><g transform="translate(${round(left)} ${round(y)}) scale(${scale.toFixed(5)})">${glyphs.join('')}</g></g>`
  }

  const defs = () =>
    [...outlines]
      .filter(([, path]) => path)
      .map(([id, path]) => `<path id="${id}" transform="scale(1 -1)" d="${path}"/>`)
      .join('')

  return { set, defs }
}
