import {
  brand,
  nav,
  primaryAction,
  hero,
  explorer,
  studios,
  validStudioIds,
  approach,
  process,
  questions,
  closing,
  enquirySuccess,
  materials,
  intendedUses,
  longCopyFixture,
} from './content.js'
import { resolveMedia } from './assets.js'

/** Single source of truth for selection + form coordination. */
const state = {
  studioId: null,
  menuOpen: false,
  enquiryOpen: false,
  formSuccess: false,
  openQuestions: new Set(),
  errors: {},
  useLongCopy: false,
}

let lastFocusEl = null
let focusTrapHandler = null

function $(sel, root = document) {
  return root.querySelector(sel)
}

function $$(sel, root = document) {
  return [...root.querySelectorAll(sel)]
}

function getStudio(id) {
  return studios.find((s) => s.id === id) ?? null
}

function parseStudioFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('studio')
  if (raw == null || raw === '') return null
  if (!validStudioIds.includes(raw)) return null
  return raw
}

function writeStudioToUrl(id, { push = true } = {}) {
  const url = new URL(window.location.href)
  if (id && validStudioIds.includes(id)) {
    url.searchParams.set('studio', id)
  } else {
    url.searchParams.delete('studio')
  }
  const next = `${url.pathname}${url.search}${url.hash}`
  if (push) {
    history.pushState({ studio: id }, '', next)
  } else {
    history.replaceState({ studio: id }, '', next)
  }
}

function setStudio(id, { syncUrl = true, push = true } = {}) {
  const next = id && validStudioIds.includes(id) ? id : null
  state.studioId = next
  if (syncUrl) writeStudioToUrl(next, { push })
  renderSelectionUi()
  syncEnquiryModelField()
}

function studioDetail(studio) {
  if (studio.id === 'focus' && state.useLongCopy) {
    return studio.detailLong || longCopyFixture
  }
  return studio.detail
}

function mediaFigure(key, alt, { missing = false } = {}) {
  if (missing || !key) {
    return `<div class="media-fallback" data-testid="missing-media-fallback" role="img" aria-label="Interior imagery unavailable">
      <span class="media-fallback__label">Interior imagery</span>
      <span class="media-fallback__note">Not supplied for this footprint</span>
    </div>`
  }
  const src = resolveMedia(key)
  if (!src) {
    return `<div class="media-fallback" data-testid="missing-media-fallback" role="img" aria-label="Media unavailable">
      <span class="media-fallback__label">Media unavailable</span>
      <span class="media-fallback__note">Asset not found</span>
    </div>`
  }
  return `<figure class="media-frame"><img src="${src}" alt="${alt}" width="400" height="280" loading="lazy" decoding="async"/></figure>`
}

function buildPage() {
  const app = $('#app')
  app.innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header" data-testid="site-header">
      <div class="site-header__inner">
        <a class="brand" href="#top" data-nav="top">${brand}</a>
        <nav class="nav-desktop" aria-label="Primary">
          ${nav.map((item) => `<a href="#${item.id}" data-nav="${item.id}">${item.label}</a>`).join('')}
        </nav>
        <button type="button" class="btn btn--primary btn--sm studio-enquiry-open" data-testid="studio-enquiry-open" data-enquiry-open>
          ${primaryAction}
        </button>
        <button type="button" class="menu-toggle" data-testid="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
          <span class="menu-toggle__bars" aria-hidden="true"></span>
        </button>
      </div>
      <div id="mobile-menu" class="nav-mobile" hidden>
        <nav aria-label="Mobile">
          ${nav.map((item) => `<a href="#${item.id}" data-nav="${item.id}">${item.label}</a>`).join('')}
          <button type="button" class="btn btn--primary" data-enquiry-open>${primaryAction}</button>
        </nav>
      </div>
    </header>

    <main id="main">
      <section class="hero" id="top" aria-labelledby="hero-heading">
        <div class="hero__grid">
          <div class="hero__copy">
            <p class="eyebrow">${hero.eyebrow}</p>
            <h1 id="hero-heading">${hero.heading}</h1>
            <p class="lede">${hero.body}</p>
            <div class="hero__actions">
              <a class="btn btn--primary" href="#studios" data-nav="studios">${hero.primaryCta}</a>
              <a class="btn btn--ghost" href="#process" data-nav="process">${hero.secondaryCta}</a>
            </div>
            <p class="hero__note">${hero.note}</p>
          </div>
          <div class="hero__visual" aria-hidden="true">
            <div class="hero__panel">
              ${mediaFigure('exterior-field', '')}
              <div class="hero__offset">
                ${mediaFigure('plan-focus', '')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section studios" id="studios" aria-labelledby="studios-heading" data-testid="studio-explorer">
        <div class="section__intro">
          <p class="eyebrow">${explorer.eyebrow}</p>
          <h2 id="studios-heading">${explorer.heading}</h2>
        </div>
        <div class="studio-layout">
          <div class="studio-rail" role="list">
            ${studios
              .map((s) => {
                const testId =
                  s.id === 'focus'
                    ? 'studio-focus'
                    : s.id === 'field'
                      ? 'studio-field'
                      : 'studio-hearth'
                return `
              <button type="button" class="studio-card" role="listitem"
                id="studio-btn-${s.id}"
                data-testid="${testId}"
                data-studio="${s.id}"
                aria-pressed="false">
                <span class="studio-card__meta">
                  <span class="studio-card__label">${s.label}</span>
                  <span class="studio-card__area">${s.area}</span>
                </span>
                <span class="studio-card__name">${s.name}</span>
                <span class="studio-card__dims">${s.dimensions}</span>
                <span class="studio-card__summary">${s.summary}</span>
              </button>`
              })
              .join('')}
          </div>
          <div class="studio-stage" data-testid="studio-selection" data-selected="">
            <div class="studio-stage__empty" data-stage-empty>
              <p class="eyebrow">Select a footprint</p>
              <p>Choose Focus, Field or Hearth to compare plan, outlook and interior logic.</p>
            </div>
            <div class="studio-stage__active" data-stage-active hidden></div>
          </div>
        </div>
      </section>

      <section class="section approach" id="approach" aria-labelledby="approach-heading">
        <div class="approach__sticky-wrap">
          <div class="approach__side">
            <p class="eyebrow">${approach.eyebrow}</p>
            <h2 id="approach-heading">${approach.heading}</h2>
            <div class="material-row">
              ${materials
                .map(
                  (m) => `
                <figure class="material-card">
                  ${mediaFigure(m.asset, m.label)}
                  <figcaption>${m.label}</figcaption>
                </figure>`,
                )
                .join('')}
            </div>
          </div>
          <div class="approach__body">
            <ol class="principles">
              ${approach.principles
                .map(
                  (p, i) => `
                <li>
                  <span class="principles__n">0${i + 1}</span>
                  <h3>${p.title}</h3>
                  <p>${p.body}</p>
                </li>`,
                )
                .join('')}
            </ol>
            <p class="long-copy">${approach.longCopy}</p>
          </div>
        </div>
      </section>

      <section class="section process" id="process" aria-labelledby="process-heading">
        <div class="section__intro section__intro--split">
          <div>
            <p class="eyebrow">${process.eyebrow}</p>
            <h2 id="process-heading">${process.heading}</h2>
          </div>
        </div>
        <ol class="process-steps">
          ${process.stages
            .map(
              (s, i) => `
            <li class="process-step">
              <span class="process-step__n">${i + 1}</span>
              <h3>${s.title}</h3>
              <p>${s.body}</p>
            </li>`,
            )
            .join('')}
        </ol>
        <p class="disclosure">${process.disclosure}</p>
      </section>

      <section class="section questions" id="questions" aria-labelledby="questions-heading" data-testid="questions">
        <div class="section__intro">
          <p class="eyebrow">Common questions</p>
          <h2 id="questions-heading">Before you enquire</h2>
        </div>
        <div class="faq-list">
          ${questions
            .map(
              (item, i) => `
            <div class="faq-item">
              <h3>
                <button type="button" class="faq-trigger" id="faq-btn-${i}"
                  aria-expanded="false" aria-controls="faq-panel-${i}" data-faq="${i}">
                  <span>${item.q}</span>
                  <span class="faq-icon" aria-hidden="true"></span>
                </button>
              </h3>
              <div class="faq-panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}" hidden>
                <p>${item.a}</p>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </section>

      <section class="section closing" id="closing" aria-labelledby="closing-heading">
        <p class="eyebrow">${closing.eyebrow}</p>
        <h2 id="closing-heading">${closing.heading}</h2>
        <button type="button" class="btn btn--primary btn--lg" data-enquiry-open>${closing.cta}</button>
      </section>
    </main>

    <footer class="site-footer">
      <p><strong>${brand}</strong> — modular backyard studios</p>
    </footer>

    <div class="enquiry-root" data-enquiry-root hidden>
      <div class="enquiry-backdrop" data-enquiry-close tabindex="-1"></div>
      <div class="enquiry-dialog" role="dialog" aria-modal="true" aria-labelledby="enquiry-title" data-enquiry-dialog>
        <div class="enquiry-dialog__head">
          <h2 id="enquiry-title">Plan your studio</h2>
          <button type="button" class="icon-close" data-enquiry-close aria-label="Close enquiry">×</button>
        </div>
        <div data-enquiry-body>
          <form class="enquiry-form" data-testid="studio-enquiry-form" novalidate>
            <div class="field">
              <label for="enq-name">Name</label>
              <input id="enq-name" name="name" type="text" autocomplete="name" required />
              <p class="field-error" data-error-for="name" hidden></p>
            </div>
            <div class="field">
              <label for="enq-email">Email</label>
              <input id="enq-email" name="email" type="email" autocomplete="email" required />
              <p class="field-error" data-error-for="email" hidden></p>
            </div>
            <div class="field">
              <label for="enq-postcode">Postcode</label>
              <input id="enq-postcode" name="postcode" type="text" inputmode="numeric" autocomplete="postal-code" required />
              <p class="field-error" data-error-for="postcode" hidden></p>
            </div>
            <div class="field">
              <label for="enq-studio">Preferred studio</label>
              <select id="enq-studio" name="studio" required>
                <option value="">Select a model</option>
                ${studios.map((s) => `<option value="${s.id}">${s.name} — ${s.label}</option>`).join('')}
              </select>
              <p class="field-error" data-error-for="studio" hidden></p>
            </div>
            <div class="field">
              <label for="enq-use">Intended use</label>
              <select id="enq-use" name="use" required>
                <option value="">Select intended use</option>
                ${intendedUses.map((u) => `<option value="${u}">${u}</option>`).join('')}
              </select>
              <p class="field-error" data-error-for="use" hidden></p>
            </div>
            <div class="field">
              <label for="enq-note">Project note</label>
              <textarea id="enq-note" name="note" rows="4" required minlength="30" placeholder="At least 30 characters about site, access or timing."></textarea>
              <p class="field-error" data-error-for="note" hidden></p>
            </div>
            <button type="submit" class="btn btn--primary btn--block">Send studio note</button>
          </form>
        </div>
        <div class="enquiry-success" data-testid="studio-enquiry-success" data-enquiry-success hidden>
          <p>${enquirySuccess}</p>
          <button type="button" class="btn btn--ghost" data-enquiry-close>Close</button>
        </div>
      </div>
    </div>
  `
}

function renderStage() {
  const empty = $('[data-stage-empty]')
  const active = $('[data-stage-active]')
  const stage = $('[data-testid="studio-selection"]')
  const studio = getStudio(state.studioId)

  stage.dataset.selected = state.studioId || ''

  if (!studio) {
    empty.hidden = false
    active.hidden = true
    active.innerHTML = ''
    return
  }

  empty.hidden = true
  active.hidden = false
  const detail = studioDetail(studio)
  const interiorMissing = studio.interior == null
  active.innerHTML = `
    <div class="stage-head">
      <p class="eyebrow">${studio.label}</p>
      <h3>${studio.name}</h3>
      <p class="stage-specs"><span>${studio.area}</span><span>${studio.dimensions}</span></p>
    </div>
    <div class="stage-media">
      <div class="stage-media__primary">
        ${mediaFigure(studio.exterior, `${studio.name} exterior`)}
      </div>
      <div class="stage-media__secondary">
        ${mediaFigure(studio.plan, `${studio.name} plan`)}
        ${mediaFigure(studio.interior, `${studio.name} interior`, { missing: interiorMissing })}
      </div>
    </div>
    <div class="stage-copy">
      <p class="stage-summary">${studio.summary}</p>
      <p class="stage-detail" data-studio-detail>${detail}</p>
      <button type="button" class="btn btn--primary" data-choose-studio="${studio.id}">${studio.action}</button>
    </div>
  `
}

function renderSelectionUi() {
  $$('[data-studio]').forEach((btn) => {
    const id = btn.getAttribute('data-studio')
    const selected = id === state.studioId
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false')
    btn.classList.toggle('is-selected', selected)
  })
  renderStage()
  document.documentElement.dataset.studio = state.studioId || ''
}

function syncEnquiryModelField() {
  const select = $('#enq-studio')
  if (!select || state.formSuccess) return
  if (state.studioId) {
    select.value = state.studioId
  }
}

function openMenu() {
  state.menuOpen = true
  const menu = $('#mobile-menu')
  const toggle = $('[data-testid="mobile-menu-toggle"]')
  menu.hidden = false
  toggle.setAttribute('aria-expanded', 'true')
  toggle.setAttribute('aria-label', 'Close menu')
  document.body.classList.add('menu-open')
}

function closeMenu() {
  state.menuOpen = false
  const menu = $('#mobile-menu')
  const toggle = $('[data-testid="mobile-menu-toggle"]')
  menu.hidden = true
  toggle.setAttribute('aria-expanded', 'false')
  toggle.setAttribute('aria-label', 'Open menu')
  document.body.classList.remove('menu-open')
}

function getFocusable(container) {
  return $$(
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
    container,
  ).filter((el) => {
    if (el.hasAttribute('hidden') || el.closest('[hidden]')) return false
    const style = window.getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') return false
    return true
  })
}

function trapFocus(container) {
  releaseFocusTrap()
  focusTrapHandler = (e) => {
    if (e.key !== 'Tab') return
    const nodes = getFocusable(container)
    if (!nodes.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
  document.addEventListener('keydown', focusTrapHandler)
}

function releaseFocusTrap() {
  if (focusTrapHandler) {
    document.removeEventListener('keydown', focusTrapHandler)
    focusTrapHandler = null
  }
}

function openEnquiry() {
  lastFocusEl = document.activeElement
  state.enquiryOpen = true
  state.formSuccess = false
  const root = $('[data-enquiry-root]')
  const formWrap = $('[data-enquiry-body]')
  const success = $('[data-enquiry-success]')
  const form = $('[data-testid="studio-enquiry-form"]')
  root.hidden = false
  formWrap.hidden = false
  success.hidden = true
  if (form) {
    form.reset()
    clearErrors()
    syncEnquiryModelField()
  }
  document.body.classList.add('enquiry-open')
  closeMenu()
  const dialog = $('[data-enquiry-dialog]')
  trapFocus(dialog)
  const first = $('#enq-name') || $('[data-enquiry-close]', dialog)
  requestAnimationFrame(() => first?.focus())
}

function closeEnquiry() {
  state.enquiryOpen = false
  const root = $('[data-enquiry-root]')
  root.hidden = true
  document.body.classList.remove('enquiry-open')
  releaseFocusTrap()
  if (lastFocusEl && typeof lastFocusEl.focus === 'function') {
    lastFocusEl.focus()
  }
  lastFocusEl = null
}

function clearErrors() {
  state.errors = {}
  $$('[data-error-for]').forEach((el) => {
    el.hidden = true
    el.textContent = ''
  })
  $$('.field input, .field select, .field textarea').forEach((el) => {
    el.removeAttribute('aria-invalid')
    el.removeAttribute('aria-describedby')
  })
}

function showError(name, message) {
  state.errors[name] = message
  const err = $(`[data-error-for="${name}"]`)
  const field = document.getElementsByName(name)[0]
  if (err) {
    err.textContent = message
    err.hidden = false
    err.id = `error-${name}`
  }
  if (field) {
    field.setAttribute('aria-invalid', 'true')
    field.setAttribute('aria-describedby', `error-${name}`)
  }
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function validateForm(form) {
  clearErrors()
  const data = new FormData(form)
  const name = String(data.get('name') || '').trim()
  const email = String(data.get('email') || '').trim()
  const postcode = String(data.get('postcode') || '').trim()
  const studio = String(data.get('studio') || '').trim()
  const use = String(data.get('use') || '').trim()
  const note = String(data.get('note') || '').trim()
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
  if (!studio || !validStudioIds.includes(studio)) {
    showError('studio', 'Select a preferred studio.')
    ok = false
  }
  if (!use) {
    showError('use', 'Select an intended use.')
    ok = false
  }
  if (!note) {
    showError('note', 'Add a project note.')
    ok = false
  } else if (note.length < 30) {
    showError('note', 'Project note must be at least 30 characters.')
    ok = false
  }

  return ok
}

function handleSubmit(e) {
  e.preventDefault()
  const form = e.currentTarget
  if (!validateForm(form)) {
    const firstErr = form.querySelector('[aria-invalid="true"]')
    firstErr?.focus()
    return
  }
  state.formSuccess = true
  $('[data-enquiry-body]').hidden = true
  const success = $('[data-enquiry-success]')
  success.hidden = false
  const closeBtn = $('[data-enquiry-close]', success)
  closeBtn?.focus()
}

function scrollToId(id) {
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    return
  }
  const el = document.getElementById(id)
  if (!el) return
  const header = $('[data-testid="site-header"]')
  const offset = (header?.offsetHeight || 0) + 12
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  const heading = el.querySelector('h1, h2, h3')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function bindEvents() {
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]')
    if (nav) {
      e.preventDefault()
      const id = nav.getAttribute('data-nav')
      closeMenu()
      scrollToId(id)
      return
    }

    if (e.target.closest('[data-testid="mobile-menu-toggle"]')) {
      state.menuOpen ? closeMenu() : openMenu()
      return
    }

    if (e.target.closest('[data-enquiry-open]')) {
      e.preventDefault()
      openEnquiry()
      return
    }

    if (e.target.closest('[data-enquiry-close]')) {
      closeEnquiry()
      return
    }

    const studioBtn = e.target.closest('[data-studio]')
    if (studioBtn) {
      const id = studioBtn.getAttribute('data-studio')
      setStudio(id, { syncUrl: true, push: true })
      return
    }

    const choose = e.target.closest('[data-choose-studio]')
    if (choose) {
      const id = choose.getAttribute('data-choose-studio')
      setStudio(id, { syncUrl: true, push: true })
      openEnquiry()
      return
    }

    const faq = e.target.closest('[data-faq]')
    if (faq) {
      const idx = faq.getAttribute('data-faq')
      toggleFaq(idx, faq)
      return
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.enquiryOpen) {
        e.preventDefault()
        closeEnquiry()
        return
      }
      if (state.menuOpen) {
        e.preventDefault()
        closeMenu()
        $('[data-testid="mobile-menu-toggle"]')?.focus()
      }
    }
  })

  const form = $('[data-testid="studio-enquiry-form"]')
  form?.addEventListener('submit', handleSubmit)

  window.addEventListener('popstate', () => {
    const id = parseStudioFromUrl()
    setStudio(id, { syncUrl: false })
  })

  // Keep select/studio in sync when user changes form
  $('#enq-studio')?.addEventListener('change', (e) => {
    const val = e.target.value
    if (val && validStudioIds.includes(val)) {
      setStudio(val, { syncUrl: true, push: true })
    }
  })
}

function toggleFaq(idx, btn) {
  const panel = $(`#faq-panel-${idx}`)
  const expanded = btn.getAttribute('aria-expanded') === 'true'
  const next = !expanded
  btn.setAttribute('aria-expanded', next ? 'true' : 'false')
  panel.hidden = !next
  if (next) state.openQuestions.add(idx)
  else state.openQuestions.delete(idx)
}

function applyFixtures() {
  const params = new URLSearchParams(window.location.search)
  // long-copy fixture: use doubled Focus detail permanently for resilience,
  // or via ?fixture=long-copy. Default uses long copy so layout is exercised.
  if (params.get('fixture') === 'long-copy' || params.get('long-copy') === '1') {
    state.useLongCopy = true
  } else {
    // Always exercise long-detail resilience on Focus (brief fixture requirement)
    state.useLongCopy = true
  }
  // invalid studio query is handled by parseStudioFromUrl (returns null)
}

function setHeaderHeight() {
  const header = $('[data-testid="site-header"]')
  if (header) {
    document.documentElement.style.setProperty(
      '--header-h',
      `${header.offsetHeight}px`,
    )
  }
}

function init() {
  document.documentElement.dataset.siteosStarter = 'neutral-web-v1'
  document.title = 'Serein — Modular backyard studios'
  applyFixtures()
  buildPage()
  bindEvents()
  setHeaderHeight()
  window.addEventListener('resize', setHeaderHeight)

  const initial = parseStudioFromUrl()
  setStudio(initial, { syncUrl: false })
  // Ensure URL state object is seeded without clobbering invalid query strings
  history.replaceState({ studio: initial }, '', window.location.href)
}

init()
