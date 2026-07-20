/**
 * ORBIT/01 launch behaviours — local-only, progressive enhancement.
 */

const MODES = {
  focus: {
    label: '01 · Focus',
    colour: 'Clear neutral light',
    status: 'Focus — Clear neutral light',
    icon: '◈',
    light: { r: 232, g: 230, b: 223 },
  },
  drift: {
    label: '02 · Drift',
    colour: 'Warm low-intensity light',
    status: 'Drift — Warm low-intensity light',
    icon: '◇',
    light: { r: 224, g: 180, b: 138 },
  },
  signal: {
    label: '03 · Signal',
    colour: 'Saturated directional colour',
    status: 'Signal — Saturated directional colour',
    icon: '◉',
    light: { r: 94, g: 196, b: 255 },
  },
}

const VALID_MODES = new Set(['focus', 'drift', 'signal'])

const shell = document.querySelector('[data-testid="launch-shell"]')
const stage = document.querySelector('[data-stage]')
const canvas = document.querySelector('[data-stage-canvas]')
const modeButtons = [...document.querySelectorAll('button.mode-btn[data-mode]')]
const cueIcon = document.querySelector('[data-cue-icon]')
const cueLabel = document.querySelector('[data-cue-label]')
const cueColour = document.querySelector('[data-cue-colour]')
const modeStatusText = document.querySelector('[data-mode-status-text]')
const story = document.querySelector('.story')
const chapters = [...document.querySelectorAll('[data-chapter]')]
const navToggle = document.querySelector('[data-nav-toggle]')
const mobileMenu = document.querySelector('[data-mobile-menu]')
const registerOpens = document.querySelectorAll('[data-register-open]')
const registerPanel = document.querySelector('[data-register-panel]')
const registerForm = document.querySelector('[data-register-form]')
const registerSuccess = document.querySelector('[data-register-success]')
const registerClose = document.querySelector('[data-register-close]')

let currentMode = 'focus'
let reduceMotion = false
let coarsePointer = false
let enhancedActive = false
let rafId = 0
let canvasCtx = null
let pageHidden = false
let storyObserver = null

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function prefersCoarsePointer() {
  return window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches
}

function getQuery() {
  return new URLSearchParams(window.location.search)
}

function shouldForceFallback() {
  const q = getQuery()
  if (q.get('render') === 'fallback') return true
  if (q.get('failRenderer') === '1') return true
  // Fixture: local marker used by evaluator / forced failure
  if (document.documentElement.dataset.forceRendererFailure === 'true') return true
  return false
}

function setMode(mode, { pushUrl = false, replaceUrl = false } = {}) {
  if (!VALID_MODES.has(mode)) mode = 'focus'
  currentMode = mode
  shell.dataset.mode = mode

  const meta = MODES[mode]
  modeButtons.forEach((btn) => {
    const active = btn.dataset.mode === mode
    btn.classList.toggle('is-active', active)
    btn.setAttribute('aria-pressed', active ? 'true' : 'false')
  })

  if (cueIcon) cueIcon.textContent = meta.icon
  if (cueLabel) cueLabel.textContent = meta.label
  if (cueColour) cueColour.textContent = meta.colour
  if (modeStatusText) modeStatusText.textContent = meta.status

  // Refresh canvas frame when mode changes (especially under reduced motion)
  if (enhancedActive && (reduceMotion || pageHidden)) {
    drawStage(performance.now())
  }

  const url = new URL(window.location.href)
  url.searchParams.set('mode', mode)
  // Preserve render=fallback and other params
  if (pushUrl) {
    history.pushState({ mode }, '', url)
  } else if (replaceUrl) {
    history.replaceState({ mode }, '', url)
  }
}

function modeFromUrl() {
  const q = getQuery()
  const m = (q.get('mode') || '').toLowerCase()
  return VALID_MODES.has(m) ? m : 'focus'
}

function initMode() {
  const initial = modeFromUrl()
  setMode(initial, { replaceUrl: true })
}

function onModeClick(event) {
  const btn = event.currentTarget
  const mode = btn.dataset.mode
  if (!VALID_MODES.has(mode) || mode === currentMode) {
    setMode(mode, { replaceUrl: true })
    return
  }
  setMode(mode, { pushUrl: true })
}

function initModeControls() {
  modeButtons.forEach((btn) => btn.addEventListener('click', onModeClick))
  window.addEventListener('popstate', () => {
    setMode(modeFromUrl(), { replaceUrl: false })
  })
}

/* ---------- Mobile nav ---------- */
function setMenuOpen(open) {
  if (!navToggle || !mobileMenu) return
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  mobileMenu.hidden = !open
}

function initNav() {
  if (!navToggle || !mobileMenu) return
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true'
    setMenuOpen(open)
  })
  mobileMenu.querySelectorAll('[data-nav-link]').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false))
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenuOpen(false)
  })
}

/* ---------- Story chapters / scroll ---------- */
function setActiveChapter(id) {
  if (!story) return
  story.dataset.activeChapter = id
  // Chapter pose also nudges hero stage composition
  if (id === 'form') {
    shell.style.setProperty('--stage-tilt', '-22deg')
    shell.style.setProperty('--stage-yaw', '18deg')
  } else if (id === 'light') {
    shell.style.setProperty('--stage-tilt', '-14deg')
    shell.style.setProperty('--stage-yaw', '6deg')
  } else if (id === 'control') {
    shell.style.setProperty('--stage-tilt', '-10deg')
    shell.style.setProperty('--stage-yaw', '-8deg')
  }
}

function initStoryObserver() {
  if (!chapters.length || !('IntersectionObserver' in window)) {
    setActiveChapter('form')
    return
  }
  storyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]) {
        setActiveChapter(visible[0].target.dataset.chapter)
      }
    },
    { root: null, threshold: [0.35, 0.55, 0.7], rootMargin: '-20% 0px -30% 0px' },
  )
  chapters.forEach((ch) => storyObserver.observe(ch))
  setActiveChapter('form')
}

/* ---------- Registration ---------- */
function openRegister() {
  if (!registerPanel) return
  registerPanel.hidden = false
  if (registerSuccess) registerSuccess.hidden = true
  if (registerForm) {
    registerForm.hidden = false
    const email = registerForm.querySelector('#reg-email')
    email?.focus()
  }
  registerPanel.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
}

function closeRegister() {
  if (!registerPanel) return
  // keep success visible if shown
  if (registerSuccess && !registerSuccess.hidden) return
  registerPanel.hidden = true
}

function isValidEmail(value) {
  // Practical deterministic check — not full RFC
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function showError(sel, show) {
  const el = registerForm?.querySelector(sel)
  if (el) el.hidden = !show
}

function initRegister() {
  registerOpens.forEach((btn) => {
    btn.addEventListener('click', () => {
      openRegister()
      setMenuOpen(false)
    })
  })
  registerClose?.addEventListener('click', () => {
    if (registerSuccess) registerSuccess.hidden = true
    if (registerForm) {
      registerForm.hidden = false
      registerForm.reset()
    }
    if (registerPanel) registerPanel.hidden = true
  })

  registerForm?.addEventListener('submit', (event) => {
    event.preventDefault()
    const fd = new FormData(registerForm)
    const email = String(fd.get('email') || '')
    const finish = String(fd.get('finish') || '')
    const consent = fd.get('consent') === 'on'

    let ok = true
    if (!isValidEmail(email)) {
      showError('[data-error-email]', true)
      ok = false
    } else {
      showError('[data-error-email]', false)
    }
    if (!finish) {
      showError('[data-error-finish]', true)
      ok = false
    } else {
      showError('[data-error-finish]', false)
    }
    if (!consent) {
      showError('[data-error-consent]', true)
      ok = false
    } else {
      showError('[data-error-consent]', false)
    }
    if (!ok) return

    // Deterministic local success — no network
    registerForm.hidden = true
    if (registerSuccess) {
      registerSuccess.hidden = false
      registerSuccess.focus?.()
    }
  })
}

/* ---------- Enhanced canvas stage ---------- */
function drawStage(time) {
  if (!canvasCtx || !canvas || pageHidden || !enhancedActive) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (w < 2 || h < 2) return

  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const ctx = canvasCtx
  const mode = MODES[currentMode]
  const { r, g, b } = mode.light
  const t = reduceMotion ? 0 : time * 0.001

  // Background wash
  const grd = ctx.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.55, w * 0.55)
  grd.addColorStop(0, `rgba(${r},${g},${b},0.22)`)
  grd.addColorStop(0.45, `rgba(${r},${g},${b},0.06)`)
  grd.addColorStop(1, 'rgba(10,11,15,0)')
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, w, h)

  // Soft desk ellipse
  ctx.save()
  ctx.translate(w * 0.5, h * 0.78)
  ctx.scale(1, 0.28)
  const desk = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.42)
  desk.addColorStop(0, `rgba(${r},${g},${b},0.18)`)
  desk.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = desk
  ctx.beginPath()
  ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Nested rings as ellipses (depth cue) — responds to mode tilt
  const tilt = currentMode === 'focus' ? 0.38 : currentMode === 'drift' ? 0.22 : 0.3
  const spin = reduceMotion ? -0.15 : Math.sin(t * 0.35) * 0.08
  drawRing(ctx, w * 0.5, h * 0.46, w * 0.28, w * 0.28 * tilt, 10, r, g, b, 0.85, spin)
  const innerTilt = currentMode === 'focus' ? 0.55 : currentMode === 'drift' ? 0.32 : 0.42
  const innerY = currentMode === 'focus' ? h * 0.44 : h * 0.45
  drawRing(ctx, w * 0.5, innerY, w * 0.17, w * 0.17 * innerTilt, 8, r, g, b, 1, spin - 0.2)

  // Base
  ctx.save()
  ctx.translate(w * 0.5, h * 0.72)
  ctx.scale(1, 0.32)
  ctx.beginPath()
  ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2)
  ctx.fillStyle = '#2a2d35'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()

  if (!reduceMotion && !pageHidden) {
    rafId = requestAnimationFrame(drawStage)
  }
}

function drawRing(ctx, cx, cy, rx, ry, thickness, r, g, b, alpha, rot) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(rot)
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`
  ctx.lineWidth = thickness
  ctx.shadowColor = `rgba(${r},${g},${b},0.55)`
  ctx.shadowBlur = 18
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, 0, rx - thickness * 0.35, ry - thickness * 0.35, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(30,32,40,0.85)'
  ctx.lineWidth = thickness * 0.55
  ctx.shadowBlur = 0
  ctx.stroke()
  ctx.restore()
}

function stopEnhanced() {
  enhancedActive = false
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  if (canvas) {
    canvas.hidden = true
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}

function startEnhanced() {
  if (!canvas || shouldForceFallback()) {
    activateFallback()
    return
  }
  try {
    canvasCtx = canvas.getContext('2d', { alpha: true })
    if (!canvasCtx) throw new Error('no-2d')
    // Optional fixture path: simulate failure when requested after init attempt
    if (getQuery().get('failRenderer') === '1') throw new Error('forced-failure')
    canvas.hidden = false
    enhancedActive = true
    shell.dataset.render = 'enhanced'
    // CSS stage stays as primary readable geometry; canvas adds atmosphere
    document.querySelector('[data-stage-css]')?.removeAttribute('hidden')
    rafId = requestAnimationFrame(drawStage)
  } catch {
    activateFallback()
  }
}

function activateFallback() {
  stopEnhanced()
  shell.dataset.render = 'fallback'
  if (canvas) canvas.hidden = true
  const cssStage = document.querySelector('[data-stage-css]')
  // Keep CSS stage unless explicit render=fallback wants poster only
  if (getQuery().get('render') === 'fallback') {
    if (cssStage) cssStage.style.display = 'none'
  } else {
    // automatic failure: show CSS dimensional stage + poster underlay
    if (cssStage) cssStage.style.display = ''
    shell.dataset.render = 'css'
  }
}

function initStage() {
  if (shouldForceFallback() && getQuery().get('render') === 'fallback') {
    activateFallback()
    return
  }

  // Defer enhanced renderer so poster/content paint first
  const boot = () => {
    if (shouldForceFallback()) {
      activateFallback()
      return
    }
    startEnhanced()
  }

  if ('requestIdleCallback' in window) {
    requestIdleCallback(boot, { timeout: 1200 })
  } else {
    setTimeout(boot, 200)
  }

  // Resize redraw
  window.addEventListener(
    'resize',
    () => {
      if (enhancedActive && reduceMotion) {
        drawStage(0)
      }
    },
    { passive: true },
  )
}

/* ---------- Motion prefs / visibility ---------- */
function applyMotionPrefs() {
  reduceMotion = prefersReducedMotion()
  coarsePointer = prefersCoarsePointer()
  document.documentElement.classList.toggle('reduce-motion', reduceMotion)
  shell.dataset.reducedMotion = reduceMotion ? 'true' : 'false'
  shell.dataset.coarsePointer = coarsePointer ? 'true' : 'false'

  if (reduceMotion && enhancedActive) {
    // single static frame, no loop
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
    drawStage(0)
  } else if (!reduceMotion && enhancedActive && !rafId && !pageHidden) {
    rafId = requestAnimationFrame(drawStage)
  }
}

function initMotion() {
  applyMotionPrefs()
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  const bare = window.matchMedia('(pointer: coarse)')
  const hover = window.matchMedia('(hover: none)')
  const onChange = () => applyMotionPrefs()
  mq.addEventListener?.('change', onChange)
  bare.addEventListener?.('change', onChange)
  hover.addEventListener?.('change', onChange)

  document.addEventListener('visibilitychange', () => {
    pageHidden = document.hidden
    shell.dataset.pageHidden = pageHidden ? 'true' : 'false'
    if (pageHidden) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    } else if (enhancedActive && !reduceMotion) {
      rafId = requestAnimationFrame(drawStage)
    }
  })
}

/* ---------- Missing media intentional fallback already in HTML ---------- */

/* ---------- Boot ---------- */
function boot() {
  document.documentElement.dataset.siteosStarter = 'orbit-01-launch'
  initMode()
  initModeControls()
  initNav()
  initStoryObserver()
  initRegister()
  initMotion()
  initStage()
}

boot()
