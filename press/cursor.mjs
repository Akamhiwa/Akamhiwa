export const namedCursor = typesetter =>
  [
    '<path class="accent" stroke="var(--paper)" stroke-width="2" stroke-linejoin="round" d="M0 0L8 27L13.5 16.5L25 13Z"/>',
    '<rect class="accent" stroke="var(--paper)" stroke-width="2" x="12" y="24" width="56" height="25" rx="5"/>',
    typesetter.set('Akam', { x: 40, y: 41.5, size: 15, weight: 700, anchor: 'middle', tone: 'paper' }),
  ].join('')
