const modes = {
  focus: {
    index: '01',
    name: 'Focus',
    label: '01 · Focus',
    cue: 'directed angle',
    copy: 'The inner ring angles toward the work surface while the outer field lowers, keeping contrast where the task needs it.',
  },
  drift: {
    index: '02',
    name: 'Drift',
    label: '02 · Drift',
    cue: 'wide angle',
    copy: 'Both rings settle into a wider, quieter field designed for reading, sketching and the last hour of the working day.',
  },
  signal: {
    index: '03',
    name: 'Signal',
    label: '03 · Signal',
    cue: 'offset angle',
    copy: 'A restrained colour layer marks a timer, transition or notification without adding another screen to the desk.',
  },
}

const chapterStates = {
  form: 'FORM',
  light: 'WIDE',
  control: 'PAUSED',
}

const shell = document.querySelector('[data-testid="launch-shell"]')
const modeButtons = [...document.querySelectorAll('.mode-button')]
const modeCopy = document.querySelector('[data-mode-copy]')
const modeLabel = document.querySelector('[data-mode-label]')
const enhancedStage = document.querySelector('[data-testid="product-stage"]')
const fallbackStage = document.querySelector('[data-testid="product-stage-fallback"]')

function modeFromUrl() {
  const requestedMode = new URL(window.location.href).searchParams.get('mode')
  return Object.hasOwn(modes, requestedMode) ? requestedMode : 'focus'
}

function renderMode(mode, updateHistory = false) {
  const next = modes[mode] ? mode : 'focus'
  const detail = modes[next]

  shell.dataset.mode = next
  modeButtons.forEach((button) => {
    const selected = button.dataset.mode === next
    button.classList.toggle('is-selected', selected)
    button.setAttribute('aria-pressed', String(selected))
  })

  modeLabel.textContent = detail.label
  modeCopy.textContent = detail.copy
  document.querySelectorAll('[data-mode-index]').forEach((element) => {
    element.textContent = detail.index
  })
  document.querySelectorAll('.hero-readout [data-mode-name]').forEach((element) => {
    element.textContent = detail.name
  })
  document.querySelectorAll('.stage-mode [data-mode-name]').forEach((element) => {
    element.textContent = detail.name.toUpperCase()
  })

  const stageDescription = `ORBIT/01 in ${detail.name} mode, shown with a ${detail.cue}. The product has two nested illuminated rings, a central hinge and a weighted base.`
  enhancedStage.setAttribute('aria-label', stageDescription)
  fallbackStage.setAttribute('aria-label', stageDescription)

  if (updateHistory) {
    const url = new URL(window.location.href)
    if (url.searchParams.get('mode') === next) return
    url.searchParams.set('mode', next)
    window.history.pushState({ mode: next }, '', url)
  }
}

modeButtons.forEach((button) => {
  button.addEventListener('click', () => renderMode(button.dataset.mode, true))
})

window.addEventListener('popstate', () => renderMode(modeFromUrl()))
renderMode(modeFromUrl())

function useFallbackStage() {
  enhancedStage.hidden = true
  fallbackStage.hidden = false
  shell.dataset.renderer = 'fallback'
}

function initializeStage() {
  const params = new URL(window.location.href).searchParams
  const renderFixture = params.get('render')
  const forcedFailure =
    renderFixture === 'fallback' ||
    renderFixture === 'fail' ||
    params.get('renderer') === 'fail' ||
    params.get('renderer') === 'failure' ||
    params.get('enhanced') === 'fail' ||
    window.__ORBIT_FORCE_RENDER_FAILURE__ === true

  if (forcedFailure) {
    useFallbackStage()
    return
  }

  try {
    if (typeof window.SVGSVGElement === 'undefined' || !CSS.supports('transform-box', 'fill-box')) {
      throw new Error('Required SVG enhancement is unavailable')
    }
    enhancedStage.hidden = false
    fallbackStage.hidden = true
    shell.dataset.renderer = 'enhanced'
  } catch {
    useFallbackStage()
  }
}

initializeStage()

const chapters = [...document.querySelectorAll('.chapter')]
const tiltReadout = document.querySelector('[data-tilt-readout]')

function setChapter(chapterName) {
  shell.dataset.chapter = chapterName
  chapters.forEach((chapter) => {
    const current = chapter.dataset.chapter === chapterName
    chapter.classList.toggle('is-current', current)
    if (current) chapter.setAttribute('aria-current', 'step')
    else chapter.removeAttribute('aria-current')
  })
  tiltReadout.textContent = chapterStates[chapterName]
}

if ('IntersectionObserver' in window) {
  const visibleChapters = new Map()
  const chapterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleChapters.set(entry.target, entry.intersectionRatio)
      else visibleChapters.delete(entry.target)
    })

    const current = [...visibleChapters.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
    if (current) setChapter(current.dataset.chapter)
  }, {
    rootMargin: '-18% 0px -18% 0px',
    threshold: [0.15, 0.35, 0.55, 0.75],
  })
  chapters.forEach((chapter) => chapterObserver.observe(chapter))
}

const header = document.querySelector('.site-header')
const menuToggle = document.querySelector('.menu-toggle')
const headerLinks = document.querySelector('.header-links')

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false')
  header.classList.remove('menu-open')
}

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true'
  menuToggle.setAttribute('aria-expanded', String(!open))
  header.classList.toggle('menu-open', !open)
})

headerLinks.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) closeMenu()
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu()
})

const dialog = document.querySelector('.register-dialog')
const form = dialog.querySelector('[data-testid="register-form"]')
const formView = dialog.querySelector('.form-view')
const successView = dialog.querySelector('[data-testid="register-success"]')

function openRegistration() {
  formView.hidden = false
  successView.hidden = true
  form.reset()
  if (typeof dialog.showModal === 'function') dialog.showModal()
  else dialog.setAttribute('open', '')
  requestAnimationFrame(() => form.elements.email.focus())
}

function closeRegistration() {
  if (typeof dialog.close === 'function') dialog.close()
  else dialog.removeAttribute('open')
}

document.querySelectorAll('.register-trigger').forEach((trigger) => {
  trigger.addEventListener('click', openRegistration)
})

dialog.querySelector('.dialog-close').addEventListener('click', closeRegistration)
dialog.querySelector('.success-close').addEventListener('click', closeRegistration)

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeRegistration()
})

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!form.checkValidity()) {
    form.reportValidity()
    return
  }
  formView.hidden = true
  successView.hidden = false
  successView.focus()
})

document.addEventListener('visibilitychange', () => {
  shell.dataset.paused = String(document.hidden)
})

document.documentElement.dataset.siteosStarter = 'orbit-launch-v1'
