/*
 * Serein — conversion/brand website (SiteOS benchmark brief `brand`).
 * Single-page implementation on the frozen neutral web starter.
 * All content is fixed copy held as typed data below. All imagery is
 * deterministic local inline SVG. No network requests are made.
 */
document.documentElement.dataset.siteosStarter = 'neutral-web-v1'

/* ------------------------------------------------------------------ *
 * Typed content data (frozen copy — do not rewrite)
 * ------------------------------------------------------------------ */

/**
 * @typedef {Object} StudioModel
 * @property {'focus'|'field'|'hearth'} id
 * @property {string} name
 * @property {string} label
 * @property {string} area
 * @property {string} dims
 * @property {string} summary
 * @property {string} detail
 */

/** @type {StudioModel[]} */
const MODELS = [
  {
    id: 'focus',
    name: 'Focus 12',
    label: 'Focused work',
    area: '12 m²',
    dims: '3.0 × 4.0 m',
    summary: 'A compact, single-purpose studio for deep work, consultations or study.',
    detail:
      'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not.'
  },
  {
    id: 'field',
    name: 'Field 18',
    label: 'Work + make',
    area: '18 m²',
    dims: '3.6 × 5.0 m',
    summary: 'A wider plan for creative practice, paired desks or small client sessions.',
    detail:
      'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.'
  },
  {
    id: 'hearth',
    name: 'Hearth 24',
    label: 'Host + retreat',
    area: '24 m²',
    dims: '4.0 × 6.0 m',
    summary:
      'A generous room for guest overflow, reading, music or work that needs space around it.',
    detail:
      'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.'
  }
]

const COPY = {
  header: {
    brand: 'Serein',
    nav: [
      { label: 'Studios', href: '#studios' },
      { label: 'Approach', href: '#approach' },
      { label: 'Process', href: '#process' },
      { label: 'Questions', href: '#questions' }
    ],
    cta: 'Plan your studio'
  },
  hero: {
    eyebrow: 'Modular rooms for considered living',
    heading: 'A room for the work that matters.',
    body: 'Serein creates compact backyard studios with a quiet architectural character. Choose a proven footprint, then shape the interior around focused work, making or unhurried hosting.',
    primary: 'Compare the studios',
    secondary: 'See how it works',
    note: 'Designed as a room first—not a shed dressed up later.'
  },
  explorer: {
    eyebrow: 'Three proven footprints',
    heading: 'Start with the way you want to use the room.',
    action: (name) => `Choose ${name}`
  },
  approach: {
    eyebrow: 'Built from the inside out',
    heading: 'Useful space, quiet materials, no decorative noise.',
    principles: [
      {
        title: 'One clear purpose',
        body: 'Every plan begins with the activity that needs the room. Openings, storage and services support that use before visual gestures are added.'
      },
      {
        title: 'A restrained material set',
        body: 'Durable exterior cladding, warm internal lining and honest junctions create character through proportion and texture rather than applied decoration.'
      },
      {
        title: 'Adaptable over time',
        body: 'Furniture-ready walls and a simple service strategy allow the studio to move from office to workshop, retreat or guest room as the household changes.'
      }
    ],
    longCopy:
      'A small room has no spare space for unresolved decisions. Door swings, glare, storage depth, power locations, acoustic separation and the view from a seated position all compete inside the same compact envelope. Serein treats those constraints as the design brief: each standard footprint establishes a disciplined starting point while leaving enough flexibility for the room to feel personal, useful and calm.'
  },
  process: {
    eyebrow: 'A legible path from idea to room',
    heading: 'Four stages, with the important decisions made early.',
    steps: [
      {
        name: 'Fit check',
        body: 'We confirm intended use, access, broad site constraints and the most suitable footprint.'
      },
      {
        name: 'Studio plan',
        body: 'You select the internal arrangement, material direction and service positions from a controlled set of options.'
      },
      {
        name: 'Site confirmation',
        body: 'The concept is checked against measured site information before production details are finalized.'
      },
      {
        name: 'Delivery plan',
        body: 'You receive a clear summary of scope, responsibilities and the next project steps.'
      }
    ],
    disclosure:
      'This benchmark concept does not represent a real building supplier. Planning, site, engineering and construction requirements would need project-specific professional advice.'
  },
  questions: [
    {
      q: 'Can I use a different footprint?',
      a: 'The three footprints are the starting point for this concept. The enquiry should capture constraints rather than promise custom structural work.'
    },
    {
      q: 'Is the interior fixed?',
      a: 'No. Each model has an organizing idea, but storage, desk and utility zones can respond to the intended use.'
    },
    {
      q: 'What should I prepare before enquiring?',
      a: 'Your preferred model, intended use, postcode, approximate access conditions and any timing constraint are enough for an initial conversation.'
    },
    {
      q: 'Does this page provide a quote?',
      a: 'No. The form records a project enquiry and returns a deterministic confirmation only.'
    }
  ],
  closing: {
    eyebrow: 'Make the next room count',
    heading: 'Choose a footprint. Tell us what the room needs to make possible.',
    cta: 'Plan your studio'
  },
  success:
    'Your studio note is ready. Serein would use these details to prepare the first fit-check conversation.'
}

/* ------------------------------------------------------------------ *
 * Fixtures and URL state
 * ------------------------------------------------------------------ */

const VALID_STUDIOS = ['focus', 'field', 'hearth']
const FIXTURE = new URLSearchParams(location.search).get('fixture')

/** Long-copy fixture: Focus detail replaced with twice-length content. */
function modelDetail(model) {
  if (FIXTURE === 'long-copy' && model.id === 'focus') {
    return `${model.detail} ${model.detail}`
  }
  return model.detail
}

/** Read a supported studio id from the current URL, or null. */
function studioFromURL() {
  const v = new URLSearchParams(location.search).get('studio')
  return VALID_STUDIOS.includes(v) ? v : null
}

/* ------------------------------------------------------------------ *
 * Local SVG assets (exteriors, plans, interiors, materials)
 * ------------------------------------------------------------------ */

const INK = '#221d15'
const CLAD = '#2b251b'
const CLAD_LINE = '#3f382a'
const GLASS = '#eae0c8'
const LINING = '#d9c298'
const LINING_LINE = '#c1a778'
const ACCENT = '#a4431c'
const PAPER = '#f3eee3'

function claddingLines(x, w, ry, gy) {
  let s = ''
  for (let lx = x + 10; lx < x + w - 5; lx += 12) {
    s += `<line x1="${lx}" y1="${ry + 6}" x2="${lx}" y2="${gy - 3}" stroke="${CLAD_LINE}" stroke-width="1.4"/>`
  }
  return s
}

function glassRect(x, y, w, h) {
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${GLASS}" stroke="${INK}" stroke-width="2.5"/>` +
    `<line x1="${x + w / 2}" y1="${y + 2}" x2="${x + w / 2}" y2="${y + h - 2}" stroke="${INK}" stroke-width="1.5"/>`
  )
}

function figure(x, gy) {
  return (
    `<circle cx="${x}" cy="${gy - 88}" r="7.5" fill="${INK}"/>` +
    `<line x1="${x}" y1="${gy - 79}" x2="${x}" y2="${gy - 34}" stroke="${INK}" stroke-width="4.5"/>` +
    `<line x1="${x}" y1="${gy - 34}" x2="${x - 8}" y2="${gy}" stroke="${INK}" stroke-width="4"/>` +
    `<line x1="${x}" y1="${gy - 34}" x2="${x + 8}" y2="${gy}" stroke="${INK}" stroke-width="4"/>`
  )
}

/** One studio volume drawn in elevation. */
function buildingFrag(id, x, gy, w, h) {
  const ry = gy - h
  let s = `<rect x="${x}" y="${ry}" width="${w}" height="${h}" fill="${CLAD}"/>`
  s += claddingLines(x, w, ry, gy)
  s += `<rect x="${x}" y="${ry}" width="${w}" height="4" fill="${ACCENT}"/>`
  if (id === 'focus') {
    s += glassRect(x + w * 0.58, ry + h * 0.18, w * 0.32, h * 0.74)
  } else if (id === 'field') {
    s += glassRect(x + w * 0.07, ry + h * 0.14, w * 0.18, h * 0.8)
    s += `<rect x="${x + w * 0.34}" y="${ry + h * 0.12}" width="${w * 0.58}" height="${h * 0.2}" fill="${GLASS}" stroke="${INK}" stroke-width="2"/>`
    s += `<line x1="${x + w * 0.63}" y1="${ry + h * 0.12}" x2="${x + w * 0.63}" y2="${ry + h * 0.32}" stroke="${INK}" stroke-width="1.5"/>`
  } else {
    s += glassRect(x + w * 0.08, ry + h * 0.14, w * 0.12, h * 0.8)
    s += `<rect x="${x + w * 0.55}" y="${ry + h * 0.15}" width="${w * 0.45}" height="${h * 0.85 - 6}" fill="${GLASS}" stroke="${INK}" stroke-width="2.5"/>`
    s += `<line x1="${x + w * 0.7}" y1="${ry + h * 0.15}" x2="${x + w * 0.7}" y2="${gy - 6}" stroke="${INK}" stroke-width="1.5"/>`
    s += `<line x1="${x + w * 0.85}" y1="${ry + h * 0.15}" x2="${x + w * 0.85}" y2="${gy - 6}" stroke="${INK}" stroke-width="1.5"/>`
    s += `<rect x="${x + w}" y="${gy - 7}" width="44" height="7" fill="${LINING}" stroke="${INK}" stroke-width="1.5"/>`
  }
  return s
}

function planting(x, gy) {
  return (
    `<path d="M ${x} ${gy} q -4 -16 -10 -22 M ${x} ${gy} q 2 -18 8 -24 M ${x} ${gy} q -1 -12 2 -14" ` +
    `stroke="${INK}" stroke-width="1.5" fill="none" opacity="0.55"/>`
  )
}

/** Exterior elevation for one model. */
function exteriorSVG(model) {
  const widths = { focus: 230, field: 300, hearth: 360 }
  const heights = { focus: 156, field: 164, hearth: 172 }
  const w = widths[model.id]
  const h = heights[model.id]
  const gy = 292
  const x = model.id === 'hearth' ? 300 - w / 2 : 320 - w / 2
  let s = `<svg viewBox="0 0 640 330" role="img" aria-label="Elevation drawing of ${model.name}" class="art art-exterior">`
  s += buildingFrag(model.id, x, gy, w, h)
  s += `<line x1="26" y1="${gy}" x2="614" y2="${gy}" stroke="${INK}" stroke-width="2.5"/>`
  s += planting(x - 22, gy) + planting(x + w + (model.id === 'hearth' ? 62 : 24), gy)
  if (model.id !== 'focus') s += figure(x - 52, gy)
  s += `<text x="26" y="318" class="art-note">${model.name} — ${model.dims}</text>`
  s += '</svg>'
  return s
}

/** Composite hero elevation strip: all three studios on one ground line. */
function heroSVG() {
  const gy = 306
  let s =
    '<svg viewBox="0 0 1280 356" role="img" ' +
    'aria-label="Elevation drawings of the Focus 12, Field 18 and Hearth 24 studios on a shared ground line" ' +
    'class="art art-hero">'
  s += buildingFrag('focus', 84, gy, 196, 128)
  s += buildingFrag('field', 396, gy, 258, 140)
  s += buildingFrag('hearth', 776, gy, 320, 152)
  s += `<line x1="30" y1="${gy}" x2="1250" y2="${gy}" stroke="${INK}" stroke-width="2.5"/>`
  s += planting(348, gy) + planting(716, gy) + planting(1180, gy)
  s += figure(742, gy)
  s += `<text x="84" y="336" class="art-note">Focus 12</text>`
  s += `<text x="396" y="336" class="art-note">Field 18</text>`
  s += `<text x="776" y="336" class="art-note">Hearth 24</text>`
  s += '</svg>'
  return s
}

/** Floor plan for one model. */
function planSVG(model) {
  const meters = { focus: [4.0, 3.0], field: [5.0, 3.6], hearth: [6.0, 4.0] }
  const S = 44
  const [lm, wm] = meters[model.id]
  const W = lm * S
  const H = wm * S
  const ox = (460 - W) / 2
  const oy = 36
  let s = `<svg viewBox="0 0 460 300" role="img" aria-label="Floor plan of ${model.name}, ${model.dims}" class="art art-plan">`
  s += `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="${PAPER}" stroke="${INK}" stroke-width="7"/>`
  // door opening + swing (bottom wall, right side)
  const dx = ox + W - 76
  s += `<line x1="${dx}" y1="${oy + H}" x2="${dx + 40}" y2="${oy + H}" stroke="${PAPER}" stroke-width="9"/>`
  s += `<path d="M ${dx} ${oy + H} A 40 40 0 0 1 ${dx + 40} ${oy + H - 40}" fill="none" stroke="${INK}" stroke-width="1.5"/>`
  s += `<line x1="${dx}" y1="${oy + H}" x2="${dx}" y2="${oy + H - 40}" stroke="${INK}" stroke-width="2.5"/>`
  const zone = (x, y, w, h, label, lx, ly) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ACCENT}" opacity="0.14"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ACCENT}" stroke-width="1.4"/>` +
    `<text x="${lx}" y="${ly}" class="plan-label">${label}</text>`
  if (model.id === 'focus') {
    s += zone(ox + 7, oy + 7, W - 14, 26, 'Work wall', ox + 14, oy + 24)
    s += zone(ox + 7, oy + 40, 24, H - 47, 'Storage', ox + 40, oy + H / 2 + 22)
    s += `<line x1="${ox + W}" y1="${oy + 34}" x2="${ox + W}" y2="${oy + H - 60}" stroke="${GLASS}" stroke-width="7"/>`
    s += `<line x1="${ox + W}" y1="${oy + 34}" x2="${ox + W}" y2="${oy + H - 60}" stroke="${ACCENT}" stroke-width="2"/>`
    s += `<text x="${ox + W - 74}" y="${oy + H - 66}" class="plan-label">Outlook</text>`
  } else if (model.id === 'field') {
    s += `<rect x="${ox + 52}" y="${oy + 34}" width="${W - 104}" height="${H - 68}" fill="none" stroke="${ACCENT}" stroke-width="1.6" stroke-dasharray="6 5"/>`
    s += `<text x="${ox + W / 2 - 38}" y="${oy + H / 2 + 4}" class="plan-label">Open span</text>`
    s += `<rect x="${ox + 66}" y="${oy + 46}" width="72" height="30" fill="${ACCENT}" opacity="0.2"/>`
    s += `<rect x="${ox + W - 138}" y="${oy + H - 76}" width="72" height="30" fill="${ACCENT}" opacity="0.2"/>`
    s += `<text x="${ox + 66}" y="${oy + 40}" class="plan-label">Project tables</text>`
    s += `<line x1="${ox + 40}" y1="${oy}" x2="${ox + W - 90}" y2="${oy}" stroke="${GLASS}" stroke-width="7"/>`
    s += `<line x1="${ox + 40}" y1="${oy}" x2="${ox + W - 90}" y2="${oy}" stroke="${ACCENT}" stroke-width="2"/>`
  } else {
    s += zone(ox + 7, oy + 7, W - 14, 30, 'Service edge', ox + 14, oy + 27)
    s += `<text x="${ox + W / 2 - 40}" y="${oy + H / 2 + 12}" class="plan-label">Main room</text>`
    s += `<line x1="${ox + W}" y1="${oy + 44}" x2="${ox + W}" y2="${oy + H - 56}" stroke="${GLASS}" stroke-width="7"/>`
    s += `<line x1="${ox + W}" y1="${oy + 44}" x2="${ox + W}" y2="${oy + H - 56}" stroke="${ACCENT}" stroke-width="2"/>`
    s += `<line x1="${ox + W * 0.45}" y1="${oy + H}" x2="${ox + W - 96}" y2="${oy + H}" stroke="${GLASS}" stroke-width="7"/>`
    s += `<line x1="${ox + W * 0.45}" y1="${oy + H}" x2="${ox + W - 96}" y2="${oy + H}" stroke="${ACCENT}" stroke-width="2"/>`
  }
  // dimension annotations
  const dy = oy + H + 26
  s += `<line x1="${ox}" y1="${dy}" x2="${ox + W}" y2="${dy}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<line x1="${ox}" y1="${dy - 5}" x2="${ox}" y2="${dy + 5}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<line x1="${ox + W}" y1="${dy - 5}" x2="${ox + W}" y2="${dy + 5}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<text x="${ox + W / 2 - 16}" y="${dy - 6}" class="plan-dim">${lm.toFixed(1)} m</text>`
  const dxl = ox - 22
  s += `<line x1="${dxl}" y1="${oy}" x2="${dxl}" y2="${oy + H}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<line x1="${dxl - 5}" y1="${oy}" x2="${dxl + 5}" y2="${oy}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<line x1="${dxl - 5}" y1="${oy + H}" x2="${dxl + 5}" y2="${oy + H}" stroke="${INK}" stroke-width="1.2"/>`
  s += `<text x="${dxl - 8}" y="${oy + H / 2}" class="plan-dim" transform="rotate(-90 ${dxl - 8} ${oy + H / 2})" text-anchor="middle">${wm.toFixed(1)} m</text>`
  s += '</svg>'
  return s
}

/**
 * Interior view. The Hearth 24 interior asset is deliberately missing
 * from this local set; callers must render the labelled fallback instead.
 * @returns {string|null}
 */
function interiorSVG(model) {
  if (model.id === 'hearth') return null
  let s = `<svg viewBox="0 0 640 400" role="img" aria-label="Interior arrangement sketch of ${model.name}" class="art art-interior">`
  s += `<rect x="40" y="40" width="560" height="264" fill="#e8e1d0"/>`
  s += `<rect x="40" y="304" width="560" height="56" fill="${LINING}"/>`
  for (let fx = 80; fx < 600; fx += 56) {
    s += `<line x1="${fx}" y1="306" x2="${fx - 12}" y2="358" stroke="${LINING_LINE}" stroke-width="1.4"/>`
  }
  s += `<rect x="40" y="40" width="560" height="5" fill="${ACCENT}"/>`
  if (model.id === 'focus') {
    for (let sy = 76; sy <= 268; sy += 38) {
      s += `<line x1="64" y1="${sy}" x2="228" y2="${sy}" stroke="${INK}" stroke-width="4"/>`
    }
    s += `<line x1="64" y1="76" x2="64" y2="268" stroke="${INK}" stroke-width="3"/>`
    s += `<line x1="228" y1="76" x2="228" y2="268" stroke="${INK}" stroke-width="3"/>`
    s += `<rect x="430" y="72" width="150" height="232" fill="${GLASS}" stroke="${INK}" stroke-width="3"/>`
    s += `<path d="M 434 236 q 40 -24 72 -12 q 44 14 70 -6" fill="none" stroke="${ACCENT}" stroke-width="2"/>`
    s += `<rect x="268" y="230" width="150" height="8" fill="${INK}"/>`
    s += `<line x1="278" y1="238" x2="278" y2="304" stroke="${INK}" stroke-width="4"/>`
    s += `<line x1="408" y1="238" x2="408" y2="304" stroke="${INK}" stroke-width="4"/>`
  } else {
    s += `<rect x="72" y="66" width="500" height="46" fill="${GLASS}" stroke="${INK}" stroke-width="2.5"/>`
    s += `<line x1="322" y1="68" x2="322" y2="110" stroke="${INK}" stroke-width="1.5"/>`
    const table = (tx) =>
      `<rect x="${tx}" y="226" width="168" height="8" fill="${INK}"/>` +
      `<line x1="${tx + 10}" y1="234" x2="${tx + 10}" y2="304" stroke="${INK}" stroke-width="4"/>` +
      `<line x1="${tx + 158}" y1="234" x2="${tx + 158}" y2="304" stroke="${INK}" stroke-width="4"/>`
    s += table(104) + table(360)
    s += `<rect x="560" y="180" width="24" height="124" fill="${CLAD}"/>`
  }
  s += '</svg>'
  return s
}

/** Material-detail images: cladding, lining, junction. */
function materialSVG(kind) {
  const labels = {
    cladding: 'Durable exterior cladding detail',
    lining: 'Warm internal lining detail',
    junction: 'Honest junction detail'
  }
  let s = `<svg viewBox="0 0 360 250" role="img" aria-label="${labels[kind]}" class="art art-material">`
  if (kind === 'cladding') {
    s += `<rect width="360" height="250" fill="${CLAD}"/>`
    for (let x = 8; x < 360; x += 13) {
      s += `<line x1="${x}" y1="0" x2="${x}" y2="250" stroke="${CLAD_LINE}" stroke-width="2"/>`
    }
    for (let x = 45; x < 360; x += 65) {
      s += `<line x1="${x}" y1="0" x2="${x}" y2="250" stroke="#191510" stroke-width="5"/>`
    }
    s += `<rect x="0" y="0" width="360" height="4" fill="${ACCENT}"/>`
  } else if (kind === 'lining') {
    s += `<rect width="360" height="250" fill="${LINING}"/>`
    for (let y = 26; y < 250; y += 26) {
      s += `<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="${LINING_LINE}" stroke-width="1.8"/>`
    }
    s += `<line x1="120" y1="26" x2="120" y2="52" stroke="${LINING_LINE}" stroke-width="1.8"/>`
    s += `<line x1="250" y1="78" x2="250" y2="104" stroke="${LINING_LINE}" stroke-width="1.8"/>`
    s += `<line x1="86" y1="130" x2="86" y2="156" stroke="${LINING_LINE}" stroke-width="1.8"/>`
    s += `<line x1="286" y1="182" x2="286" y2="208" stroke="${LINING_LINE}" stroke-width="1.8"/>`
  } else {
    s += `<rect width="360" height="250" fill="${PAPER}"/>`
    s += `<rect x="52" y="30" width="34" height="190" fill="${CLAD}"/>`
    s += `<rect x="150" y="30" width="34" height="190" fill="${LINING}" stroke="${INK}" stroke-width="2"/>`
    for (let y = 36; y < 216; y += 12) {
      s += `<line x1="88" y1="${y}" x2="148" y2="${y + 10}" stroke="${INK}" stroke-width="1" opacity="0.5"/>`
    }
    s += `<line x1="186" y1="30" x2="186" y2="220" stroke="${INK}" stroke-width="2.5"/>`
    s += `<circle cx="150" cy="125" r="34" fill="none" stroke="${ACCENT}" stroke-width="2.5"/>`
    s += `<line x1="184" y1="125" x2="300" y2="125" stroke="${ACCENT}" stroke-width="1.5"/>`
    s += `<circle cx="304" cy="125" r="3.5" fill="${ACCENT}"/>`
  }
  s += '</svg>'
  return s
}

/* ------------------------------------------------------------------ *
 * Rendering
 * ------------------------------------------------------------------ */

function modelButton(model, index) {
  return `
    <button type="button" class="model-btn reveal" data-testid="studio-${model.id}"
            data-model="${model.id}" aria-pressed="false">
      <span class="model-top">
        <span class="model-index">0${index + 1}</span>
        <span class="model-flag" aria-hidden="true">Selected</span>
      </span>
      <span class="model-name">${model.name}</span>
      <span class="model-label">${model.label}</span>
      <span class="model-meta">${model.area} · ${model.dims}</span>
      <span class="model-summary">${model.summary}</span>
      <span class="model-action">${COPY.explorer.action(model.name)}<span class="action-arrow" aria-hidden="true"> →</span></span>
    </button>`
}

function interiorFigure(model) {
  const art = interiorSVG(model)
  if (art) {
    return `
      <figure class="panel-media panel-interior">
        ${art}
        <figcaption>Interior arrangement — ${model.name}</figcaption>
      </figure>`
  }
  return `
    <figure class="panel-media panel-interior">
      <div class="media-fallback" data-testid="missing-media-fallback" role="img"
           aria-label="${model.name} interior view unavailable in this local asset set">
        <span class="fallback-tag">Interior view unavailable</span>
        <p>The ${model.name} interior image is missing from this local asset set. The plan drawing shows the internal arrangement.</p>
      </div>
      <figcaption>Interior arrangement — ${model.name}</figcaption>
    </figure>`
}

function stagePanel(model, index) {
  return `
    <article class="stage-panel" data-model="${model.id}" id="panel-${model.id}"
             aria-label="${model.name} — ${model.label}">
      <header class="panel-head">
        <p class="panel-kicker">0${index + 1} — ${model.label}</p>
        <h3 class="panel-name">${model.name}</h3>
        <p class="panel-area"><span class="area-num">${model.area}</span><span class="panel-dims">${model.dims}</span></p>
      </header>
      <figure class="panel-media panel-exterior">
        ${exteriorSVG(model)}
        <figcaption>Elevation — ${model.name}</figcaption>
      </figure>
      <div class="panel-copy">
        <p class="panel-summary">${model.summary}</p>
        <p class="panel-detail">${modelDetail(model)}</p>
        <p class="panel-cta"><button type="button" class="cta cta-ghost" data-enquiry-open>Plan your studio</button></p>
      </div>
      <figure class="panel-media panel-plan">
        ${planSVG(model)}
        <figcaption>Plan — ${model.dims}</figcaption>
      </figure>
      ${interiorFigure(model)}
    </article>`
}

function questionItem(item, i) {
  return `
    <div class="qa">
      <h3 class="qa-heading">
        <button type="button" class="qa-btn" id="qa-btn-${i}" aria-expanded="false" aria-controls="qa-panel-${i}">
          <span class="qa-q">${item.q}</span>
          <span class="qa-icon" aria-hidden="true"></span>
        </button>
      </h3>
      <div class="qa-panel" id="qa-panel-${i}" role="region" aria-labelledby="qa-btn-${i}" hidden>
        <p>${item.a}</p>
      </div>
    </div>`
}

function formField({ id, label, hint, control }) {
  return `
    <div class="field" data-field="${id}">
      <label for="f-${id}">${label}</label>
      ${hint ? `<p class="field-hint" id="hint-${id}">${hint}</p>` : ''}
      ${control}
      <p class="field-error" id="err-${id}" hidden></p>
    </div>`
}

function enquiryFormHTML() {
  const studioOptions = MODELS.map(
    (m) => `<option value="${m.id}">${m.name} — ${m.label}</option>`
  ).join('')
  const useOptions = MODELS.map(
    (m) => `<option value="${m.label}">${m.label}</option>`
  ).join('')
  return `
    <form data-testid="studio-enquiry-form" novalidate>
      <div class="form-grid">
        ${formField({
          id: 'name',
          label: 'Name',
          control: `<input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="err-name">`
        })}
        ${formField({
          id: 'email',
          label: 'Email',
          control: `<input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="err-email">`
        })}
        ${formField({
          id: 'postcode',
          label: 'Postcode',
          control: `<input id="f-postcode" name="postcode" type="text" inputmode="numeric" autocomplete="postal-code" required aria-describedby="err-postcode">`
        })}
        ${formField({
          id: 'studio',
          label: 'Preferred studio',
          control: `<select id="f-studio" name="studio" required aria-describedby="err-studio">${studioOptions}</select>`
        })}
        ${formField({
          id: 'use',
          label: 'Intended use',
          control: `<select id="f-use" name="use" required aria-describedby="err-use"><option value="">Select intended use</option>${useOptions}</select>`
        })}
        ${formField({
          id: 'note',
          label: 'Project note',
          hint: 'At least 30 characters — site access, timing or what the room must make possible.',
          control: `<textarea id="f-note" name="note" rows="5" required aria-describedby="hint-note err-note"></textarea>`
        })}
      </div>
      <div class="form-actions">
        <button type="submit" class="cta">Send studio note</button>
      </div>
    </form>`
}

function renderApp() {
  const nav = COPY.header.nav
    .map((n) => `<a href="${n.href}">${n.label}</a>`)
    .join('')
  document.getElementById('app').innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" data-testid="site-header" id="top">
    <div class="shell header-inner">
      <a class="brand" href="#top">${COPY.header.brand}</a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        ${nav}
        <button type="button" class="cta nav-cta" data-enquiry-open>${COPY.header.cta}</button>
      </nav>
      <button type="button" class="cta header-cta" data-testid="studio-enquiry-open" data-enquiry-open>${COPY.header.cta}</button>
      <button type="button" class="menu-toggle" data-testid="mobile-menu-toggle"
              aria-expanded="false" aria-controls="site-nav">
        <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="menu-word">Menu</span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="hero shell" aria-labelledby="hero-h">
      <p class="eyebrow reveal">${COPY.hero.eyebrow}</p>
      <div class="hero-grid">
        <h1 id="hero-h" class="reveal">${COPY.hero.heading}</h1>
        <div class="hero-aside reveal">
          <p class="hero-body">${COPY.hero.body}</p>
          <div class="hero-ctas">
            <a class="cta" href="#studios">${COPY.hero.primary}</a>
            <a class="cta cta-ghost" href="#process">${COPY.hero.secondary}</a>
          </div>
        </div>
      </div>
      <figure class="hero-art reveal">
        ${heroSVG()}
        <figcaption class="hero-note">${COPY.hero.note}</figcaption>
      </figure>
    </section>

    <section class="section explorer-section" id="studios" data-testid="studio-explorer" aria-labelledby="studios-h">
      <div class="shell">
        <div class="section-head reveal">
          <p class="eyebrow">${COPY.explorer.eyebrow}</p>
          <h2 id="studios-h">${COPY.explorer.heading}</h2>
        </div>
        <p class="selection-readout" data-testid="studio-selection" aria-live="polite"></p>
        <div class="explorer">
          <div class="model-rail" role="group" aria-label="Studio models">
            ${MODELS.map(modelButton).join('')}
          </div>
          <div class="stage reveal">
            ${MODELS.map(stagePanel).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="section approach" id="approach" aria-labelledby="approach-h">
      <div class="shell">
        <div class="section-head reveal">
          <p class="eyebrow">${COPY.approach.eyebrow}</p>
          <h2 id="approach-h">${COPY.approach.heading}</h2>
        </div>
        <div class="approach-grid">
          <div class="approach-stand">
            <div class="stand-sticky reveal">
              <p class="longcopy">${COPY.approach.longCopy}</p>
              <figure class="material-fig">
                ${materialSVG('junction')}
                <figcaption>Honest junctions</figcaption>
              </figure>
            </div>
          </div>
          <ol class="principles">
            <li class="principle reveal">
              <span class="principle-index">01</span>
              <h3>${COPY.approach.principles[0].title}</h3>
              <p>${COPY.approach.principles[0].body}</p>
            </li>
            <li class="principle reveal">
              <span class="principle-index">02</span>
              <h3>${COPY.approach.principles[1].title}</h3>
              <p>${COPY.approach.principles[1].body}</p>
              <figure class="material-fig">
                ${materialSVG('cladding')}
                <figcaption>Durable exterior cladding</figcaption>
              </figure>
            </li>
            <li class="principle reveal">
              <span class="principle-index">03</span>
              <h3>${COPY.approach.principles[2].title}</h3>
              <p>${COPY.approach.principles[2].body}</p>
              <figure class="material-fig">
                ${materialSVG('lining')}
                <figcaption>Warm internal lining</figcaption>
              </figure>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <section class="section process" id="process" aria-labelledby="process-h">
      <div class="shell">
        <div class="section-head reveal">
          <p class="eyebrow">${COPY.process.eyebrow}</p>
          <h2 id="process-h">${COPY.process.heading}</h2>
        </div>
        <ol class="steps">
          ${COPY.process.steps
            .map(
              (st, i) => `
          <li class="step reveal">
            <span class="step-index">0${i + 1}</span>
            <h3>${st.name}</h3>
            <p>${st.body}</p>
          </li>`
            )
            .join('')}
        </ol>
        <p class="disclosure">${COPY.process.disclosure}</p>
      </div>
    </section>

    <section class="section questions" id="questions" data-testid="questions" aria-labelledby="questions-h">
      <div class="shell questions-shell">
        <h2 id="questions-h" class="reveal">Questions</h2>
        <div class="qa-list reveal">
          ${COPY.questions.map(questionItem).join('')}
        </div>
      </div>
    </section>

    <section class="section closing" aria-labelledby="closing-h">
      <div class="shell closing-inner reveal">
        <p class="eyebrow">${COPY.closing.eyebrow}</p>
        <h2 id="closing-h">${COPY.closing.heading}</h2>
        <button type="button" class="cta cta-large" data-enquiry-open>${COPY.closing.cta}</button>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="shell footer-inner">
      <span class="brand">${COPY.header.brand}</span>
      <span class="footer-line">${COPY.hero.eyebrow}</span>
    </div>
  </footer>

  <dialog class="enquiry" id="enquiry" aria-labelledby="enquiry-h">
    <div class="enquiry-inner">
      <div class="enquiry-head">
        <div>
          <p class="eyebrow">Enquiry</p>
          <h2 id="enquiry-h">${COPY.header.cta}</h2>
        </div>
        <button type="button" class="dialog-close" aria-label="Close enquiry">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      ${enquiryFormHTML()}
      <div class="enquiry-success" data-testid="studio-enquiry-success" role="status" tabindex="-1" hidden>
        <p>${COPY.success}</p>
        <button type="button" class="cta success-close">Close</button>
      </div>
    </div>
  </dialog>`
}

/* ------------------------------------------------------------------ *
 * Behaviour: studio selection with URL + history as shared state
 * ------------------------------------------------------------------ */

const state = { studio: studioFromURL() || 'focus' }

function applyStudio(id) {
  state.studio = id
  const model = MODELS.find((m) => m.id === id)
  document.querySelectorAll('.model-btn').forEach((btn) => {
    const on = btn.dataset.model === id
    btn.setAttribute('aria-pressed', String(on))
    btn.classList.toggle('is-selected', on)
  })
  document.querySelectorAll('.stage-panel').forEach((panel) => {
    const on = panel.dataset.model === id
    panel.hidden = !on
    panel.classList.toggle('is-active', on)
  })
  const readout = document.querySelector('[data-testid="studio-selection"]')
  readout.textContent = `Selected studio: ${model.name} — ${model.label}, ${model.area}`
  const select = document.getElementById('f-studio')
  if (select) select.value = id
}

function setStudio(id, push) {
  applyStudio(id)
  if (push) {
    const url = new URL(location.href)
    if (url.searchParams.get('studio') !== id) {
      url.searchParams.set('studio', id)
      history.pushState({ studio: id }, '', url)
    }
  }
}

function initExplorer() {
  document.querySelectorAll('.model-btn').forEach((btn) => {
    btn.addEventListener('click', () => setStudio(btn.dataset.model, true))
  })
  window.addEventListener('popstate', () => {
    applyStudio(studioFromURL() || 'focus')
  })
  applyStudio(state.studio)
}

/* ------------------------------------------------------------------ *
 * Behaviour: responsive header menu
 * ------------------------------------------------------------------ */

function initMenu() {
  const header = document.querySelector('.site-header')
  const toggle = document.querySelector('[data-testid="mobile-menu-toggle"]')
  const nav = document.getElementById('site-nav')

  const setOpen = (open) => {
    header.classList.toggle('nav-open', open)
    toggle.setAttribute('aria-expanded', String(open))
  }
  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true')
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false)
      toggle.focus()
    }
  })
  // close the panel when a navigation link is followed; the in-menu
  // enquiry button keeps the menu open so focus can return to it
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false)
  })
}

/* ------------------------------------------------------------------ *
 * Behaviour: enquiry dialog + deterministic validation
 * ------------------------------------------------------------------ */

const VALIDATORS = {
  name: (v) => (v.trim() ? '' : 'Enter your name.'),
  email: (v) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.',
  postcode: (v) => (/^\d{4}$/.test(v.trim()) ? '' : 'Enter a four-digit postcode.'),
  studio: (v) => (VALID_STUDIOS.includes(v) ? '' : 'Choose a preferred studio.'),
  use: (v) => (v ? '' : 'Select an intended use.'),
  note: (v) =>
    v.trim().length >= 30 ? '' : 'Describe the project in at least 30 characters.'
}

function setFieldError(id, message) {
  const control = document.getElementById(`f-${id}`)
  const error = document.getElementById(`err-${id}`)
  if (message) {
    error.textContent = message
    error.hidden = false
    control.setAttribute('aria-invalid', 'true')
  } else {
    error.textContent = ''
    error.hidden = true
    control.removeAttribute('aria-invalid')
  }
}

function initEnquiry() {
  const dialog = document.getElementById('enquiry')
  const form = dialog.querySelector('[data-testid="studio-enquiry-form"]')
  const success = dialog.querySelector('[data-testid="studio-enquiry-success"]')
  const closeBtn = dialog.querySelector('.dialog-close')
  const successClose = dialog.querySelector('.success-close')
  let opener = null
  let submitted = false

  const resetToForm = () => {
    form.reset()
    form.hidden = false
    success.hidden = true
    Object.keys(VALIDATORS).forEach((id) => setFieldError(id, ''))
    submitted = false
  }

  const open = (btn) => {
    opener = btn
    document.getElementById('f-studio').value = state.studio
    dialog.showModal()
    document.getElementById('f-name').focus()
  }

  document.querySelectorAll('[data-enquiry-open]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn))
  })

  closeBtn.addEventListener('click', () => dialog.close())
  successClose.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    if (submitted) resetToForm()
    if (opener && document.contains(opener)) opener.focus()
    opener = null
  })

  // keep explorer, URL and form select on the single studio state
  document.getElementById('f-studio').addEventListener('change', (e) => {
    setStudio(e.target.value, true)
  })

  const validateField = (id) =>
    VALIDATORS[id](document.getElementById(`f-${id}`).value)

  Object.keys(VALIDATORS).forEach((id) => {
    document.getElementById(`f-${id}`).addEventListener('input', () => {
      if (!document.getElementById(`err-${id}`).hidden) {
        setFieldError(id, validateField(id))
      }
    })
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    let firstInvalid = null
    Object.keys(VALIDATORS).forEach((id) => {
      const message = validateField(id)
      setFieldError(id, message)
      if (message && !firstInvalid) firstInvalid = document.getElementById(`f-${id}`)
    })
    if (firstInvalid) {
      firstInvalid.focus()
      return
    }
    submitted = true
    form.hidden = true
    success.hidden = false
    success.focus()
  })
}

/* ------------------------------------------------------------------ *
 * Behaviour: question disclosures
 * ------------------------------------------------------------------ */

function initQuestions() {
  document.querySelectorAll('.qa-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true'
      btn.setAttribute('aria-expanded', String(!expanded))
      document.getElementById(btn.getAttribute('aria-controls')).hidden = expanded
    })
  })
}

/* ------------------------------------------------------------------ *
 * Behaviour: restrained entrance motion (removed for reduced motion)
 * ------------------------------------------------------------------ */

function initReveal() {
  const targets = document.querySelectorAll('.reveal')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'))
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
  )
  targets.forEach((el) => io.observe(el))
}

/* ------------------------------------------------------------------ */

renderApp()
initMenu()
initExplorer()
initEnquiry()
initQuestions()
initReveal()
