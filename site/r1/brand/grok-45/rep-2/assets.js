/** Local SVG media — architectural diagrams, no remote assets. */

function svgData(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

const C = {
  warm: '#E8E0D4',
  warmDeep: '#D4C9B8',
  dark: '#1A1916',
  mid: '#5C5650',
  accent: '#C4622D',
  wood: '#B8956C',
  woodDeep: '#8B6F4E',
  glass: '#A8C0C8',
  grass: '#7A8B6E',
  earth: '#9A8570',
  white: '#F7F3EC',
  shadow: '#2A2620',
  line: '#C9C0B2',
}

function exterior(opts) {
  const { label, width, depth, winW, doorAt } = opts
  const baseY = 70
  return svgData(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" role="img" aria-label="${label} exterior">
  <rect width="400" height="280" fill="${C.warm}"/>
  <rect x="0" y="200" width="400" height="80" fill="${C.grass}" opacity="0.35"/>
  <ellipse cx="200" cy="218" rx="150" ry="16" fill="${C.earth}" opacity="0.22"/>
  <g transform="translate(56,40)">
    <polygon points="0,${baseY} ${width / 2 + 8},18 ${width + 16},${baseY}" fill="${C.shadow}"/>
    <polygon points="4,${baseY - 2} ${width / 2 + 8},24 ${width + 12},${baseY - 2}" fill="${C.mid}"/>
    <rect x="8" y="${baseY}" width="${width}" height="${depth}" fill="${C.warmDeep}" stroke="${C.dark}" stroke-width="2"/>
    <rect x="${doorAt}" y="${baseY + depth - 54}" width="26" height="54" fill="${C.shadow}"/>
    <rect x="${doorAt + 3}" y="${baseY + depth - 50}" width="20" height="46" fill="${C.woodDeep}" stroke="${C.dark}" stroke-width="1"/>
    <rect x="22" y="${baseY + 26}" width="${winW}" height="38" fill="${C.glass}" stroke="${C.dark}" stroke-width="1.5" opacity="0.9"/>
    <line x1="${22 + winW / 2}" y1="${baseY + 26}" x2="${22 + winW / 2}" y2="${baseY + 64}" stroke="${C.dark}" stroke-width="1" opacity="0.35"/>
    <line x1="22" y1="${baseY + 45}" x2="${22 + winW}" y2="${baseY + 45}" stroke="${C.dark}" stroke-width="1" opacity="0.35"/>
    <rect x="4" y="${baseY + depth - 4}" width="${width + 8}" height="5" fill="${C.dark}" opacity="0.45"/>
  </g>
  <text x="24" y="262" font-family="system-ui,sans-serif" font-size="11" fill="${C.mid}" letter-spacing="0.1em">${label.toUpperCase()}</text>
</svg>`)
}

function plan(opts) {
  const { label, w, h, zones } = opts
  const scale = 220 / Math.max(w, h)
  const pw = w * scale
  const ph = h * scale
  const ox = (400 - pw) / 2
  const oy = (260 - ph) / 2 + 4
  const zoneRects = zones
    .map(
      (z) =>
        `<rect x="${ox + z.x * scale}" y="${oy + z.y * scale}" width="${z.w * scale}" height="${z.h * scale}" fill="${z.fill}" stroke="${C.dark}" stroke-width="1" opacity="0.85"/><text x="${ox + (z.x + z.w / 2) * scale}" y="${oy + (z.y + z.h / 2) * scale + 4}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="${C.dark}">${z.label}</text>`,
    )
    .join('')
  return svgData(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" role="img" aria-label="${label} plan">
  <rect width="400" height="280" fill="${C.white}"/>
  <rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="${C.warm}" stroke="${C.dark}" stroke-width="2.5"/>
  ${zoneRects}
  <text x="24" y="262" font-family="system-ui,sans-serif" font-size="11" fill="${C.mid}" letter-spacing="0.1em">${label.toUpperCase()} · PLAN</text>
</svg>`)
}

function interior(opts) {
  const { label, deskW } = opts
  return svgData(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" role="img" aria-label="${label} interior">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.white}"/>
      <stop offset="100%" stop-color="${C.warmDeep}"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.wood}"/>
      <stop offset="100%" stop-color="${C.woodDeep}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" fill="${C.warm}"/>
  <polygon points="0,0 400,0 400,160 0,200" fill="url(#wall)"/>
  <polygon points="0,200 400,160 400,280 0,280" fill="url(#floor)"/>
  <rect x="40" y="48" width="${deskW}" height="100" fill="${C.glass}" stroke="${C.dark}" stroke-width="1.5" opacity="0.75"/>
  <rect x="48" y="150" width="${deskW - 16}" height="14" fill="${C.woodDeep}" stroke="${C.dark}" stroke-width="1"/>
  <rect x="280" y="70" width="70" height="110" fill="${C.warmDeep}" stroke="${C.dark}" stroke-width="1.5"/>
  <line x1="280" y1="106" x2="350" y2="106" stroke="${C.dark}" stroke-width="1" opacity="0.3"/>
  <line x1="280" y1="142" x2="350" y2="142" stroke="${C.dark}" stroke-width="1" opacity="0.3"/>
  <text x="24" y="262" font-family="system-ui,sans-serif" font-size="11" fill="${C.mid}" letter-spacing="0.1em">${label.toUpperCase()} · INTERIOR</text>
</svg>`)
}

function material(opts) {
  const { label, kind } = opts
  let body = ''
  if (kind === 'clad') {
    body = Array.from({ length: 8 }, (_, i) => {
      const y = 40 + i * 24
      return `<rect x="40" y="${y}" width="320" height="20" fill="${i % 2 ? C.warmDeep : C.earth}" stroke="${C.dark}" stroke-width="0.5" opacity="0.9"/>`
    }).join('')
  } else if (kind === 'lining') {
    body = Array.from({ length: 12 }, (_, i) => {
      const x = 40 + i * 27
      return `<rect x="${x}" y="40" width="22" height="180" fill="${C.wood}" stroke="${C.woodDeep}" stroke-width="0.8"/>`
    }).join('')
  } else {
    body = `
      <rect x="60" y="50" width="140" height="160" fill="${C.warmDeep}" stroke="${C.dark}" stroke-width="2"/>
      <rect x="200" y="50" width="140" height="160" fill="${C.wood}" stroke="${C.dark}" stroke-width="2"/>
      <line x1="200" y1="40" x2="200" y2="220" stroke="${C.accent}" stroke-width="3"/>
      <circle cx="200" cy="130" r="6" fill="${C.accent}"/>
    `
  }
  return svgData(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" role="img" aria-label="${label}">
  <rect width="400" height="280" fill="${C.white}"/>
  ${body}
  <text x="24" y="262" font-family="system-ui,sans-serif" font-size="11" fill="${C.mid}" letter-spacing="0.1em">${label.toUpperCase()}</text>
</svg>`)
}

export const media = {
  'exterior-focus': exterior({
    label: 'Focus 12',
    width: 200,
    depth: 100,
    winW: 70,
    doorAt: 150,
  }),
  'exterior-field': exterior({
    label: 'Field 18',
    width: 240,
    depth: 100,
    winW: 96,
    doorAt: 170,
  }),
  'exterior-hearth': exterior({
    label: 'Hearth 24',
    width: 270,
    depth: 105,
    winW: 120,
    doorAt: 185,
  }),
  'plan-focus': plan({
    label: 'Focus 12',
    w: 3,
    h: 4,
    zones: [
      { x: 0.15, y: 0.2, w: 2.7, h: 0.9, label: 'Work wall', fill: C.line },
      { x: 0.15, y: 2.4, w: 1.1, h: 1.3, label: 'Storage', fill: C.warmDeep },
      { x: 1.5, y: 1.4, w: 1.3, h: 2.3, label: 'Room', fill: C.warm },
    ],
  }),
  'plan-field': plan({
    label: 'Field 18',
    w: 3.6,
    h: 5,
    zones: [
      { x: 0.2, y: 0.3, w: 3.2, h: 1.2, label: 'Open span', fill: C.warm },
      { x: 0.2, y: 2.0, w: 1.4, h: 2.6, label: 'Make', fill: C.line },
      { x: 2.0, y: 2.0, w: 1.4, h: 2.6, label: 'Desk', fill: C.warmDeep },
    ],
  }),
  'plan-hearth': plan({
    label: 'Hearth 24',
    w: 4,
    h: 6,
    zones: [
      { x: 0.2, y: 0.25, w: 0.9, h: 5.5, label: 'Service', fill: C.warmDeep },
      { x: 1.3, y: 0.25, w: 2.5, h: 5.5, label: 'Main room', fill: C.warm },
    ],
  }),
  'interior-focus': interior({ label: 'Focus 12', deskW: 180 }),
  'interior-field': interior({ label: 'Field 18', deskW: 210 }),
  // hearth interior deliberately omitted
  'material-clad': material({ label: 'Exterior cladding', kind: 'clad' }),
  'material-lining': material({ label: 'Internal lining', kind: 'lining' }),
  'material-junction': material({ label: 'Honest junction', kind: 'junction' }),
}

export function resolveMedia(key) {
  if (!key) return null
  return media[key] ?? null
}
