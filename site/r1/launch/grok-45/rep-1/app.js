/**
 * ORBIT/01 launch interactions
 * Modes, URL state, progressive stage, registration, a11y prefs
 */

const MODES = {
  focus: {
    id: 'focus',
    label: '01 · Focus',
    colour: 'Clear neutral light',
    copy: 'The inner ring angles toward the work surface while the outer field lowers, keeping contrast where the task needs it.',
    cue: 'Mode: Focus',
  },
  drift: {
    id: 'drift',
    label: '02 · Drift',
    colour: 'Warm low-intensity light',
    copy: 'Both rings settle into a wider, quieter field designed for reading, sketching and the last hour of the working day.',
    cue: 'Mode: Drift',
  },
  signal: {
    id: 'signal',
    label: '03 · Signal',
    colour: 'Saturated directional colour',
    copy: 'A restrained colour layer marks a timer, transition or notification without adding another screen to the desk.',
    cue: 'Mode: Signal',
  },
}

const VALID_MODES = new Set(Object.keys(MODES))

const shell = document.querySelector('[data-testid="launch-shell"]')
const stage = document.querySelector('[data-testid="product-stage"]')
const stageFallback = document.querySelector('[data-testid="product-stage-fallback"]')
const stageEnhanced = document.querySelector('[data-testid="product-stage-enhanced"]')
const modeButtons = [...document.querySelectorAll('[data-mode][data-testid^="mode-"]')]
const modeDetailLabel = document.querySelector('[data-testid="mode-detail-label"]')
const modeDetailColour = document.querySelector('[data-testid="mode-detail-colour"]')
const modeDetailCopy = document.querySelector('[data-testid="mode-detail-copy"]')
const modeCueLabel = document.querySelector('.mode-cue-label')
const modeCueText = document.querySelector('.mode-cue-text')
const navToggle = document.querySelector('[data-testid="nav-toggle"]')
const siteNav = document.querySelector('[data-testid="site-nav"]')
const registerForm = document.querySelector('[data-testid="register-form"]')
const registerSuccess = document.querySelector('[data-testid="register-success"]')
const chapters = [...document.querySelectorAll('[data-chapter]')]
const storyPoster = document.querySelector('.story-stage-poster')

let currentMode = 'focus'
let enhancedReady = false
let reducedMotion = false
let pageHidden = false

function readParams() {
  return new URLSearchParams(window.location.search)
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function isCoarsePointer() {
  return window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches
}

function parseMode(value) {
  if (!value) return null
  const mode = String(value).toLowerCase()
  return VALID_MODES.has(mode) ? mode : null
}

function getModeFromUrl() {
  return parseMode(readParams().get('mode')) || 'focus'
}

function shouldForceFallback() {
  const params = readParams()
  if (params.get('render') === 'fallback') return true
  if (params.get('renderer') === 'fail') return true
  return false
}

async function loadFailureFixture() {
  try {
    const res = await fetch('./fixtures/renderer-failure.json', { cache: 'no-store' })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

function updateModeUi(mode, { announce = true } = {}) {
  const data = MODES[mode] || MODES.focus
  currentMode = data.id

  if (shell) shell.dataset.mode = data.id

  modeButtons.forEach((btn) => {
    const active = btn.dataset.mode === data.id
    btn.classList.toggle('is-active', active)
    btn.setAttribute('aria-pressed', active ? 'true' : 'false')
  })

  if (modeDetailLabel) modeDetailLabel.textContent = data.label
  if (modeDetailColour) modeDetailColour.textContent = data.colour
  if (modeDetailCopy) modeDetailCopy.textContent = data.copy
  if (modeCueLabel) modeCueLabel.textContent = data.cue
  if (modeCueText) modeCueText.textContent = data.colour

  if (announce && stage) {
    stage.setAttribute('data-active-mode', data.id)
  }
}

function writeModeToUrl(mode, { push = true } = {}) {
  const url = new URL(window.location.href)
  url.searchParams.set('mode', mode)
  const next = `${url.pathname}${url.search}${url.hash}`
  if (push) {
    window.history.pushState({ mode }, '', next)
  } else {
    window.history.replaceState({ mode }, '', next)
  }
}

function setMode(mode, { push = true, skipUrl = false } = {}) {
  const next = parseMode(mode) || 'focus'
  updateModeUi(next)
  if (!skipUrl) writeModeToUrl(next, { push })
}

function showFallback(reason = 'fallback') {
  if (!stage) return
  stage.dataset.stageState = 'fallback'
  stage.dataset.fallbackReason = reason
  if (stageFallback) {
    stageFallback.hidden = false
    stageFallback.removeAttribute('hidden')
  }
  if (stageEnhanced) stageEnhanced.setAttribute('aria-hidden', 'true')
  if (storyPoster) {
    storyPoster.hidden = false
    const storyScene = document.querySelector('.orbit-scene--story')
    if (storyScene) storyScene.hidden = true
  }
  enhancedReady = false
}

function showEnhanced() {
  if (!stage || shouldForceFallback()) {
    showFallback(shouldForceFallback() ? 'query' : 'unavailable')
    return
  }
  stage.dataset.stageState = 'enhanced'
  if (stageFallback) stageFallback.hidden = true
  if (stageEnhanced) stageEnhanced.setAttribute('aria-hidden', 'false')
  if (storyPoster) {
    storyPoster.hidden = true
    const storyScene = document.querySelector('.orbit-scene--story')
    if (storyScene) storyScene.hidden = false
  }
  enhancedReady = true
  document.querySelectorAll('.orbit-scene').forEach((el) => {
    el.classList.add('orbit-scene--idle')
  })
}

async function initEnhancedStage() {
  if (!stage) return

  // Static poster is already in DOM for LCP / progressive paint
  stage.dataset.stageState = 'loading'
  if (stageFallback) stageFallback.hidden = false

  if (shouldForceFallback()) {
    showFallback('query')
    return
  }

  // Optional forced failure via fixture + query, kept local
  const params = readParams()
  if (params.get('forceFail') === '1' || params.get('failRenderer') === '1') {
    await loadFailureFixture()
    showFallback('forced-fixture')
    return
  }

  // Defer enhanced stage so content/CTA paint first
  await new Promise((resolve) => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => resolve(), { timeout: 400 })
    } else {
      setTimeout(resolve, 0)
    }
  })

  try {
    // Simulate enhanced renderer bootstrap; CSS 3D stage is the enhanced path
    if (typeof CSS === 'undefined' || !CSS.supports?.('transform-style', 'preserve-3d')) {
      throw new Error('3d-unsupported')
    }
    // Guard: ensure orbit nodes exist
    const rings = stage.querySelectorAll('.orbit-outer-ring, .orbit-inner-ring, .orbit-base')
    if (rings.length < 3) throw new Error('stage-incomplete')
    showEnhanced()
  } catch {
    showFallback('auto')
  }
}

function setupModeControls() {
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.mode, { push: true })
    })
  })

  window.addEventListener('popstate', (event) => {
    const mode = parseMode(event.state?.mode) || getModeFromUrl()
    updateModeUi(mode)
  })

  // Initial mode from URL (direct load)
  const initial = getModeFromUrl()
  updateModeUi(initial)
  writeModeToUrl(initial, { push: false })
}

function setupNav() {
  if (!navToggle || !siteNav) return

  const close = () => {
    siteNav.classList.remove('is-open')
    navToggle.setAttribute('aria-expanded', 'false')
  }

  const open = () => {
    siteNav.classList.add('is-open')
    navToggle.setAttribute('aria-expanded', 'true')
  }

  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true'
    if (expanded) close()
    else open()
  })

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => close())
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
}

function isValidEmail(value) {
  // Deterministic practical check
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
}

function setupRegistration() {
  if (!registerForm || !registerSuccess) return

  const emailInput = registerForm.querySelector('[data-testid="register-email"]')
  const consentInput = registerForm.querySelector('[data-testid="register-consent"]')
  const emailError = registerForm.querySelector('[data-testid="register-email-error"]')
  const finishError = registerForm.querySelector('[data-testid="register-finish-error"]')
  const consentError = registerForm.querySelector('[data-testid="register-consent-error"]')

  const hide = (el) => {
    if (el) el.hidden = true
  }
  const show = (el) => {
    if (el) el.hidden = false
  }

  registerForm.addEventListener('submit', (event) => {
    event.preventDefault()
    registerForm.classList.add('is-invalid')

    let valid = true
    hide(emailError)
    hide(finishError)
    hide(consentError)

    const email = emailInput?.value ?? ''
    if (!isValidEmail(email)) {
      valid = false
      show(emailError)
      emailInput?.setAttribute('aria-invalid', 'true')
    } else {
      emailInput?.setAttribute('aria-invalid', 'false')
    }

    const finish = registerForm.querySelector('input[name="finish"]:checked')
    if (!finish) {
      valid = false
      show(finishError)
    }

    if (!consentInput?.checked) {
      valid = false
      show(consentError)
    }

    if (!valid) {
      const firstError = registerForm.querySelector('.field-error:not([hidden])')
      firstError?.previousElementSibling?.querySelector?.('input')?.focus?.()
      if (emailError && !emailError.hidden) emailInput?.focus()
      else if (finishError && !finishError.hidden) {
        registerForm.querySelector('input[name="finish"]')?.focus()
      } else if (consentError && !consentError.hidden) {
        consentInput?.focus()
      }
      return
    }

    // Local only — no network
    registerForm.hidden = true
    registerSuccess.hidden = false
    registerSuccess.focus?.()
  })
}

function setupChapterObserver() {
  if (!chapters.length) return

  const applyPose = (chapterId) => {
    document.querySelectorAll('[data-chapter-pose]').forEach((el) => {
      // Keep hero scene independent; story scenes follow chapter
      if (el.classList.contains('orbit-scene--story') || el.closest('.mini-stage')) {
        el.setAttribute('data-chapter-pose', chapterId)
      }
    })
    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', ch.dataset.chapter === chapterId)
    })
  }

  if (reducedMotion || !('IntersectionObserver' in window)) {
    // Still set first chapter pose; no smooth scrubbing
    applyPose(chapters[0]?.dataset.chapter || 'form')
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]) {
        applyPose(visible[0].target.dataset.chapter)
      }
    },
    {
      root: null,
      threshold: [0.35, 0.55, 0.75],
      rootMargin: '-20% 0px -30% 0px',
    },
  )

  chapters.forEach((ch) => observer.observe(ch))
}

function applyMotionPreferences() {
  reducedMotion = prefersReducedMotion()
  if (shell) {
    shell.dataset.reducedMotion = reducedMotion ? 'true' : 'false'
    shell.dataset.coarsePointer = isCoarsePointer() ? 'true' : 'false'
  }
  document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false'
}

function setupVisibilityPause() {
  const sync = () => {
    pageHidden = document.hidden
    if (shell) shell.dataset.pageHidden = pageHidden ? 'true' : 'false'
  }
  document.addEventListener('visibilitychange', sync)
  sync()
}

function setupMotionMediaListener() {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  const onChange = () => {
    applyMotionPreferences()
  }
  if (mq.addEventListener) mq.addEventListener('change', onChange)
  else mq.addListener(onChange)
}

function setupRegisterOpenHooks() {
  document.querySelectorAll('[data-testid="register-open"]').forEach((el) => {
    el.addEventListener('click', () => {
      // Ensure form target is focusable region
      const panel = document.querySelector('#register')
      if (panel && registerForm && !registerForm.hidden) {
        window.setTimeout(() => {
          registerForm.querySelector('input, button')?.focus?.()
        }, 0)
      }
    })
  })
}

function setupMissingMedia() {
  const img = document.querySelector('.lifestyle-source')
  const fallback = document.querySelector('[data-testid="missing-media-fallback"] .lifestyle-fallback')
  if (!img || !fallback) return

  const showFallback = () => {
    img.hidden = true
    fallback.hidden = false
  }

  // Missing asset is intentional — always prefer the art-directed fallback
  img.addEventListener('error', showFallback)
  img.addEventListener('load', () => {
    // If a real asset were supplied later, show it
    img.hidden = false
    fallback.hidden = true
  })

  // Force the fallback path when the lifestyle fixture is absent
  if (img.dataset.missingSrc === 'true') {
    showFallback()
  }
}

function init() {
  document.documentElement.dataset.siteosStarter = 'orbit-01-launch'
  applyMotionPreferences()
  setupMotionMediaListener()
  setupVisibilityPause()
  setupModeControls()
  setupNav()
  setupRegistration()
  setupChapterObserver()
  setupRegisterOpenHooks()
  setupMissingMedia()

  // Enhanced stage deferred — poster paints immediately
  void initEnhancedStage()
}

init()
