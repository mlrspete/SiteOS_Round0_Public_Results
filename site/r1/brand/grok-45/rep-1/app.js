document.documentElement.dataset.siteosStarter = 'neutral-web-v1'

/** @typedef {'focus' | 'field' | 'hearth'} StudioId */

const CONTENT = {
  brand: 'Serein',
  nav: [
    { id: 'studios', label: 'Studios' },
    { id: 'approach', label: 'Approach' },
    { id: 'process', label: 'Process' },
    { id: 'questions', label: 'Questions' },
  ],
  primaryAction: 'Plan your studio',
  hero: {
    eyebrow: 'Modular rooms for considered living',
    heading: 'A room for the work that matters.',
    body: 'Serein creates compact backyard studios with a quiet architectural character. Choose a proven footprint, then shape the interior around focused work, making or unhurried hosting.',
    primaryCta: 'Compare the studios',
    secondaryCta: 'See how it works',
    note: 'Designed as a room first—not a shed dressed up later.',
  },
  models: {
    eyebrow: 'Three proven footprints',
    heading: 'Start with the way you want to use the room.',
  },
  studios: [
    {
      id: 'focus',
      name: 'Focus 12',
      label: 'Focused work',
      area: '12 m²',
      dimensions: '3.0 × 4.0 m',
      summary:
        'A compact, single-purpose studio for deep work, consultations or study.',
      detail:
        'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not.',
      hasInterior: true,
    },
    {
      id: 'field',
      name: 'Field 18',
      label: 'Work + make',
      area: '18 m²',
      dimensions: '3.6 × 5.0 m',
      summary:
        'A wider plan for creative practice, paired desks or small client sessions.',
      detail:
        'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.',
      hasInterior: true,
    },
    {
      id: 'hearth',
      name: 'Hearth 24',
      label: 'Host + retreat',
      area: '24 m²',
      dimensions: '4.0 × 6.0 m',
      summary:
        'A generous room for guest overflow, reading, music or work that needs space around it.',
      detail:
        'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.',
      hasInterior: false,
    },
  ],
  approach: {
    eyebrow: 'Built from the inside out',
    heading: 'Useful space, quiet materials, no decorative noise.',
    principles: [
      {
        title: 'One clear purpose',
        body: 'Every plan begins with the activity that needs the room. Openings, storage and services support that use before visual gestures are added.',
      },
      {
        title: 'A restrained material set',
        body: 'Durable exterior cladding, warm internal lining and honest junctions create character through proportion and texture rather than applied decoration.',
      },
      {
        title: 'Adaptable over time',
        body: 'Furniture-ready walls and a simple service strategy allow the studio to move from office to workshop, retreat or guest room as the household changes.',
      },
    ],
    longCopy:
      'A small room has no spare space for unresolved decisions. Door swings, glare, storage depth, power locations, acoustic separation and the view from a seated position all compete inside the same compact envelope. Serein treats those constraints as the design brief: each standard footprint establishes a disciplined starting point while leaving enough flexibility for the room to feel personal, useful and calm.',
  },
  process: {
    eyebrow: 'A legible path from idea to room',
    heading: 'Four stages, with the important decisions made early.',
    steps: [
      {
        title: 'Fit check',
        body: 'We confirm intended use, access, broad site constraints and the most suitable footprint.',
      },
      {
        title: 'Studio plan',
        body: 'You select the internal arrangement, material direction and service positions from a controlled set of options.',
      },
      {
        title: 'Site confirmation',
        body: 'The concept is checked against measured site information before production details are finalized.',
      },
      {
        title: 'Delivery plan',
        body: 'You receive a clear summary of scope, responsibilities and the next project steps.',
      },
    ],
    disclosure:
      'This benchmark concept does not represent a real building supplier. Planning, site, engineering and construction requirements would need project-specific professional advice.',
  },
  questions: [
    {
      q: 'Can I use a different footprint?',
      a: 'The three footprints are the starting point for this concept. The enquiry should capture constraints rather than promise custom structural work.',
    },
    {
      q: 'Is the interior fixed?',
      a: 'No. Each model has an organizing idea, but storage, desk and utility zones can respond to the intended use.',
    },
    {
      q: 'What should I prepare before enquiring?',
      a: 'Your preferred model, intended use, postcode, approximate access conditions and any timing constraint are enough for an initial conversation.',
    },
    {
      q: 'Does this page provide a quote?',
      a: 'No. The form records a project enquiry and returns a deterministic confirmation only.',
    },
  ],
  closing: {
    eyebrow: 'Make the next room count',
    heading: 'Choose a footprint. Tell us what the room needs to make possible.',
    cta: 'Plan your studio',
  },
  enquirySuccess:
    'Your studio note is ready. Serein would use these details to prepare the first fit-check conversation.',
}

/** Long-copy fixture: Focus detail replaced with twice-length content */
const LONG_COPY_FOCUS_DETAIL =
  'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not. When the plan is tight, every millimetre must earn its place: the desk faces the moderated light, services sit where the body already turns, and storage depths are fixed so the room never collapses into clutter at the end of a long stretch of concentration.'

/** Invalid studio query fixture values for resilience testing */
const INVALID_STUDIO_FIXTURE = 'studio=unknown-model'

const VALID_STUDIOS = new Set(CONTENT.studios.map((s) => s.id))

// ——— Inline SVG assets (local, no network) ———

function exteriorSvg(id, w, d) {
  const tones = {
    focus: { wall: '#C4B8A8', roof: '#3D3A36', frame: '#2A2825', glass: '#A8B5B0' },
    field: { wall: '#B7A990', roof: '#35322E', frame: '#242220', glass: '#9AADA8' },
    hearth: { wall: '#C9BAA4', roof: '#2F2C29', frame: '#1F1D1B', glass: '#95A8A4' },
  }
  const t = tones[id]
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" role="img" aria-labelledby="ext-title-${id}">
  <title id="ext-title-${id}">${id} exterior illustration</title>
  <rect width="480" height="320" fill="#E8E2D6"/>
  <rect x="0" y="240" width="480" height="80" fill="#D4C9B5"/>
  <polygon points="60,240 60,120 240,70 420,120 420,240" fill="${t.wall}"/>
  <polygon points="60,120 240,70 420,120 400,110 240,64 80,110" fill="${t.roof}"/>
  <rect x="100" y="150" width="${Math.min(90, w * 18)}" height="70" fill="${t.glass}" stroke="${t.frame}" stroke-width="4"/>
  <rect x="280" y="150" width="${Math.min(70, d * 12)}" height="70" fill="${t.glass}" stroke="${t.frame}" stroke-width="4"/>
  <rect x="360" y="175" width="28" height="65" fill="${t.frame}"/>
  <line x1="40" y1="240" x2="440" y2="240" stroke="${t.frame}" stroke-width="2" opacity="0.35"/>
  <text x="40" y="300" fill="#5C564C" font-family="system-ui,sans-serif" font-size="13">${w.toFixed(1)} × ${d.toFixed(1)} m</text>
</svg>`
}

function planSvg(id, w, d) {
  const scale = 48
  const pw = w * scale
  const ph = d * scale
  const ox = (360 - pw) / 2
  const oy = (280 - ph) / 2
  const zones =
    id === 'focus'
      ? `<rect x="${ox + 8}" y="${oy + 8}" width="${pw * 0.35}" height="${ph - 16}" fill="#D9CDB8" opacity="0.85"/>
         <text x="${ox + 12}" y="${oy + ph / 2}" fill="#4A453C" font-size="11" font-family="system-ui,sans-serif">Work wall</text>`
      : id === 'field'
        ? `<rect x="${ox + pw * 0.2}" y="${oy + 12}" width="${pw * 0.6}" height="${ph - 24}" fill="#D4C8B0" opacity="0.7"/>
           <text x="${ox + pw * 0.35}" y="${oy + ph / 2}" fill="#4A453C" font-size="11" font-family="system-ui,sans-serif">Open span</text>`
        : `<rect x="${ox + pw - pw * 0.28}" y="${oy + 8}" width="${pw * 0.22}" height="${ph - 16}" fill="#D2C6B0" opacity="0.85"/>
           <text x="${ox + pw - pw * 0.26}" y="${oy + ph / 2}" fill="#4A453C" font-size="10" font-family="system-ui,sans-serif">Service</text>`
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 280" role="img" aria-labelledby="plan-title-${id}">
  <title id="plan-title-${id}">${id} plan diagram</title>
  <rect width="360" height="280" fill="#F0EBE1"/>
  <rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="#E8E0D2" stroke="#2A2825" stroke-width="3"/>
  ${zones}
  <rect x="${ox + pw * 0.4}" y="${oy + ph - 3}" width="${pw * 0.18}" height="6" fill="#2A2825"/>
  <text x="18" y="24" fill="#5C564C" font-family="system-ui,sans-serif" font-size="12">Plan · ${w.toFixed(1)} × ${d.toFixed(1)} m</text>
</svg>`
}

function materialSvg(kind) {
  const specs = {
    cladding: {
      title: 'Exterior cladding',
      bg: '#B8A890',
      pattern: Array.from({ length: 8 }, (_, i) =>
        `<line x1="20" y1="${40 + i * 22}" x2="300" y2="${28 + i * 22}" stroke="#8A7A62" stroke-width="6" opacity="0.55"/>`,
      ).join(''),
    },
    lining: {
      title: 'Internal lining',
      bg: '#DCCFBA',
      pattern: Array.from({ length: 10 }, (_, i) =>
        `<line x1="${30 + i * 28}" y1="24" x2="${30 + i * 28}" y2="200" stroke="#C4B49A" stroke-width="10"/>`,
      ).join(''),
    },
    junction: {
      title: 'Honest junction',
      bg: '#CFC4B2',
      pattern: `
        <rect x="40" y="40" width="120" height="140" fill="#B7A992"/>
        <rect x="160" y="40" width="120" height="140" fill="#E4D8C4"/>
        <line x1="160" y1="30" x2="160" y2="190" stroke="#2A2825" stroke-width="3"/>
        <circle cx="160" cy="110" r="4" fill="#2A2825"/>`,
    },
  }
  const s = specs[kind]
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" role="img" aria-labelledby="mat-${kind}">
  <title id="mat-${kind}">${s.title}</title>
  <rect width="320" height="220" fill="${s.bg}"/>
  ${s.pattern}
  <rect x="0" y="180" width="320" height="40" fill="#2A2825" opacity="0.88"/>
  <text x="16" y="205" fill="#F5F0E8" font-family="system-ui,sans-serif" font-size="13">${s.title}</text>
</svg>`
}

const dims = { focus: [3.0, 4.0], field: [3.6, 5.0], hearth: [4.0, 6.0] }

function svgDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

const ASSETS = {
  exterior: Object.fromEntries(
    CONTENT.studios.map((s) => {
      const [w, d] = dims[s.id]
      return [s.id, svgDataUri(exteriorSvg(s.id, w, d))]
    }),
  ),
  plan: Object.fromEntries(
    CONTENT.studios.map((s) => {
      const [w, d] = dims[s.id]
      return [s.id, svgDataUri(planSvg(s.id, w, d))]
    }),
  ),
  interior: {
    focus: svgDataUri(materialSvg('lining')),
    field: svgDataUri(materialSvg('cladding')),
    // hearth deliberately missing
  },
  materials: [
    { id: 'cladding', src: svgDataUri(materialSvg('cladding')), label: 'Exterior cladding' },
    { id: 'lining', src: svgDataUri(materialSvg('lining')), label: 'Internal lining' },
    { id: 'junction', src: svgDataUri(materialSvg('junction')), label: 'Honest junction' },
  ],
}

// Expose fixtures for deterministic local behaviour / evaluator resilience
window.__SEREIN_FIXTURES__ = {
  longCopyFocusDetail: LONG_COPY_FOCUS_DETAIL,
  invalidStudioQuery: INVALID_STUDIO_FIXTURE,
  missingHearthInterior: true,
  content: CONTENT,
}

// ——— State ———

/** @type {StudioId | null} */
let selectedStudio = null
let mobileMenuOpen = false
let enquiryOpen = false
let formSubmitted = false
/** @type {Record<string, string>} */
let fieldErrors = {}
let previousFocus = null
/** @type {Set<number>} */
const openQuestions = new Set()

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ——— URL / history ———

function readStudioFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const value = params.get('studio')
  if (value && VALID_STUDIOS.has(value)) return /** @type {StudioId} */ (value)
  return null
}

function writeStudioToUrl(id, { push = true } = {}) {
  const url = new URL(window.location.href)
  if (id) url.searchParams.set('studio', id)
  else url.searchParams.delete('studio')
  if (push) history.pushState({ studio: id }, '', url)
  else history.replaceState({ studio: id }, '', url)
}

/**
 * Single source of truth: selectedStudio drives UI, form, and optional URL write.
 * @param {StudioId | null} id
 * @param {{ syncUrl?: boolean, push?: boolean }} [opts]
 */
function setSelectedStudio(id, { syncUrl = true, push = true } = {}) {
  selectedStudio = id
  if (syncUrl) writeStudioToUrl(id, { push })
  renderStudioSelection()
  syncEnquiryModelField()
}

// ——— DOM helpers ———

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v
    else if (k === 'text') node.textContent = v
    else if (k === 'html') node.innerHTML = v
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
    else if (v === false || v == null) continue
    else if (v === true) node.setAttribute(k, '')
    else node.setAttribute(k, String(v))
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue
    node.append(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  return node
}

function getHeaderOffset() {
  const header = document.querySelector('[data-testid="site-header"]')
  return (header?.getBoundingClientRect().height ?? 72) + 12
}

function scrollToId(id) {
  const target = document.getElementById(id)
  if (!target) return
  const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset()
  window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
  // Move focus to heading for a11y without short sticky cover
  const heading = target.querySelector('h2, h1')
  if (heading instanceof HTMLElement) {
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

// ——— Focus trap ———

function getFocusable(root) {
  return [
    ...root.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter(
    (n) =>
      n instanceof HTMLElement &&
      !n.hasAttribute('disabled') &&
      n.getClientRects().length > 0,
  )
}

function trapFocus(e, root) {
  if (e.key !== 'Tab') return
  const list = getFocusable(root)
  if (!list.length) return
  const first = list[0]
  const last = list[list.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

// ——— Build page ———

function buildHeader() {
  const navLinks = CONTENT.nav.map((item) =>
    el(
      'a',
      {
        href: `#${item.id}`,
        className: 'nav-link',
        onClick: (e) => {
          e.preventDefault()
          closeMobileMenu()
          scrollToId(item.id)
        },
      },
      [item.label],
    ),
  )

  const planBtnDesktop = el(
    'button',
    {
      type: 'button',
      className: 'btn btn-primary',
      'data-testid': 'studio-enquiry-open',
      onClick: () => openEnquiry(),
    },
    [CONTENT.primaryAction],
  )

  const planBtnMobile = el(
    'button',
    {
      type: 'button',
      className: 'btn btn-primary btn-block',
      'data-testid': 'studio-enquiry-open',
      onClick: () => {
        closeMobileMenu()
        openEnquiry()
      },
    },
    [CONTENT.primaryAction],
  )

  const toggle = el(
    'button',
    {
      type: 'button',
      className: 'menu-toggle',
      'data-testid': 'mobile-menu-toggle',
      'aria-expanded': 'false',
      'aria-controls': 'mobile-nav',
      'aria-label': 'Open menu',
      onClick: () => toggleMobileMenu(),
    },
    [
      el('span', { className: 'menu-toggle-bar', 'aria-hidden': 'true' }),
      el('span', { className: 'menu-toggle-bar', 'aria-hidden': 'true' }),
      el('span', { className: 'menu-toggle-bar', 'aria-hidden': 'true' }),
    ],
  )

  return el('header', { className: 'site-header', 'data-testid': 'site-header' }, [
    el('div', { className: 'header-inner' }, [
      el('a', { href: '#top', className: 'brand', onClick: (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }) } }, [
        CONTENT.brand,
      ]),
      el('nav', { className: 'nav-desktop', 'aria-label': 'Primary' }, [...navLinks, planBtnDesktop]),
      toggle,
    ]),
    el(
      'nav',
      {
        id: 'mobile-nav',
        className: 'nav-mobile',
        'aria-label': 'Mobile primary',
        hidden: true,
      },
      [
        ...CONTENT.nav.map((item) =>
          el(
            'a',
            {
              href: `#${item.id}`,
              className: 'nav-link',
              onClick: (e) => {
                e.preventDefault()
                closeMobileMenu()
                scrollToId(item.id)
              },
            },
            [item.label],
          ),
        ),
        planBtnMobile,
      ],
    ),
  ])
}

function toggleMobileMenu() {
  mobileMenuOpen = !mobileMenuOpen
  const nav = document.getElementById('mobile-nav')
  const toggle = document.querySelector('[data-testid="mobile-menu-toggle"]')
  if (!nav || !toggle) return
  nav.hidden = !mobileMenuOpen
  toggle.setAttribute('aria-expanded', String(mobileMenuOpen))
  toggle.setAttribute('aria-label', mobileMenuOpen ? 'Close menu' : 'Open menu')
  document.body.classList.toggle('menu-open', mobileMenuOpen)
}

function closeMobileMenu() {
  if (!mobileMenuOpen) return
  mobileMenuOpen = false
  const nav = document.getElementById('mobile-nav')
  const toggle = document.querySelector('[data-testid="mobile-menu-toggle"]')
  if (nav) nav.hidden = true
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'false')
    toggle.setAttribute('aria-label', 'Open menu')
  }
  document.body.classList.remove('menu-open')
}

function buildHero() {
  const h = CONTENT.hero
  return el('section', { className: 'hero', id: 'top', 'aria-labelledby': 'hero-heading' }, [
    el('div', { className: 'hero-grid' }, [
      el('div', { className: 'hero-copy' }, [
        el('p', { className: 'eyebrow' }, [h.eyebrow]),
        el('h1', { id: 'hero-heading' }, [h.heading]),
        el('p', { className: 'lede' }, [h.body]),
        el('div', { className: 'hero-actions' }, [
          el(
            'a',
            {
              href: '#studios',
              className: 'btn btn-primary',
              onClick: (e) => {
                e.preventDefault()
                scrollToId('studios')
              },
            },
            [h.primaryCta],
          ),
          el(
            'a',
            {
              href: '#process',
              className: 'btn btn-ghost',
              onClick: (e) => {
                e.preventDefault()
                scrollToId('process')
              },
            },
            [h.secondaryCta],
          ),
        ]),
        el('p', { className: 'hero-note' }, [h.note]),
      ]),
      el('div', { className: 'hero-panel', 'aria-hidden': 'true' }, [
        el('div', { className: 'hero-mass' }),
        el('div', { className: 'hero-mass hero-mass-offset' }),
        el('div', { className: 'hero-accent-rule' }),
      ]),
    ]),
  ])
}

function studioDetailText(studio) {
  if (studio.id === 'focus') return LONG_COPY_FOCUS_DETAIL
  return studio.detail
}

function buildStudioExplorer() {
  const section = el(
    'section',
    {
      className: 'studios',
      id: 'studios',
      'data-testid': 'studio-explorer',
      'aria-labelledby': 'studios-heading',
    },
    [
      el('div', { className: 'section-head' }, [
        el('p', { className: 'eyebrow' }, [CONTENT.models.eyebrow]),
        el('h2', { id: 'studios-heading' }, [CONTENT.models.heading]),
      ]),
      el('div', { className: 'studio-layout' }, [
        el(
          'div',
          { className: 'studio-rail', role: 'tablist', 'aria-label': 'Studio models' },
          CONTENT.studios.map((studio) =>
            el(
              'button',
              {
                type: 'button',
                role: 'tab',
                className: 'studio-tab',
                id: `tab-${studio.id}`,
                'data-testid': `studio-${studio.id}`,
                'data-studio': studio.id,
                'aria-selected': 'false',
                'aria-controls': 'studio-selection',
                onClick: () => setSelectedStudio(/** @type {StudioId} */ (studio.id)),
              },
              [
                el('span', { className: 'studio-tab-name' }, [studio.name]),
                el('span', { className: 'studio-tab-label' }, [studio.label]),
                el('span', { className: 'studio-tab-meta' }, [
                  `${studio.area} · ${studio.dimensions}`,
                ]),
              ],
            ),
          ),
        ),
        el('div', {
          className: 'studio-stage',
          id: 'studio-selection',
          'data-testid': 'studio-selection',
          role: 'tabpanel',
          tabindex: '0',
        }),
      ]),
    ],
  )
  return section
}

function renderStudioSelection() {
  const stage = document.querySelector('[data-testid="studio-selection"]')
  if (!stage) return

  // Update tabs
  document.querySelectorAll('.studio-tab').forEach((btn) => {
    const id = btn.getAttribute('data-studio')
    const selected = id === selectedStudio
    btn.classList.toggle('is-selected', selected)
    btn.setAttribute('aria-selected', String(selected))
  })

  const studio =
    CONTENT.studios.find((s) => s.id === selectedStudio) ?? CONTENT.studios[0]
  const isExplicit = selectedStudio != null
  const activeId = isExplicit ? selectedStudio : studio.id

  stage.setAttribute('data-active-studio', activeId)
  stage.classList.toggle('has-selection', isExplicit)

  const exterior = ASSETS.exterior[activeId]
  const plan = ASSETS.plan[activeId]
  const interior = ASSETS.interior[activeId]
  const detail = studioDetailText(studio)

  stage.replaceChildren(
    el('div', { className: 'stage-media' }, [
      el('figure', { className: 'media-block media-exterior' }, [
        el('img', {
          src: exterior,
          alt: `${studio.name} exterior`,
          width: '480',
          height: '320',
        }),
        el('figcaption', {}, ['Exterior massing']),
      ]),
      el('figure', { className: 'media-block media-plan' }, [
        el('img', {
          src: plan,
          alt: `${studio.name} plan diagram`,
          width: '360',
          height: '280',
        }),
        el('figcaption', {}, ['Organising plan']),
      ]),
      interior
        ? el('figure', { className: 'media-block media-interior' }, [
            el('img', {
              src: interior,
              alt: `${studio.name} interior material`,
              width: '320',
              height: '220',
            }),
            el('figcaption', {}, ['Interior character']),
          ])
        : el(
            'div',
            {
              className: 'media-fallback',
              'data-testid': 'missing-media-fallback',
              role: 'img',
              'aria-label': `${studio.name} interior media unavailable`,
            },
            [
              el('span', { className: 'fallback-label' }, ['Interior preview unavailable']),
              el('span', { className: 'fallback-note' }, [
                `${studio.name} interior asset is not supplied in this fixture set.`,
              ]),
            ],
          ),
    ]),
    el('div', { className: 'stage-copy' }, [
      el('p', { className: 'stage-kicker' }, [studio.label]),
      el('h3', { className: 'stage-title' }, [studio.name]),
      el('p', { className: 'stage-metrics' }, [
        el('span', {}, [studio.area]),
        el('span', { className: 'dot' }, ['·']),
        el('span', {}, [studio.dimensions]),
      ]),
      el('p', { className: 'stage-summary' }, [studio.summary]),
      el('p', { className: 'stage-detail', 'data-long-detail': studio.id === 'focus' ? 'true' : 'false' }, [
        detail,
      ]),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-accent',
          'data-choose': studio.id,
          onClick: () => {
            setSelectedStudio(/** @type {StudioId} */ (studio.id))
            openEnquiry()
          },
        },
        [`Choose ${studio.name}`],
      ),
    ]),
  )
}

function buildApproach() {
  const a = CONTENT.approach
  return el(
    'section',
    { className: 'approach', id: 'approach', 'aria-labelledby': 'approach-heading' },
    [
      el('div', { className: 'approach-sticky-grid' }, [
        el('div', { className: 'approach-sticky' }, [
          el('p', { className: 'eyebrow' }, [a.eyebrow]),
          el('h2', { id: 'approach-heading' }, [a.heading]),
          el('div', { className: 'material-strip' }, [
            ...ASSETS.materials.map((m) =>
              el('figure', { className: 'material-card' }, [
                el('img', { src: m.src, alt: m.label, width: '320', height: '220' }),
                el('figcaption', {}, [m.label]),
              ]),
            ),
          ]),
        ]),
        el('div', { className: 'approach-scroll' }, [
          el(
            'ol',
            { className: 'principles' },
            a.principles.map((p, i) =>
              el('li', { className: 'principle' }, [
                el('span', { className: 'principle-index' }, [`0${i + 1}`]),
                el('h3', {}, [p.title]),
                el('p', {}, [p.body]),
              ]),
            ),
          ),
          el('p', { className: 'long-copy' }, [a.longCopy]),
        ]),
      ]),
    ],
  )
}

function buildProcess() {
  const p = CONTENT.process
  return el(
    'section',
    { className: 'process', id: 'process', 'aria-labelledby': 'process-heading' },
    [
      el('div', { className: 'section-head narrow' }, [
        el('p', { className: 'eyebrow' }, [p.eyebrow]),
        el('h2', { id: 'process-heading' }, [p.heading]),
      ]),
      el(
        'ol',
        { className: 'process-steps' },
        p.steps.map((step, i) =>
          el('li', { className: 'process-step' }, [
            el('span', { className: 'step-num' }, [String(i + 1).padStart(2, '0')]),
            el('div', {}, [
              el('h3', {}, [step.title]),
              el('p', {}, [step.body]),
            ]),
          ]),
        ),
      ),
      el('p', { className: 'process-disclosure' }, [p.disclosure]),
    ],
  )
}

function buildQuestions() {
  const list = el('div', { className: 'faq-list' })
  CONTENT.questions.forEach((item, index) => {
    const panelId = `faq-panel-${index}`
    const btnId = `faq-btn-${index}`
    const btn = el(
      'button',
      {
        type: 'button',
        className: 'faq-trigger',
        id: btnId,
        'aria-expanded': 'false',
        'aria-controls': panelId,
        onClick: () => toggleQuestion(index),
      },
      [
        el('span', {}, [item.q]),
        el('span', { className: 'faq-icon', 'aria-hidden': 'true' }, ['+']),
      ],
    )
    const panel = el(
      'div',
      {
        id: panelId,
        className: 'faq-panel',
        role: 'region',
        'aria-labelledby': btnId,
        hidden: true,
      },
      [el('p', {}, [item.a])],
    )
    list.append(
      el('div', { className: 'faq-item', 'data-faq-index': String(index) }, [btn, panel]),
    )
  })

  return el(
    'section',
    {
      className: 'questions',
      id: 'questions',
      'data-testid': 'questions',
      'aria-labelledby': 'questions-heading',
    },
    [
      el('div', { className: 'section-head narrow' }, [
        el('h2', { id: 'questions-heading' }, ['Questions']),
      ]),
      list,
    ],
  )
}

function toggleQuestion(index) {
  const item = document.querySelector(`[data-faq-index="${index}"]`)
  if (!item) return
  const btn = item.querySelector('.faq-trigger')
  const panel = item.querySelector('.faq-panel')
  const icon = item.querySelector('.faq-icon')
  if (!(btn instanceof HTMLElement) || !(panel instanceof HTMLElement)) return

  const willOpen = !openQuestions.has(index)
  if (willOpen) openQuestions.add(index)
  else openQuestions.delete(index)

  btn.setAttribute('aria-expanded', String(willOpen))
  panel.hidden = !willOpen
  if (icon) icon.textContent = willOpen ? '−' : '+'
  item.classList.toggle('is-open', willOpen)
}

function buildClosing() {
  const c = CONTENT.closing
  return el('section', { className: 'closing', id: 'closing', 'aria-labelledby': 'closing-heading' }, [
    el('p', { className: 'eyebrow' }, [c.eyebrow]),
    el('h2', { id: 'closing-heading' }, [c.heading]),
    el(
      'button',
      {
        type: 'button',
        className: 'btn btn-primary btn-lg',
        'data-testid': 'studio-enquiry-open',
        onClick: () => openEnquiry(),
      },
      [c.cta],
    ),
  ])
}

function buildEnquiryDialog() {
  const backdrop = el('div', {
    className: 'enquiry-backdrop',
    hidden: true,
    'data-enquiry-backdrop': 'true',
  })

  const dialog = el(
    'div',
    {
      className: 'enquiry-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'enquiry-title',
      hidden: true,
      'data-enquiry-dialog': 'true',
    },
    [
      el('div', { className: 'enquiry-header' }, [
        el('h2', { id: 'enquiry-title' }, ['Plan your studio']),
        el(
          'button',
          {
            type: 'button',
            className: 'enquiry-close',
            'aria-label': 'Close enquiry',
            onClick: () => closeEnquiry(),
          },
          ['×'],
        ),
      ]),
      el('div', { className: 'enquiry-body' }, [
        el(
          'form',
          {
            className: 'enquiry-form',
            'data-testid': 'studio-enquiry-form',
            novalidate: true,
            onSubmit: (e) => handleSubmit(e),
          },
          [
            field('name', 'Name', 'text', { autocomplete: 'name', required: true }),
            field('email', 'Email', 'email', { autocomplete: 'email', required: true }),
            field('postcode', 'Postcode', 'text', {
              autocomplete: 'postal-code',
              required: true,
              inputmode: 'numeric',
            }),
            el('div', { className: 'field', 'data-field': 'studio' }, [
              el('label', { for: 'field-studio' }, ['Preferred studio']),
              el(
                'select',
                {
                  id: 'field-studio',
                  name: 'studio',
                  required: true,
                  'aria-describedby': 'error-studio',
                },
                [
                  el('option', { value: '' }, ['Select a studio']),
                  ...CONTENT.studios.map((s) =>
                    el('option', { value: s.id }, [s.name]),
                  ),
                ],
              ),
              el('p', { className: 'field-error', id: 'error-studio', hidden: true }),
            ]),
            field('use', 'Intended use', 'text', { required: true }),
            el('div', { className: 'field', 'data-field': 'note' }, [
              el('label', { for: 'field-note' }, ['Project note']),
              el('textarea', {
                id: 'field-note',
                name: 'note',
                rows: '5',
                required: true,
                minlength: '30',
                'aria-describedby': 'error-note note-hint',
              }),
              el('p', { className: 'field-hint', id: 'note-hint' }, [
                'At least 30 characters.',
              ]),
              el('p', { className: 'field-error', id: 'error-note', hidden: true }),
            ]),
            el(
              'button',
              { type: 'submit', className: 'btn btn-primary btn-block' },
              ['Send studio note'],
            ),
          ],
        ),
        el(
          'div',
          {
            className: 'enquiry-success',
            'data-testid': 'studio-enquiry-success',
            hidden: true,
            role: 'status',
          },
          [el('p', {}, [CONTENT.enquirySuccess])],
        ),
      ]),
    ],
  )

  backdrop.addEventListener('click', () => closeEnquiry())
  return el('div', { className: 'enquiry-root' }, [backdrop, dialog])
}

function field(name, label, type, attrs = {}) {
  return el('div', { className: 'field', 'data-field': name }, [
    el('label', { for: `field-${name}` }, [label]),
    el('input', {
      id: `field-${name}`,
      name,
      type,
      'aria-describedby': `error-${name}`,
      ...Object.fromEntries(
        Object.entries(attrs).filter(([k]) => k !== 'required').map(([k, v]) => [k, v === true ? '' : v]),
      ),
      ...(attrs.required ? { required: '' } : {}),
    }),
    el('p', { className: 'field-error', id: `error-${name}`, hidden: true }),
  ])
}

function syncEnquiryModelField() {
  const select = document.getElementById('field-studio')
  if (!(select instanceof HTMLSelectElement)) return
  if (selectedStudio) select.value = selectedStudio
}

function openEnquiry() {
  enquiryOpen = true
  formSubmitted = false
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const backdrop = document.querySelector('[data-enquiry-backdrop]')
  const dialog = document.querySelector('[data-enquiry-dialog]')
  const form = document.querySelector('[data-testid="studio-enquiry-form"]')
  const success = document.querySelector('[data-testid="studio-enquiry-success"]')
  if (!(backdrop instanceof HTMLElement) || !(dialog instanceof HTMLElement)) return

  backdrop.hidden = false
  dialog.hidden = false
  document.body.classList.add('enquiry-open')

  if (form instanceof HTMLElement) form.hidden = false
  if (success instanceof HTMLElement) success.hidden = true

  syncEnquiryModelField()
  clearErrors()

  const first = dialog.querySelector('input, select, textarea, button')
  if (first instanceof HTMLElement) first.focus()
}

function closeEnquiry() {
  if (!enquiryOpen) return
  enquiryOpen = false
  const backdrop = document.querySelector('[data-enquiry-backdrop]')
  const dialog = document.querySelector('[data-enquiry-dialog]')
  if (backdrop instanceof HTMLElement) backdrop.hidden = true
  if (dialog instanceof HTMLElement) dialog.hidden = true
  document.body.classList.remove('enquiry-open')
  if (previousFocus) previousFocus.focus()
  previousFocus = null
}

function clearErrors() {
  fieldErrors = {}
  document.querySelectorAll('.field-error').forEach((n) => {
    if (n instanceof HTMLElement) {
      n.hidden = true
      n.textContent = ''
    }
  })
  document.querySelectorAll('.field').forEach((n) => n.classList.remove('has-error'))
  document.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'))
}

function showError(name, message) {
  fieldErrors[name] = message
  const wrap = document.querySelector(`[data-field="${name}"]`)
  const err = document.getElementById(`error-${name}`)
  const input = document.getElementById(`field-${name}`)
  if (wrap) wrap.classList.add('has-error')
  if (err instanceof HTMLElement) {
    err.hidden = false
    err.textContent = message
  }
  if (input instanceof HTMLElement) input.setAttribute('aria-invalid', 'true')
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function handleSubmit(e) {
  e.preventDefault()
  clearErrors()
  const form = e.target
  if (!(form instanceof HTMLFormElement)) return

  const data = new FormData(form)
  const name = String(data.get('name') ?? '').trim()
  const email = String(data.get('email') ?? '').trim()
  const postcode = String(data.get('postcode') ?? '').trim()
  const studio = String(data.get('studio') ?? '').trim()
  const use = String(data.get('use') ?? '').trim()
  const note = String(data.get('note') ?? '').trim()

  let ok = true
  if (!name) {
    showError('name', 'Enter your name.')
    ok = false
  }
  if (!email) {
    showError('email', 'Enter your email.')
    ok = false
  } else if (!validateEmail(email)) {
    showError('email', 'Enter a valid email address.')
    ok = false
  }
  if (!postcode) {
    showError('postcode', 'Enter your postcode.')
    ok = false
  }
  if (!studio || !VALID_STUDIOS.has(studio)) {
    showError('studio', 'Choose a preferred studio.')
    ok = false
  }
  if (!use) {
    showError('use', 'Describe the intended use.')
    ok = false
  }
  if (!note || note.length < 30) {
    showError('note', 'Add a project note of at least 30 characters.')
    ok = false
  }

  if (!ok) {
    const firstErr = form.querySelector('[aria-invalid="true"]')
    if (firstErr instanceof HTMLElement) firstErr.focus()
    return
  }

  // Deterministic success — no network
  formSubmitted = true
  form.hidden = true
  const success = document.querySelector('[data-testid="studio-enquiry-success"]')
  if (success instanceof HTMLElement) {
    success.hidden = false
    success.focus?.()
  }
}

function buildFooter() {
  return el('footer', { className: 'site-footer' }, [
    el('p', {}, [`${CONTENT.brand}`]),
    el('p', { className: 'footer-note' }, [
      'Modular backyard studios — concept presentation.',
    ]),
  ])
}

// ——— Mount ———

function mount() {
  const app = document.getElementById('app')
  if (!app) return

  document.title = 'Serein — Modular rooms for considered living'

  const header = buildHeader()
  const main = el('main', { id: 'main' }, [
    buildHero(),
    buildStudioExplorer(),
    buildApproach(),
    buildProcess(),
    buildQuestions(),
    buildClosing(),
  ])
  app.replaceChildren(
    header,
    main,
    buildFooter(),
    buildEnquiryDialog(),
  )

  // Initial studio from URL (invalid values ignored)
  const fromUrl = readStudioFromUrl()
  selectedStudio = fromUrl
  // Reflect valid selection without polluting history
  if (fromUrl) writeStudioToUrl(fromUrl, { push: false })
  renderStudioSelection()
  syncEnquiryModelField()

  window.addEventListener('popstate', () => {
    selectedStudio = readStudioFromUrl()
    renderStudioSelection()
    syncEnquiryModelField()
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (enquiryOpen) {
        e.preventDefault()
        closeEnquiry()
        return
      }
      if (mobileMenuOpen) {
        closeMobileMenu()
        document.querySelector('[data-testid="mobile-menu-toggle"]')?.focus()
      }
    }
    if (enquiryOpen) {
      const dialog = document.querySelector('[data-enquiry-dialog]')
      if (dialog instanceof HTMLElement) trapFocus(e, dialog)
    }
  })

  // Entrance motion class (CSS handles reduced-motion)
  if (!reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('.hero, .studios, .approach, .process, .questions, .closing').forEach((n) => {
      n.classList.add('reveal')
      observer.observe(n)
    })
  } else {
    document.querySelectorAll('.hero, .studios, .approach, .process, .questions, .closing').forEach((n) => {
      n.classList.add('is-visible')
    })
  }
}

mount()
