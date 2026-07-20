/**
 * Serein — conversion/brand page behaviour.
 *
 * Single source of truth:
 *  - CONTENT holds the fixed model copy (typed data).
 *  - `state.selected` is the only selection record; the URL, the rail,
 *    the stage, the status line and the enquiry select are all projections.
 */

/* ------------------------------------------------------------------ */
/* Typed content data                                                  */
/* ------------------------------------------------------------------ */

const CONTENT = {
  models: [
    {
      id: 'focus',
      index: '01',
      name: 'Focus 12',
      label: 'Focused work',
      area: '12 m\u00b2',
      dims: '3.0 \u00d7 4.0 m',
      width: 3.0,
      length: 4.0,
      summary:
        'A compact, single-purpose studio for deep work, consultations or study.',
      detail:
        'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not.',
    },
    {
      id: 'field',
      index: '02',
      name: 'Field 18',
      label: 'Work + make',
      area: '18 m\u00b2',
      dims: '3.6 \u00d7 5.0 m',
      width: 3.6,
      length: 5.0,
      summary:
        'A wider plan for creative practice, paired desks or small client sessions.',
      detail:
        'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.',
    },
    {
      id: 'hearth',
      index: '03',
      name: 'Hearth 24',
      label: 'Host + retreat',
      area: '24 m\u00b2',
      dims: '4.0 \u00d7 6.0 m',
      width: 4.0,
      length: 6.0,
      summary:
        'A generous room for guest overflow, reading, music or work that needs space around it.',
      detail:
        'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.',
    },
  ],
  chooseLabel: (name) => `Choose ${name}`,
  successMessage:
    'Your studio note is ready. Serein would use these details to prepare the first fit-check conversation.',
}

const MODEL_IDS = new Set(CONTENT.models.map((m) => m.id))
const modelById = (id) => CONTENT.models.find((m) => m.id === id) || null

/* ------------------------------------------------------------------ */
/* Fixtures                                                            */
/* ------------------------------------------------------------------ */

const startParams = new URLSearchParams(window.location.search)

/* Long-copy fixture: replaces the Focus detail with twice-length content. */
if (startParams.get('fixture') === 'long-copy') {
  const focus = modelById('focus')
  focus.detail = `${focus.detail} ${focus.detail}`
}

/* Deliberately missing asset: the Hearth interior study is absent and
   must produce a labelled fallback instead of a broken image. */
const MISSING_INTERIOR = new Set(['hearth'])

/* ------------------------------------------------------------------ */
/* Local SVG asset builders (no remote assets)                         */
/* ------------------------------------------------------------------ */

const SCALE = 30 // px per metre for plan drawings

function svgOpen(w, h, cls) {
  return `<svg viewBox="0 0 ${w} ${h}" class="${cls}" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">`
}

function claddingLines(x, y, w, h, gap) {
  let out = ''
  for (let cx = x + gap; cx < x + w; cx += gap) {
    out += `<line x1="${cx}" y1="${y + 2}" x2="${cx}" y2="${y + h - 2}" class="art-hatch"/>`
  }
  return out
}

/* Exterior elevation study, proportional to each footprint. */
function exteriorSvg(m) {
  const w = Math.round(m.length * 44)
  const h = 96
  const vw = w + 72
  const vh = 168
  const x = 36
  const y = 34
  const ground = y + h
  let openings = ''
  if (m.id === 'focus') {
    openings = `
      <rect x="${x + w - 58}" y="${y + 16}" width="42" height="${h - 16}" class="art-glass"/>
      <rect x="${x + 10}" y="${y + 22}" width="20" height="${h - 22}" class="art-door"/>`
  } else if (m.id === 'field') {
    openings = `
      <rect x="${x + 14}" y="${y + 18}" width="52" height="${h - 18}" class="art-glass"/>
      <rect x="${x + w - 70}" y="${y + 18}" width="52" height="${h - 18}" class="art-glass"/>
      <rect x="${x + w / 2 - 11}" y="${y + 24}" width="22" height="${h - 24}" class="art-door"/>`
  } else {
    openings = `
      <rect x="${x + 14}" y="${y + 14}" width="${w - 96}" height="${h - 14}" class="art-glass"/>
      <rect x="${x + w - 66}" y="${y + 26}" width="20" height="${h - 26}" class="art-door"/>
      <line x1="${x + w - 82}" y1="${y + 8}" x2="${x + w - 82}" y2="${ground}" class="art-line"/>`
  }
  return `${svgOpen(vw, vh, 'art-svg')}
    <line x1="8" y1="${ground}" x2="${vw - 8}" y2="${ground}" class="art-ground"/>
    <circle cx="${vw - 34}" cy="26" r="12" class="art-disc"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" class="art-body"/>
    ${claddingLines(x, y, w, h, 9)}
    <rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="8" class="art-roof"/>
    ${openings}
    <line x1="${x}" y1="${ground + 14}" x2="${x + w}" y2="${ground + 14}" class="art-dimline"/>
    <line x1="${x}" y1="${ground + 9}" x2="${x}" y2="${ground + 19}" class="art-dimline"/>
    <line x1="${x + w}" y1="${ground + 9}" x2="${x + w}" y2="${ground + 19}" class="art-dimline"/>
    <text x="${x + w / 2}" y="${ground + 30}" text-anchor="middle" class="art-dim">${m.length.toFixed(1)} m</text>
  </svg>`
}

/* Plan / diagram study with dimensions and the organising idea. */
function planSvg(m, mini = false) {
  const iw = m.length * SCALE
  const ih = m.width * SCALE
  const pad = mini ? 18 : 42
  const x = pad
  const y = pad
  const vw = iw + pad * 2
  const vh = ih + pad * 2
  let zone = ''
  if (!mini) {
    if (m.id === 'focus') {
      zone = `
        <line x1="${x + 6}" y1="${y + 12}" x2="${x + iw - 34}" y2="${y + 12}" class="art-zoneline"/>
        <text x="${x + 8}" y="${y + 26}" class="art-note">Work wall</text>
        <rect x="${x + iw - 28}" y="${y + 6}" width="22" height="${ih - 12}" class="art-zone"/>
        <text x="${x + iw - 17}" y="${y + ih / 2}" class="art-note art-note--v" transform="rotate(90 ${x + iw - 17} ${y + ih / 2})" text-anchor="middle">Storage</text>`
    } else if (m.id === 'field') {
      zone = `
        <rect x="${x + 26}" y="${y + 18}" width="${iw - 52}" height="${ih - 36}" class="art-zone"/>
        <text x="${x + iw / 2}" y="${y + ih / 2 + 3}" text-anchor="middle" class="art-note">Open span</text>`
    } else {
      zone = `
        <rect x="${x + 6}" y="${y + ih - 30}" width="${iw - 12}" height="24" class="art-zone"/>
        <text x="${x + 10}" y="${y + ih - 14}" class="art-note">Service edge</text>`
    }
  }
  const door = `<path d="M ${x + 4} ${y + ih} A 26 26 0 0 1 ${x + 30} ${y + ih - 26}" class="art-swing"/><line x1="${x + 4}" y1="${y + ih}" x2="${x + 4}" y2="${y + ih - 26}" class="art-line"/>`
  const dims = mini
    ? ''
    : `
    <line x1="${x}" y1="${y + ih + 16}" x2="${x + iw}" y2="${y + ih + 16}" class="art-dimline"/>
    <line x1="${x}" y1="${y + ih + 11}" x2="${x}" y2="${y + ih + 21}" class="art-dimline"/>
    <line x1="${x + iw}" y1="${y + ih + 11}" x2="${x + iw}" y2="${y + ih + 21}" class="art-dimline"/>
    <text x="${x + iw / 2}" y="${y + ih + 32}" text-anchor="middle" class="art-dim">${m.length.toFixed(1)} m</text>
    <line x1="${x - 16}" y1="${y}" x2="${x - 16}" y2="${y + ih}" class="art-dimline"/>
    <line x1="${x - 21}" y1="${y}" x2="${x - 11}" y2="${y}" class="art-dimline"/>
    <line x1="${x - 21}" y1="${y + ih}" x2="${x - 11}" y2="${y + ih}" class="art-dimline"/>
    <text x="${x - 26}" y="${y + ih / 2}" text-anchor="middle" class="art-dim" transform="rotate(-90 ${x - 26} ${y + ih / 2})">${m.width.toFixed(1)} m</text>`
  return `${svgOpen(vw, vh, 'art-svg')}
    <rect x="${x - 4}" y="${y - 4}" width="${iw + 8}" height="${ih + 8}" class="art-wall"/>
    <rect x="${x}" y="${y}" width="${iw}" height="${ih}" class="art-room"/>
    ${zone}
    ${door}
    ${dims}
  </svg>`
}

/* Interior line study. Hearth is deliberately absent (fixture). */
function interiorSvg(m) {
  const vw = 320
  const vh = 190
  let lines = ''
  for (let ly = 22; ly < 96; ly += 10) {
    lines += `<line x1="18" y1="${ly}" x2="302" y2="${ly}" class="art-hatch"/>`
  }
  let scene = ''
  if (m.id === 'focus') {
    scene = `
      <rect x="212" y="30" width="72" height="66" class="art-glass"/>
      <line x1="212" y1="74" x2="284" y2="74" class="art-accentline"/>
      <line x1="30" y1="132" x2="180" y2="132" class="art-line art-line--bold"/>
      <line x1="42" y1="132" x2="42" y2="160" class="art-line"/>
      <line x1="168" y1="132" x2="168" y2="160" class="art-line"/>
      <line x1="30" y1="106" x2="180" y2="106" class="art-line"/>`
  } else {
    scene = `
      <rect x="28" y="30" width="64" height="66" class="art-glass"/>
      <rect x="228" y="30" width="64" height="66" class="art-glass"/>
      <line x1="28" y1="72" x2="92" y2="72" class="art-accentline"/>
      <rect x="70" y="122" width="76" height="34" class="art-body"/>
      <rect x="176" y="122" width="76" height="34" class="art-body"/>`
  }
  return `${svgOpen(vw, vh, 'art-svg')}
    <line x1="10" y1="170" x2="310" y2="170" class="art-ground"/>
    <rect x="14" y="14" width="292" height="156" class="art-body"/>
    ${lines}
    ${scene}
  </svg>`
}

/* Material detail studies. */
function materialSvg(kind) {
  const vw = 220
  const vh = 220
  let body = ''
  if (kind === 1) {
    // Durable exterior cladding — vertical boards with shadow gaps
    for (let x = 14; x < 206; x += 24) {
      body += `<rect x="${x}" y="12" width="18" height="196" class="art-board"/>
               <line x1="${x + 18}" y1="12" x2="${x + 18}" y2="208" class="art-gap"/>`
    }
    body += `<line x1="10" y1="164" x2="210" y2="164" class="art-accentline"/>`
  } else if (kind === 2) {
    // Warm internal lining — horizontal boards with fixing dots
    for (let y = 18; y < 208; y += 26) {
      body += `<rect x="12" y="${y}" width="196" height="20" class="art-board art-board--warm"/>
               <circle cx="34" cy="${y + 10}" r="1.8" class="art-dot"/>
               <circle cx="186" cy="${y + 10}" r="1.8" class="art-dot"/>`
    }
  } else {
    // Honest junctions — corner detail
    body += `
      <rect x="24" y="24" width="112" height="172" class="art-board"/>
      ${claddingLines(24, 24, 112, 172, 14)}
      <rect x="136" y="24" width="14" height="172" class="art-board art-board--warm"/>
      <rect x="150" y="52" width="52" height="144" class="art-room"/>
      <line x1="150" y1="52" x2="202" y2="52" class="art-accentline"/>
      <circle cx="143" cy="70" r="2" class="art-dot"/>
      <circle cx="143" cy="150" r="2" class="art-dot"/>`
  }
  return `${svgOpen(vw, vh, 'art-svg')}${body}</svg>`
}

/* Hero composition — layered elevation + plan fragment + accent disc. */
function heroSvg() {
  const field = modelById('field')
  return `${svgOpen(460, 372, 'art-svg')}
    <circle cx="372" cy="58" r="34" class="art-disc"/>
    <g transform="translate(26,40)">
      <line x1="0" y1="130" x2="404" y2="130" class="art-ground"/>
      <rect x="42" y="34" width="264" height="96" class="art-body"/>
      ${claddingLines(42, 34, 264, 96, 10)}
      <rect x="36" y="26" width="276" height="8" class="art-roof"/>
      <rect x="196" y="50" width="94" height="80" class="art-glass"/>
      <rect x="62" y="56" width="22" height="74" class="art-door"/>
    </g>
    <g transform="translate(120,208)">
      <rect x="-6" y="-6" width="${field.length * SCALE + 12}" height="${field.width * SCALE + 12}" class="art-wall"/>
      <rect x="0" y="0" width="${field.length * SCALE}" height="${field.width * SCALE}" class="art-room art-room--paper"/>
      <rect x="26" y="18" width="${field.length * SCALE - 52}" height="${field.width * SCALE - 36}" class="art-zone"/>
      <path d="M 4 ${field.width * SCALE} A 26 26 0 0 1 30 ${field.width * SCALE - 26}" class="art-swing"/>
      <text x="${(field.length * SCALE) / 2}" y="${(field.width * SCALE) / 2 + 3}" text-anchor="middle" class="art-note">Open span</text>
    </g>
    <line x1="120" y1="348" x2="270" y2="348" class="art-dimline"/>
    <text x="278" y="352" class="art-dim">5.0 m</text>
  </svg>`
}

/* ------------------------------------------------------------------ */
/* DOM references                                                      */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))

const header = $('.site-header')
const menuToggle = $('[data-testid="mobile-menu-toggle"]')
const siteNav = $('#site-nav')
const rail = $('#model-rail')
const stage = $('#model-stage')
const statusLine = $('#studio-selection')
const closingHint = $('#closing-hint')
const dialog = $('#enquiry-dialog')
const form = $('#enquiry-form')
const successBox = $('#enquiry-success')
const studioSelect = $('#f-studio')

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/* ------------------------------------------------------------------ */
/* Static asset injection                                              */
/* ------------------------------------------------------------------ */

const heroArt = $('[data-asset="hero"]')
if (heroArt) heroArt.innerHTML = heroSvg()
;[1, 2, 3].forEach((n) => {
  const slot = $(`[data-asset="material-${n}"]`)
  if (slot) slot.innerHTML = materialSvg(n)
})

/* ------------------------------------------------------------------ */
/* Model rail + enquiry select options (rendered from typed data)      */
/* ------------------------------------------------------------------ */

function renderRail() {
  rail.insertAdjacentHTML(
    'afterbegin',
    CONTENT.models
      .map(
        (m) => `
    <article class="model" data-model="${m.id}">
      <div class="model__head">
        <span class="model__index" aria-hidden="true">${m.index}</span>
        <div class="model__title">
          <h3 class="model__name">${m.name}</h3>
          <p class="model__label">${m.label}</p>
        </div>
        <dl class="model__meta">
          <div><dt>Area</dt><dd>${m.area}</dd></div>
          <div><dt>Footprint</dt><dd>${m.dims}</dd></div>
        </dl>
      </div>
      <p class="model__summary">${m.summary}</p>
      <button type="button" class="model__choose" data-testid="studio-${m.id}" data-model-choose="${m.id}" aria-pressed="false">
        <span class="model__choose-label">${CONTENT.chooseLabel(m.name)}</span>
        <span class="model__choose-state" aria-hidden="true"></span>
      </button>
    </article>`
      )
      .join('')
  )
}

function renderSelectOptions() {
  studioSelect.insertAdjacentHTML(
    'beforeend',
    CONTENT.models
      .map((m) => `<option value="${m.id}">${m.name} \u2014 ${m.label} (${m.area})</option>`)
      .join('')
  )
}

renderRail()
renderSelectOptions()

/* ------------------------------------------------------------------ */
/* Stage rendering                                                     */
/* ------------------------------------------------------------------ */

function interiorFigure(m) {
  if (MISSING_INTERIOR.has(m.id)) {
    return `
      <div class="media-fallback" data-testid="missing-media-fallback">
        <span class="media-fallback__tag">Interior study unavailable</span>
        <p class="media-fallback__text">
          The ${m.name} interior drawing is intentionally missing from this fixture set.
          The plan and exterior studies above describe the footprint.
        </p>
      </div>`
  }
  return `
    <figure class="stage__figure stage__figure--interior">
      <div class="art art--interior">${interiorSvg(m)}</div>
      <figcaption class="art-caption">${m.name} &mdash; interior study</figcaption>
    </figure>`
}

function renderStage(selectedId) {
  const m = modelById(selectedId)
  if (!m) {
    stage.innerHTML = `
      <div class="stage stage--empty">
        <p class="stage__prompt">
          Three footprints are drawn to the same rules. Choose a model on the
          ${window.matchMedia('(min-width: 64rem)').matches ? 'left' : 'list above'}
          to bring its plan forward.
        </p>
        <ul class="stage__minis">
          ${CONTENT.models
            .map(
              (mm) => `
            <li class="stage__mini">
              <div class="art art--mini">${planSvg(mm, true)}</div>
              <p class="stage__mini-name">${mm.name}</p>
              <p class="stage__mini-dims">${mm.dims} &middot; ${mm.area}</p>
            </li>`
            )
            .join('')}
        </ul>
      </div>`
    return
  }
  stage.innerHTML = `
    <article class="stage stage--model" data-model="${m.id}">
      <p class="stage__kicker"><span aria-hidden="true">${m.index}</span> ${m.name} &mdash; ${m.label}</p>
      <div class="stage__media">
        <figure class="stage__figure stage__figure--exterior">
          <div class="art art--exterior">${exteriorSvg(m)}</div>
          <figcaption class="art-caption">${m.name} &mdash; exterior study</figcaption>
        </figure>
        <figure class="stage__figure stage__figure--plan">
          <div class="art art--plan">${planSvg(m)}</div>
          <figcaption class="art-caption">Plan &mdash; ${m.dims}</figcaption>
        </figure>
      </div>
      <div class="stage__body">
        <dl class="stage__facts">
          <div><dt>Area</dt><dd>${m.area}</dd></div>
          <div><dt>Footprint</dt><dd>${m.dims}</dd></div>
          <div><dt>Use</dt><dd>${m.label}</dd></div>
        </dl>
        <p class="stage__detail">${m.detail}</p>
      </div>
      ${interiorFigure(m)}
      <footer class="stage__cta">
        <button type="button" class="button button--solid js-open-enquiry">Plan your studio</button>
        <p class="stage__cta-note">${m.name} is carried into the enquiry.</p>
      </footer>
    </article>`
}

/* ------------------------------------------------------------------ */
/* Enquiry validation rules (declared early: selection sync uses them) */
/* ------------------------------------------------------------------ */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POSTCODE_PATTERN = /^\d{4}$/

const VALIDATORS = [
  {
    id: 'f-name',
    error: 'err-name',
    check: (v) => (v.trim() ? '' : 'Please add your name.'),
  },
  {
    id: 'f-email',
    error: 'err-email',
    check: (v) => {
      if (!v.trim()) return 'Please add an email address.'
      return EMAIL_PATTERN.test(v.trim())
        ? ''
        : 'Enter an email address in the form name@example.com.'
    },
  },
  {
    id: 'f-postcode',
    error: 'err-postcode',
    check: (v) => {
      if (!v.trim()) return 'Please add your postcode.'
      return POSTCODE_PATTERN.test(v.trim())
        ? ''
        : 'Enter a four-digit postcode, for example 3056.'
    },
  },
  {
    id: 'f-studio',
    error: 'err-studio',
    check: (v) => (v ? '' : 'Choose a preferred studio.'),
  },
  {
    id: 'f-use',
    error: 'err-use',
    check: (v) => (v.trim() ? '' : 'Describe the intended use of the room.'),
  },
  {
    id: 'f-note',
    error: 'err-note',
    check: (v) => {
      const len = v.trim().length
      if (len === 0) return 'Please add a project note of at least 30 characters.'
      return len >= 30
        ? ''
        : `The project note needs at least 30 characters \u2014 ${len} so far.`
    },
  },
]

function showFieldError(input, message) {
  const errorEl = document.getElementById(
    VALIDATORS.find((v) => v.id === input.id).error
  )
  if (message) {
    errorEl.textContent = message
    errorEl.hidden = false
    input.setAttribute('aria-invalid', 'true')
  } else {
    errorEl.textContent = ''
    errorEl.hidden = true
    input.removeAttribute('aria-invalid')
  }
}

function clearFieldError(input) {
  const rule = VALIDATORS.find((v) => v.id === input.id)
  if (!rule) return
  const errorEl = document.getElementById(rule.error)
  if (errorEl && !errorEl.hidden && !rule.check(input.value)) {
    showFieldError(input, '')
  }
}

/* ------------------------------------------------------------------ */
/* Selection state, URL and history                                    */
/* ------------------------------------------------------------------ */

const state = { selected: null }

function urlFor(selectedId) {
  const params = new URLSearchParams(window.location.search)
  if (selectedId) params.set('studio', selectedId)
  else params.delete('studio')
  const qs = params.toString()
  return `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
}

function applySelection(selectedId) {
  state.selected = selectedId
  const m = modelById(selectedId)

  $$('#model-rail .model').forEach((card) => {
    const isSelected = card.dataset.model === selectedId
    card.classList.toggle('is-selected', isSelected)
    const button = $('[data-model-choose]', card)
    button.setAttribute('aria-pressed', String(isSelected))
    $('.model__choose-state', card).textContent = isSelected ? 'Selected' : ''
  })

  renderStage(selectedId)

  statusLine.textContent = m
    ? `Selected \u2014 ${m.name} \u00b7 ${m.label} \u00b7 ${m.area}`
    : 'No studio selected yet \u2014 choose a footprint below.'

  if (studioSelect.value !== (selectedId || '')) {
    studioSelect.value = selectedId || ''
  }
  clearFieldError(studioSelect)

  if (closingHint) {
    closingHint.textContent = m
      ? `${m.name} \u00b7 ${m.label} is ready to carry into the enquiry.`
      : ''
  }
}

function setSelection(selectedId, { push = true } = {}) {
  const next = MODEL_IDS.has(selectedId) ? selectedId : null
  const changed = next !== state.selected
  applySelection(next)
  if (push && changed) {
    history.pushState({ studio: next }, '', urlFor(next))
  }
}

/* Initial load: restore a supported ?studio= value; ignore invalid ones. */
const initialParam = startParams.get('studio')
applySelection(MODEL_IDS.has(initialParam) ? initialParam : null)
history.replaceState({ studio: state.selected }, '', window.location.href)

window.addEventListener('popstate', () => {
  const param = new URLSearchParams(window.location.search).get('studio')
  applySelection(MODEL_IDS.has(param) ? param : null)
})

rail.addEventListener('click', (event) => {
  const button = event.target.closest('[data-model-choose]')
  if (button) setSelection(button.dataset.modelChoose)
})

studioSelect.addEventListener('change', () => {
  setSelection(studioSelect.value || null)
})

/* ------------------------------------------------------------------ */
/* Mobile menu                                                         */
/* ------------------------------------------------------------------ */

function setMenu(open) {
  header.classList.toggle('is-menu-open', open)
  menuToggle.setAttribute('aria-expanded', String(open))
  $('.menu-toggle__label', menuToggle).textContent = open ? 'Close' : 'Menu'
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true')
})

siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) setMenu(false)
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
    setMenu(false)
    menuToggle.focus()
  }
})

/* ------------------------------------------------------------------ */
/* Enquiry dialog                                                      */
/* ------------------------------------------------------------------ */

let enquiryOpener = null

function openEnquiry(opener) {
  enquiryOpener = opener || null
  if (!successBox.hidden) resetEnquiry()
  if (typeof dialog.showModal === 'function') dialog.showModal()
  else dialog.setAttribute('open', '')
  $('#f-name').focus()
}

function resetEnquiry() {
  form.reset()
  form.hidden = false
  successBox.hidden = true
  $$('.field__error', form).forEach((el) => {
    el.hidden = true
    el.textContent = ''
  })
  $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'))
  studioSelect.value = state.selected || ''
}

document.addEventListener('click', (event) => {
  const opener = event.target.closest('.js-open-enquiry')
  if (opener) openEnquiry(opener)
})

$('#enquiry-close').addEventListener('click', () => dialog.close())
$('#enquiry-done').addEventListener('click', () => dialog.close())

dialog.addEventListener('close', () => {
  if (enquiryOpener && document.contains(enquiryOpener)) enquiryOpener.focus()
  enquiryOpener = null
})

/* Close when the backdrop itself is clicked. */
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close()
})

/* ------------------------------------------------------------------ */
/* Enquiry validation (deterministic, no network request)              */
/* ------------------------------------------------------------------ */

form.addEventListener('input', (event) => {
  const input = event.target
  if (input && input.id) clearFieldError(input)
})

form.addEventListener('submit', (event) => {
  event.preventDefault() // deterministic: never a network request
  let firstInvalid = null
  for (const rule of VALIDATORS) {
    const input = document.getElementById(rule.id)
    const message = rule.check(input.value)
    showFieldError(input, message)
    if (message && !firstInvalid) firstInvalid = input
  }
  if (firstInvalid) {
    firstInvalid.focus()
    return
  }
  form.hidden = true
  successBox.hidden = false
  successBox.setAttribute('tabindex', '-1')
  successBox.focus()
})

/* ------------------------------------------------------------------ */
/* Questions — keyboard-operable disclosures                           */
/* ------------------------------------------------------------------ */

$$('.faq-item__trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const expanded = trigger.getAttribute('aria-expanded') === 'true'
    const panel = document.getElementById(trigger.getAttribute('aria-controls'))
    trigger.setAttribute('aria-expanded', String(!expanded))
    panel.hidden = expanded
  })
})

/* ------------------------------------------------------------------ */
/* Restrained entrance motion, removed under reduced motion            */
/* ------------------------------------------------------------------ */

const revealTargets = $$('[data-reveal]')
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealTargets.forEach((el) => el.classList.add('is-visible'))
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  )
  revealTargets.forEach((el) => observer.observe(el))
}
