// ORBIT/01 — immersive launch behaviour (SiteOS benchmark, fictional product).
// Progressive enhancement: all copy, specs and the registration form work
// without this file; here we add mode state, the enhanced canvas stage,
// the scroll story and deterministic local registration.

const doc = document
const query = new URLSearchParams(location.search)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const coarsePointer = matchMedia('(pointer: coarse)')

/* ---------------------------------------------------------------- modes */

const MODES = ['focus', 'drift', 'signal']

const MODE_META = {
  focus: {
    readout: '01 · Focus — inner ring angled 55° toward the desk, outer field lowered.',
    accent: [223, 234, 246],
    outer: [143, 164, 189],
    innerTilt: 1.05,
    innerRot: -0.28,
    glow: 0.55,
    poolSpread: 0.7,
    poolAlpha: 0.5,
    outerAlpha: 0.5
  },
  drift: {
    readout: '02 · Drift — both rings settled at 12°, wide warm ambient field.',
    accent: [242, 166, 94],
    outer: [185, 138, 99],
    innerTilt: 0.32,
    innerRot: -0.07,
    glow: 0.85,
    poolSpread: 1.45,
    poolAlpha: 0.38,
    outerAlpha: 0.85
  },
  signal: {
    readout: '03 · Signal — inner ring raised to 34°, directional colour band active.',
    accent: [255, 93, 115],
    outer: [125, 143, 196],
    innerTilt: 0.68,
    innerRot: -0.45,
    glow: 1.0,
    poolSpread: 0.95,
    poolAlpha: 0.45,
    outerAlpha: 0.65
  }
}

const modeButtons = [...doc.querySelectorAll('[data-mode-button]')]
const stageModeReadout = doc.querySelector('[data-stage-mode]')
let currentMode = 'focus'

function normaliseMode(value) {
  return MODES.includes(value) ? value : 'focus'
}

function applyMode(mode) {
  currentMode = normaliseMode(mode)
  doc.body.dataset.mode = currentMode
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.modeButton === currentMode))
  }
  if (stageModeReadout) stageModeReadout.textContent = MODE_META[currentMode].readout
  stage.setMode(currentMode)
}

function urlForMode(mode) {
  const params = new URLSearchParams(location.search)
  params.set('mode', mode)
  return `${location.pathname}?${params.toString()}${location.hash}`
}

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    const mode = normaliseMode(button.dataset.modeButton)
    if (mode === currentMode) return
    history.pushState({ mode }, '', urlForMode(mode))
    applyMode(mode)
  })
}

addEventListener('popstate', () => {
  const params = new URLSearchParams(location.search)
  applyMode(params.get('mode'))
})

/* ---------------------------------------------------------------- header */

const menuToggle = doc.getElementById('menu-toggle')
const siteNav = doc.getElementById('site-nav')

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open))
  siteNav.classList.toggle('is-open', open)
  const label = menuToggle.querySelector('[data-menu-label]')
  if (label) label.textContent = open ? 'Close' : 'Menu'
}

menuToggle?.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true')
})
siteNav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false)
})
doc.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menuToggle.focus()
  }
})

/* ---------------------------------------------------------------- stage */

// Chapter camera language: how the object is framed as the story scrolls.
const CHAPTERS = {
  intro:   { camTilt: 0.46, camRot: -0.06, zoom: 1.0,  offsetY: 0 },
  form:    { camTilt: 0.34, camRot: 0.22,  zoom: 1.16, offsetY: 0.03 },
  light:   { camTilt: 0.6,  camRot: -0.14, zoom: 0.9,  offsetY: -0.01 },
  control: { camTilt: 0.92, camRot: 0.1,   zoom: 1.04, offsetY: -0.06 }
}

function createStage() {
  const root = doc.querySelector('[data-stage]')
  const canvas = doc.querySelector('[data-stage-canvas]')
  const fallback = doc.querySelector('[data-stage-fallback]')
  const renderTag = doc.querySelector('[data-stage-render]')

  const forceFallback = query.get('render') === 'fallback'
  const forceFailure = query.get('render') === 'fail' // failure fixture hook

  const state = {
    enhanced: false,
    ctx: null,
    raf: 0,
    time: 0,
    last: 0,
    width: 0,
    height: 0,
    dpr: 1,
    chapter: 'intro',
    cur: null,
    target: null
  }

  function targetFor(mode, chapter) {
    const m = MODE_META[mode]
    const c = CHAPTERS[chapter] || CHAPTERS.intro
    return {
      accent: m.accent.slice(),
      outer: m.outer.slice(),
      innerTilt: m.innerTilt,
      innerRot: m.innerRot,
      glow: m.glow,
      poolSpread: m.poolSpread,
      poolAlpha: m.poolAlpha,
      outerAlpha: m.outerAlpha,
      camTilt: c.camTilt,
      camRot: c.camRot,
      zoom: c.zoom,
      offsetY: c.offsetY
    }
  }

  function showFallback(reason) {
    state.enhanced = false
    if (state.raf) cancelAnimationFrame(state.raf)
    state.raf = 0
    canvas.hidden = true
    fallback.hidden = false
    if (renderTag) renderTag.textContent = 'static poster'
    if (reason) root?.setAttribute('data-stage-degraded', reason)
  }

  function lerp(a, b, k) {
    return a + (b - a) * k
  }

  function step(k) {
    const c = state.cur
    const t = state.target
    for (const key of ['innerTilt', 'innerRot', 'glow', 'poolSpread', 'poolAlpha', 'outerAlpha', 'camTilt', 'camRot', 'zoom', 'offsetY']) {
      c[key] = lerp(c[key], t[key], k)
    }
    for (let i = 0; i < 3; i++) {
      c.accent[i] = lerp(c.accent[i], t.accent[i], k)
      c.outer[i] = lerp(c.outer[i], t.outer[i], k)
    }
  }

  function rgba(rgb, a) {
    return `rgba(${rgb[0] | 0}, ${rgb[1] | 0}, ${rgb[2] | 0}, ${a})`
  }

  function draw() {
    const { ctx, width: w, height: h } = state
    const s = state.cur
    ctx.clearRect(0, 0, w, h)

    const wobble = reducedMotion.matches ? 0 : Math.sin(state.time * 0.55) * 0.045
    const cx = w / 2
    const cy = h * (0.42 + s.offsetY)
    const R = Math.min(w, h * 0.78) * 0.36 * s.zoom
    const baseY = h * 0.86

    // ambient pool cast onto the desk plane
    const poolR = R * 1.7 * s.poolSpread
    const pool = ctx.createRadialGradient(cx, baseY, 0, cx, baseY, poolR)
    pool.addColorStop(0, rgba(s.accent, 0.55 * s.poolAlpha))
    pool.addColorStop(1, rgba(s.accent, 0))
    ctx.fillStyle = pool
    ctx.save()
    ctx.translate(cx, baseY)
    ctx.scale(1, 0.28)
    ctx.beginPath()
    ctx.arc(0, 0, poolR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // stem + weighted base
    const stemGrad = ctx.createLinearGradient(cx, cy, cx, baseY)
    stemGrad.addColorStop(0, '#222b39')
    stemGrad.addColorStop(1, '#151b26')
    ctx.fillStyle = stemGrad
    const stemW = Math.max(4, R * 0.075)
    ctx.beginPath()
    ctx.roundRect(cx - stemW / 2, cy, stemW, baseY - cy, stemW / 2)
    ctx.fill()

    ctx.save()
    ctx.translate(cx, baseY)
    ctx.scale(1, 0.19)
    const baseGrad = ctx.createLinearGradient(0, -R, 0, R)
    baseGrad.addColorStop(0, '#2a3442')
    baseGrad.addColorStop(1, '#10151d')
    ctx.fillStyle = baseGrad
    ctx.beginPath()
    ctx.arc(0, 0, R * 0.56, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#2c3646'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()

    // ring projection helpers
    const outerRy = R * (0.35 + 0.75 * Math.abs(Math.cos(s.camTilt)))
    const innerTilt = s.innerTilt + s.camTilt * 0.4 + wobble
    const innerR = R * 0.62
    const innerRy = Math.max(innerR * 0.16, innerR * Math.abs(Math.cos(innerTilt)))
    const ringW = Math.max(5, R * 0.085)

    function strokeRing(rx, ry, rot, colour, alpha, width, blur) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.lineWidth = width
      ctx.strokeStyle = rgba(colour, alpha)
      if (blur) {
        ctx.shadowColor = rgba(colour, 0.9)
        ctx.shadowBlur = blur
      }
      ctx.stroke()
      ctx.restore()
    }

    function strokeRingHalf(rx, ry, rot, colour, alpha, width, fromBack) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.beginPath()
      if (fromBack) ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2)
      else ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI)
      ctx.lineWidth = width
      ctx.strokeStyle = rgba(colour, alpha)
      ctx.stroke()
      ctx.restore()
    }

    // outer ring — back half behind the inner ring, front half over it
    strokeRingHalf(R, outerRy, s.camRot, s.outer, 0.4 * s.outerAlpha + 0.15, ringW, true)

    // inner ring with glow (the light-emitting element)
    strokeRing(innerR, innerRy, s.innerRot + s.camRot * 0.4, s.accent, 0.95, ringW * 0.95, 26 * s.glow)
    // diffused light edge highlight
    strokeRing(innerR, innerRy, s.innerRot + s.camRot * 0.4, [255, 255, 255], 0.25 * s.glow, ringW * 0.3, 0)

    strokeRingHalf(R, outerRy, s.camRot, s.outer, 0.75 * s.outerAlpha + 0.2, ringW, false)
    // outer ring soft emission
    strokeRing(R, outerRy, s.camRot, s.outer, 0.16 * s.outerAlpha, ringW * 2.4, 18 * s.glow)

    // central hinge — the visible moving joint
    ctx.save()
    ctx.translate(cx, cy)
    ctx.beginPath()
    ctx.arc(0, 0, Math.max(5, R * 0.055), 0, Math.PI * 2)
    ctx.fillStyle = '#1a2230'
    ctx.fill()
    ctx.lineWidth = 2.5
    ctx.strokeStyle = rgba(s.accent, 0.9)
    ctx.stroke()
    ctx.restore()
  }

  function frame(now) {
    state.raf = 0
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016)
    state.last = now
    state.time += dt
    step(1 - Math.pow(0.0016, dt)) // framerate-independent ease
    try {
      draw()
    } catch (error) {
      showFallback('draw-error')
      return
    }
    if (!reducedMotion.matches && !doc.hidden) {
      state.raf = requestAnimationFrame(frame)
    }
  }

  function renderOnce() {
    if (!state.enhanced) return
    Object.assign(state.cur, structuredClone(state.target))
    try {
      draw()
    } catch (error) {
      showFallback('draw-error')
    }
  }

  function kick() {
    if (!state.enhanced || state.raf || doc.hidden) return
    if (reducedMotion.matches) {
      renderOnce()
    } else {
      state.last = performance.now()
      state.raf = requestAnimationFrame(frame)
    }
  }

  function resize() {
    if (!state.enhanced) return
    const rect = canvas.getBoundingClientRect()
    state.dpr = Math.min(devicePixelRatio || 1, 2)
    state.width = Math.max(1, Math.round(rect.width))
    state.height = Math.max(1, Math.round(rect.height))
    canvas.width = Math.round(state.width * state.dpr)
    canvas.height = Math.round(state.height * state.dpr)
    state.ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0)
    if (reducedMotion.matches) renderOnce()
  }

  function init() {
    if (forceFallback) {
      showFallback('forced')
      return
    }
    try {
      if (forceFailure) throw new Error('forced enhanced-renderer failure fixture')
      const ctx = canvas.getContext('2d')
      if (!ctx || typeof ctx.ellipse !== 'function') throw new Error('2d context unavailable')
      state.ctx = ctx
      state.enhanced = true
      state.target = targetFor(currentMode, state.chapter)
      state.cur = structuredClone(state.target)
      canvas.hidden = false
      fallback.hidden = true
      if (renderTag) renderTag.textContent = 'live render'
      resize()
      new ResizeObserver(resize).observe(canvas)
      kick()
    } catch (error) {
      showFallback('init-error')
    }
  }

  doc.addEventListener('visibilitychange', () => {
    if (doc.hidden) {
      if (state.raf) cancelAnimationFrame(state.raf)
      state.raf = 0
    } else {
      kick()
    }
  })

  reducedMotion.addEventListener?.('change', () => {
    if (state.raf) cancelAnimationFrame(state.raf)
    state.raf = 0
    kick()
  })

  return {
    init,
    setMode(mode) {
      if (!state.enhanced) return
      state.target = targetFor(mode, state.chapter)
      kick()
    },
    setChapter(chapter) {
      state.chapter = chapter
      if (!state.enhanced) return
      state.target = targetFor(currentMode, chapter)
      kick()
    }
  }
}

const stage = createStage()

/* ------------------------------------------------------- scroll story */

const chapterSections = [...doc.querySelectorAll('[data-chapter]')]
const chapterObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) stage.setChapter(entry.target.dataset.chapter)
        }
      },
      { rootMargin: '-42% 0px -42% 0px' }
    )
  : null

for (const section of chapterSections) chapterObserver?.observe(section)

const modesPanel = doc.getElementById('modes')
if (modesPanel && chapterObserver) {
  const introObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) stage.setChapter('intro')
      }
    },
    { rootMargin: '-42% 0px -42% 0px' }
  )
  introObserver.observe(modesPanel)
}

// Editorial reveals — skipped entirely under reduced motion.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const revealables = doc.querySelectorAll('.chapter-heading, .chapter-body, .section-heading, .material-card')
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          revealObserver.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' }
  )
  for (const el of revealables) {
    el.classList.add('reveal')
    revealObserver.observe(el)
  }
}

/* -------------------------------------------------------- missing media */

const lifestyleImg = doc.querySelector('[data-lifestyle-img]')
const lifestyleFallback = doc.querySelector('[data-lifestyle-fallback]')

function degradeLifestyle() {
  if (!lifestyleImg || !lifestyleFallback) return
  lifestyleImg.hidden = true
  lifestyleImg.setAttribute('aria-hidden', 'true')
  lifestyleFallback.hidden = false
}

if (lifestyleImg) {
  lifestyleImg.addEventListener('error', degradeLifestyle)
  if (lifestyleImg.complete && lifestyleImg.naturalWidth === 0) degradeLifestyle()
}

/* ---------------------------------------------------------- registration */

const registerForm = doc.querySelector('[data-register-form]')
const registerSuccess = doc.querySelector('[data-register-success]')

function setFieldError(name, show) {
  const error = registerForm.querySelector(`[data-error-for="${name}"]`)
  if (error) error.hidden = !show
  return !show
}

registerForm?.addEventListener('submit', (event) => {
  event.preventDefault()
  const email = registerForm.elements.email
  const finish = registerForm.querySelector('input[name="finish"]:checked')
  const consent = registerForm.elements.consent

  const emailValid = setFieldError('email', !(email.value.trim() && email.checkValidity()))
  email.closest('.field')?.classList.toggle('has-error', !emailValid)
  email.setAttribute('aria-invalid', String(!emailValid))
  const finishValid = setFieldError('finish', !finish)
  const consentValid = setFieldError('consent', !consent.checked)

  if (!emailValid) {
    email.focus()
  } else if (!finishValid) {
    registerForm.querySelector('input[name="finish"]')?.focus()
  } else if (!consentValid) {
    consent.focus()
  }

  if (emailValid && finishValid && consentValid) {
    registerSuccess.hidden = false
  } else {
    registerSuccess.hidden = true
  }
})

registerForm?.addEventListener('input', () => {
  if (!registerSuccess.hidden) registerSuccess.hidden = true
})

/* ------------------------------------------------------------- boot */

// Restore mode from a direct URL, then defer the enhanced renderer so the
// static poster and copy are the first meaningful render.
applyMode(query.get('mode'))
history.replaceState({ mode: currentMode }, '', location.href)

const deferStage = () => {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => stage.init(), { timeout: 800 })
  } else {
    setTimeout(() => stage.init(), 120)
  }
}

if (doc.readyState === 'complete') deferStage()
else addEventListener('load', deferStage, { once: true })

// Avoid smooth-scroll motion for reduced-motion users following anchors.
if (reducedMotion.matches) {
  doc.documentElement.style.scrollBehavior = 'auto'
}

// Coarse pointer flag lets CSS avoid hover-dependent affordances if needed.
doc.body.dataset.pointer = coarsePointer.matches ? 'coarse' : 'fine'
