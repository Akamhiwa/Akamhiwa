const SETTLE = 'cubic-bezier(.22,.8,.24,1)'

export const createTimeline = duration => {
  const rules = []
  const percent = seconds => `${Number(((seconds / duration) * 100).toFixed(2))}%`

  const track = (name, stops, easing = SETTLE) => {
    const frames = stops.map(([seconds, style]) => `${percent(seconds)}{${style}}`).join('')
    rules.push(`@keyframes ${name}{${frames}}.${name}{animation:${name} ${duration}s ${easing} infinite both}`)
  }

  const showBetween = (name, from, to, fade = 0.35) =>
    track(name, [
      [0, 'opacity:0'],
      [from, 'opacity:0'],
      [from + fade, 'opacity:1'],
      [to - fade, 'opacity:1'],
      [to, 'opacity:0'],
      [duration, 'opacity:0'],
    ])

  const playOnce = (name, seconds, from, to) =>
    rules.push(`@keyframes ${name}{from{${from}}to{${to}}}.${name}{animation:${name} ${seconds}s ${SETTLE} both}`)

  const css = () => `@media (prefers-reduced-motion:no-preference){${rules.join('')}}`

  return { duration, track, showBetween, playOnce, css }
}
