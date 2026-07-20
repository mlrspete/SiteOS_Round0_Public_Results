/* =========================================================
   ORBIT/01 — immersive launch behaviour (SiteOS benchmark)
   Vanilla module: mode state + URL history, canvas product
   stage with automatic fallback, scroll story, registration.
   No network requests. All state is local and deterministic.
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))

const body = document.body
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = window.matchMedia('(pointer: fine)')

/* ------------------------------ mode data ------------------------------ */

const MODES = {
  focus: {
    label: '01 · Focus',
    name: 'Focus',
    colour: 'Clear neutral light',
    rgb: [223, 231, 242],
    tilt: -0.5, // inner ring angled toward the work surface
    poolW: 0.45,
    poolA: 0.34,
  },
  drift: {
    label: '02 · Drift',
    name: 'Drift',
    colour: 'Warm low-intensity light',
    rgb: [242, 176, 106],
    tilt: -0.16, // rings settle toward a wide, level field
    poolW: 1.05,
    poolA: 0.2,
  },
  signal: {
    label: '03 · Signal',
    name: 'Signal',
    colour: 'Saturated directional colour',
    rgb: [255, 77, 94],
    tilt: 0.32, // inner ring lifts to present the colour layer
    poolW: 0.6,
    poolA: 0.3,
  },
}

/* camera poses per story beat */
const POSES = {
  intro: { rx: -0.34, ry: -0.55, zoom: 1.0, glow: 0.9 },
  form: { rx: -0.08, ry: -1.18, zoom: 1.1, glow: 0.65 }, // profile: the hinge as silhouette
  light: { rx: -0.3, ry: -0.28, zoom: 1.0, glow: 1.3 }, // frontal: task + ambient fields
  control: { rx: -0.92, ry: -0.45, zoom: 1.05, glow: 0.8 }, // overhead: the rotary control
}
const POSE_TRACK = ['intro', 'form', 'light', 'control']

/* ------------------------------ elements ------------------------------ */

const canvasEl = $('#stage-canvas')
const stageEl = $('#product-stage')
const fallbackEl = $('#stage-fallback')
const statusEl = $('#mode-status')
const readoutMode = $('#stage-readout-mode')
const readoutDesc = $('#stage-readout-desc')
const modeButtons = $$('.mode-btn')
const modesSection = $('#modes')
const chapterEls = [$('#form'), $('#light'), $('#control')]

let renderer = null
let currentMode = 'focus'

/* =========================================================
   Canvas renderer — two nested rings, hinge and weighted base
   drawn with depth-sorted segments and a perspective camera.
   ========================================================= */

function createRenderer(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas context unavailable')

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let W = 0
  let H = 0
  let raf = 0
  let running = false
  let reduced = reducedQuery.matches
  let failures = 0
  let onFatal = null

  const cur = { rx: -0.34, ry: -0.55, zoom: 1, glow: 0.9, tilt: -0.5, r: 223, g: 231, b: 242, poolW: 0.45, poolA: 0.34, ptr: 0 }
  const tgt = { ...cur }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    W = Math.max(1, Math.round(rect.width * dpr))
    H = Math.max(1, Math.round(rect.height * dpr))
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    if (!running) drawSafe(performance.now())
  }

  function snap() {
    Object.assign(cur, tgt)
  }

  function ease() {
    const k = 0.075
    for (const key in tgt) cur[key] += (tgt[key] - cur[key]) * k
  }

  function drawSafe(now) {
    try {
      draw(now)
      failures = 0
    } catch (err) {
      failures += 1
      if (failures > 2 && typeof onFatal === 'function') onFatal(err)
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H)

    const cx = W / 2
    const cy = H * 0.42
    const S = Math.min(W, H) * 0.27 * cur.zoom
    const wobble = reduced ? 0 : Math.sin(now / 2600) * 0.045
    const rx = cur.rx
    const ry = cur.ry + wobble + cur.ptr
    const cosX = Math.cos(rx)
    const sinX = Math.sin(rx)
    const cosY = Math.cos(ry)
    const sinY = Math.sin(ry)
    const F = 3.4
    const r = Math.round(cur.r)
    const g = Math.round(cur.g)
    const b = Math.round(cur.b)

    const proj = (x, y, z) => {
      const X = x * cosY + z * sinY
      let Z = -x * sinY + z * cosY
      const Y = y * cosX - Z * sinX
      Z = y * sinX + Z * cosX
      const p = F / (F - Z)
      return { x: cx + X * S * p, y: cy - Y * S * p, z: Z, p }
    }

    /* ambient halo */
    const halo = ctx.createRadialGradient(cx, cy, S * 0.2, cx, cy, S * 2.3)
    halo.addColorStop(0, `rgba(${r},${g},${b},${(0.12 * cur.glow).toFixed(3)})`)
    halo.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, W, H)

    /* light pool on the desk plane */
    const poolY = cy + S * 1.62
    const poolRx = S * (0.85 + cur.poolW * 0.85)
    const poolRy = S * 0.2
    const pool = ctx.createRadialGradient(cx, poolY, 0, cx, poolY, poolRx)
    pool.addColorStop(0, `rgba(${r},${g},${b},${(cur.poolA * cur.glow).toFixed(3)})`)
    pool.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.save()
    ctx.translate(cx, poolY)
    ctx.scale(1, poolRy / poolRx)
    ctx.translate(-cx, -poolY)
    ctx.fillStyle = pool
    ctx.beginPath()
    ctx.arc(cx, poolY, poolRx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    /* weighted base: horizontal disc + top face + rotary control */
    const disc = (radius, yLevel) => {
      const pts = []
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2
        pts.push(proj(radius * Math.cos(a), yLevel, radius * Math.sin(a)))
      }
      return pts
    }
    const path = (pts) => {
      ctx.beginPath()
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      ctx.closePath()
    }

    path(disc(0.52, -1.5))
    ctx.fillStyle = '#141822'
    ctx.fill()
    ctx.strokeStyle = 'rgba(235,240,250,0.12)'
    ctx.lineWidth = Math.max(1, S * 0.01)
    ctx.stroke()

    path(disc(0.42, -1.44))
    ctx.fillStyle = '#1b2029'
    ctx.fill()

    /* rotary press control on the base */
    path(disc(0.13, -1.42))
    ctx.fillStyle = '#262c38'
    ctx.fill()
    ctx.strokeStyle = `rgba(${r},${g},${b},${(0.55 * cur.glow).toFixed(3)})`
    ctx.lineWidth = Math.max(1, S * 0.014)
    ctx.stroke()

    /* stem from base to the outer ring's lowest point */
    const s0 = proj(0, -1.44, 0)
    const s1 = proj(0, -1.02, 0)
    ctx.strokeStyle = '#242a35'
    ctx.lineCap = 'round'
    ctx.lineWidth = S * 0.075 * s1.p
    ctx.beginPath()
    ctx.moveTo(s0.x, s0.y)
    ctx.lineTo(s1.x, s1.y)
    ctx.stroke()

    /* nested rings, depth sorted together so they occlude correctly */
    const ringSegs = (radius, tilt, kind) => {
      const N = 72
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      const pts = []
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2
        const x = radius * Math.cos(a)
        const y0 = radius * Math.sin(a)
        pts.push(proj(x, y0 * cosT, y0 * sinT))
      }
      const segs = []
      for (let i = 0; i < N; i++) {
        segs.push({ a: pts[i], b: pts[i + 1], z: (pts[i].z + pts[i + 1].z) / 2, kind })
      }
      return segs
    }

    const segs = ringSegs(1, 0, 'outer').concat(ringSegs(0.68, cur.tilt, 'inner'))
    segs.sort((p, q) => p.z - q.z)

    const seg = (s, colour, width) => {
      ctx.strokeStyle = colour
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(s.a.x, s.a.y)
      ctx.lineTo(s.b.x, s.b.y)
      ctx.stroke()
    }

    for (const s of segs) {
      const d = Math.min(1, Math.max(0, (s.z + 1) / 2))
      if (s.kind === 'outer') {
        seg(s, `rgba(${r},${g},${b},${(0.06 * cur.glow * (0.3 + 0.7 * d)).toFixed(3)})`, S * 0.13)
        seg(s, `rgba(148,158,178,${(0.3 + 0.55 * d).toFixed(3)})`, S * 0.05 * (0.6 + 0.5 * d))
      } else {
        seg(s, `rgba(${r},${g},${b},${(cur.glow * (0.1 + 0.3 * d)).toFixed(3)})`, S * 0.11)
        const cr = Math.round(r + (255 - r) * 0.4)
        const cg = Math.round(g + (255 - g) * 0.4)
        const cb = Math.round(b + (255 - b) * 0.4)
        seg(s, `rgba(${cr},${cg},${cb},${(0.45 + 0.55 * d).toFixed(3)})`, S * 0.032 * (0.6 + 0.6 * d))
      }
    }

    /* hinge joints connecting inner ring to outer ring on the x axis */
    for (const side of [-1, 1]) {
      const inner = proj(0.68 * side, 0, 0)
      const outer = proj(1 * side, 0, 0)
      const d = Math.min(1, Math.max(0, (inner.z + 1) / 2))
      ctx.strokeStyle = `rgba(150,160,180,${(0.4 + 0.5 * d).toFixed(3)})`
      ctx.lineWidth = S * 0.028 * inner.p
      ctx.beginPath()
      ctx.moveTo(inner.x, inner.y)
      ctx.lineTo(outer.x, outer.y)
      ctx.stroke()
      ctx.fillStyle = `rgba(190,198,214,${(0.5 + 0.5 * d).toFixed(3)})`
      ctx.beginPath()
      ctx.arc(inner.x, inner.y, S * 0.03 * inner.p, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function tick(now) {
    if (!running) return
    ease()
    drawSafe(now)
    raf = requestAnimationFrame(tick)
  }

  return {
    resize,
    setFatalHandler(fn) {
      onFatal = fn
    },
    setMode(mode) {
      const def = MODES[mode]
      if (!def) return
      tgt.tilt = def.tilt
      tgt.r = def.rgb[0]
      tgt.g = def.rgb[1]
      tgt.b = def.rgb[2]
      tgt.poolW = def.poolW
      tgt.poolA = def.poolA
      if (reduced || !running) {
        snap()
        drawSafe(performance.now())
      }
    },
    setPose(pose) {
      if ('rx' in pose) tgt.rx = pose.rx
      if ('ry' in pose) tgt.ry = pose.ry
      if ('zoom' in pose) tgt.zoom = pose.zoom
      if ('glow' in pose) tgt.glow = pose.glow
      if (reduced || !running) {
        snap()
        drawSafe(performance.now())
      }
    },
    setPointer(v) {
      tgt.ptr = v
    },
    setReduced(v) {
      reduced = v
      if (reduced) {
        this.stop()
        snap()
        drawSafe(performance.now())
      } else {
        this.start()
      }
    },
    start() {
      if (running || reduced) return
      running = true
      raf = requestAnimationFrame(tick)
    },
    stop() {
      running = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    },
    drawNow() {
      snap()
      drawSafe(performance.now())
    },
  }
}

/* =========================================================
   Stage lifecycle — enhanced renderer is deferred behind the
   first paint; the static poster is the default and the
   automatic fallback whenever enhancement is unavailable.
   ========================================================= */

function useFallback(reason) {
  if (renderer) {
    try {
      renderer.stop()
    } catch {
      /* renderer already unusable */
    }
    renderer = null
  }
  canvasEl.hidden = true
  fallbackEl.hidden = false
  body.dataset.renderer = 'fallback'
  body.dataset.rendererReason = reason
}

function initStage() {
  const renderParam = new URLSearchParams(window.location.search).get('render')
  if (renderParam === 'fallback') {
    useFallback('forced')
    return
  }

  try {
    if (renderParam === 'fail') {
      /* forced enhanced-renderer failure fixture */
      throw new Error('Enhanced renderer failure fixture requested')
    }
    canvasEl.hidden = false
    renderer = createRenderer(canvasEl)
    renderer.setFatalHandler(() => useFallback('runtime-error'))
    renderer.setMode(currentMode)
    renderer.setPose(POSES[body.dataset.chapter] || POSES.intro)
    renderer.resize()
    fallbackEl.hidden = true
    body.dataset.renderer = 'enhanced'

    if (reducedQuery.matches) {
      renderer.drawNow()
    } else {
      renderer.start()
    }

    /* keep canvas sized with its container */
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => renderer && renderer.resize())
      ro.observe(stageEl)
    } else {
      window.addEventListener('resize', () => renderer && renderer.resize())
    }

    /* pause continuous animation while the page is hidden */
    document.addEventListener('visibilitychange', () => {
      if (!renderer) return
      if (document.hidden) renderer.stop()
      else if (!reducedQuery.matches) renderer.start()
    })

    /* respect live changes to the motion preference */
    reducedQuery.addEventListener?.('change', () => {
      if (renderer) renderer.setReduced(reducedQuery.matches)
    })

    /* optional, subtle pointer parallax — fine pointers only, never
       under reduced motion, and never a control surface */
    if (finePointer.matches && !reducedQuery.matches) {
      stageEl.addEventListener('pointermove', (e) => {
        if (!renderer || reducedQuery.matches) return
        const rect = stageEl.getBoundingClientRect()
        renderer.setPointer(((e.clientX - rect.left) / rect.width - 0.5) * 0.12)
      })
      stageEl.addEventListener('pointerleave', () => renderer && renderer.setPointer(0))
    }

    wireScrollScrub()
  } catch (err) {
    useFallback('init-error')
  }
}

/* =========================================================
   Mode state — semantic buttons, URL sync, history traversal
   and non-colour cues (text state, tilt angle, readout).
   ========================================================= */

function applyMode(mode, historyAction = 'push') {
  if (!MODES[mode]) mode = 'focus'
  const def = MODES[mode]
  currentMode = mode
  body.dataset.mode = mode

  for (const btn of modeButtons) {
    const active = btn.dataset.mode === mode
    btn.setAttribute('aria-pressed', String(active))
    const state = btn.querySelector('[data-state]')
    if (state) state.textContent = active ? 'Active' : 'Standby'
  }

  if (statusEl) statusEl.textContent = `Current mode: ${def.label} — ${def.colour}.`
  if (readoutMode) readoutMode.textContent = def.label
  if (readoutDesc) readoutDesc.textContent = def.colour
  canvasEl.setAttribute(
    'aria-label',
    `ORBIT/01 product stage: two nested illuminated rings above a weighted base. Current mode: ${def.name} — ${def.colour.toLowerCase()}.`
  )

  if (renderer) renderer.setMode(mode)

  if (historyAction !== 'none') {
    const url = new URL(window.location.href)
    url.searchParams.set('mode', mode)
    if (historyAction === 'replace') history.replaceState({ mode }, '', url)
    else history.pushState({ mode }, '', url)
  }
}

function wireModes() {
  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === currentMode) return
      applyMode(btn.dataset.mode, 'push')
    })
  }

  window.addEventListener('popstate', (e) => {
    const fromState = e.state && e.state.mode
    const fromUrl = new URLSearchParams(window.location.search).get('mode')
    applyMode(fromState || fromUrl || 'focus', 'none')
  })
}

/* =========================================================
   Scroll story — chapter activation via IntersectionObserver,
   plus a continuous camera scrub between poses. Reduced motion
   keeps chapter state but snaps between poses with no scrubbing.
   ========================================================= */

const anchors = [modesSection, ...chapterEls]

function wireChapters() {
  if (!('IntersectionObserver' in window)) {
    chapterEls.forEach((c) => c.classList.add('is-active'))
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const name = entry.target.dataset.chapter || 'intro'
        body.dataset.chapter = name
        chapterEls.forEach((c) => c.classList.toggle('is-active', c === entry.target))
        if (renderer && reducedQuery.matches) {
          renderer.setPose(POSES[name] || POSES.intro)
        }
      }
    },
    { rootMargin: '-42% 0px -42% 0px', threshold: 0 }
  )
  anchors.forEach((el) => el && io.observe(el))
}

function wireScrollScrub() {
  let pending = false
  const update = () => {
    pending = false
    if (!renderer || reducedQuery.matches) return
    const vCenter = window.innerHeight * 0.5
    const centers = anchors.map((el) => {
      const r = el.getBoundingClientRect()
      return r.top + r.height / 2
    })
    let p = 0
    if (vCenter >= centers[centers.length - 1]) {
      p = centers.length - 1
    } else if (vCenter > centers[0]) {
      for (let i = 0; i < centers.length - 1; i++) {
        if (vCenter >= centers[i] && vCenter <= centers[i + 1]) {
          p = i + (vCenter - centers[i]) / Math.max(1, centers[i + 1] - centers[i])
          break
        }
      }
    }
    const i = Math.min(Math.floor(p), POSE_TRACK.length - 2)
    const t = Math.min(1, Math.max(0, p - i))
    const A = POSES[POSE_TRACK[i]]
    const B = POSES[POSE_TRACK[i + 1]]
    renderer.setPose({
      rx: A.rx + (B.rx - A.rx) * t,
      ry: A.ry + (B.ry - A.ry) * t,
      zoom: A.zoom + (B.zoom - A.zoom) * t,
      glow: A.glow + (B.glow - A.glow) * t,
    })
  }
  const onScroll = () => {
    if (pending) return
    pending = true
    requestAnimationFrame(update)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  update()
}

/* =========================================================
   Header menu — keyboard-usable compact navigation.
   ========================================================= */

function wireMenu() {
  const toggle = $('#menu-toggle')
  const nav = $('#site-nav')
  if (!toggle || !nav) return

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('is-open', open)
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true')
  })

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false)
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false)
      toggle.focus()
    }
  })
}

/* =========================================================
   Registration — deterministic local validation, exact
   success copy, no network request.
   ========================================================= */

const SUCCESS_COPY =
  'Interest registered locally. ORBIT/01 would use this preference for a future concept update.'

function wireRegistration() {
  const form = $('#register-form')
  if (!form) return
  const email = $('#reg-email')
  const consent = $('#reg-consent')
  const summary = $('#register-summary')
  const emailField = email.closest('.field')
  const finishField = form.querySelector('.field-finish')
  const consentField = consent.closest('.field')
  const submitBtn = form.querySelector('.register-submit')

  const setError = (wrap, errorEl, invalid) => {
    wrap.classList.toggle('is-invalid', invalid)
    errorEl.hidden = !invalid
  }

  const validate = () => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())
    const finishOk = Boolean(form.querySelector('input[name="finish"]:checked'))
    const consentOk = consent.checked
    setError(emailField, $('#reg-email-error'), !emailOk)
    setError(finishField, $('#reg-finish-error'), !finishOk)
    setError(consentField, $('#reg-consent-error'), !consentOk)
    return { emailOk, finishOk, consentOk, ok: emailOk && finishOk && consentOk }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const result = validate()
    summary.hidden = result.ok
    if (!result.ok) {
      const firstInvalid = !result.emailOk
        ? email
        : !result.finishOk
          ? form.querySelector('input[name="finish"]')
          : consent
      firstInvalid.focus()
      return
    }

    let success = $('[data-testid="register-success"]')
    if (!success) {
      success = document.createElement('p')
      success.className = 'register-success'
      success.setAttribute('data-testid', 'register-success')
      success.setAttribute('role', 'status')
      form.append(success)
    }
    success.textContent = SUCCESS_COPY
    submitBtn.disabled = true
  })

  /* clear field errors as soon as they are corrected */
  form.addEventListener('input', () => {
    if (!summary.hidden) validate()
  })

  /* header action leads to the form and hands over focus */
  const opener = $('#register-open')
  if (opener) {
    opener.addEventListener('click', () => {
      const delay = reducedQuery.matches ? 0 : 450
      window.setTimeout(() => email.focus({ preventScroll: true }), delay)
    })
  }
}

/* =========================================================
   Boot
   ========================================================= */

function boot() {
  /* restore mode from a direct URL, then normalise history state */
  const urlMode = new URLSearchParams(window.location.search).get('mode')
  applyMode(urlMode && MODES[urlMode] ? urlMode : 'focus', 'replace')

  wireModes()
  wireMenu()
  wireChapters()
  wireRegistration()

  /* defer the enhanced stage behind first paint so hero copy and the
     static poster are never blocked by renderer start-up */
  const deferInit = () => window.setTimeout(initStage, 0)
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(deferInit, { timeout: 800 })
  } else {
    requestAnimationFrame(deferInit)
  }
}

boot()
