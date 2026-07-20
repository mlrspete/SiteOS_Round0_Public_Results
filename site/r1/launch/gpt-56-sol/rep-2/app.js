const root = document.documentElement
const stage = document.querySelector('[data-testid="product-stage"]')
const fallback = document.querySelector('[data-testid="product-stage-fallback"]')
const modeButtons = [...document.querySelectorAll('[data-mode][role="tab"]')]
const modePanels = [...document.querySelectorAll('[role="tabpanel"]')]
const modeNames = { focus: 'FOCUS', drift: 'DRIFT', signal: 'SIGNAL' }
const modeIndex = { focus: '01 / 03', drift: '02 / 03', signal: '03 / 03' }
const modeLabels = {
  focus: 'ORBIT/01 desktop light in Focus mode. Inner ring directed toward the desk; outer ambient field low.',
  drift: 'ORBIT/01 desktop light in Drift mode. Both nested rings open into a wide, warm, low-intensity field.',
  signal: 'ORBIT/01 desktop light in Signal mode. Inner ring angled with a saturated directional colour cue.'
}

function modeFromUrl() {
  const value = new URL(window.location.href).searchParams.get('mode')
  return modeNames[value] ? value : 'focus'
}

function setMode(mode, { history = 'push', focus = false } = {}) {
  if (!modeNames[mode]) mode = 'focus'
  root.dataset.mode = mode
  stage.classList.remove('mode-focus', 'mode-drift', 'mode-signal')
  stage.classList.add(`mode-${mode}`)
  stage.setAttribute('aria-label', modeLabels[mode])
  stage.querySelector('.stage-mode').textContent = modeNames[mode]
  stage.querySelector('.stage-index').textContent = modeIndex[mode]

  modeButtons.forEach((button) => {
    const selected = button.dataset.mode === mode
    button.setAttribute('aria-selected', String(selected))
    button.tabIndex = selected ? 0 : -1
    if (selected && focus) button.focus()
  })
  modePanels.forEach((panel) => { panel.hidden = panel.id !== `panel-${mode}` })

  if (history !== 'none') {
    const url = new URL(window.location.href)
    url.searchParams.set('mode', mode)
    window.history[history === 'replace' ? 'replaceState' : 'pushState']({ mode }, '', url)
  }
}

modeButtons.forEach((button, index) => {
  button.addEventListener('click', () => setMode(button.dataset.mode))
  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % modeButtons.length
    if (event.key === 'ArrowLeft') next = (index - 1 + modeButtons.length) % modeButtons.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = modeButtons.length - 1
    setMode(modeButtons[next].dataset.mode, { focus: true })
  })
})

window.addEventListener('popstate', () => setMode(modeFromUrl(), { history: 'none' }))
setMode(modeFromUrl(), { history: 'replace' })

// The static poster is the default. Enhancement swaps in a cloned, transformable copy only after it is ready.
const params = new URL(window.location.href).searchParams
const forcedFallback = params.get('render') === 'fallback' ||
  params.get('render') === 'fail' ||
  params.get('renderer') === 'fail' ||
  params.get('enhanced') === 'fail' ||
  window.__SITEOS_FORCE_RENDER_FAILURE__ === true ||
  window.__SITEOS_FORCE_RENDERER_FAILURE__ === true ||
  window.__FORCE_ENHANCED_RENDERER_FAILURE__ === true ||
  window.__FORCE_WEBGL_FAILURE__ === true ||
  !window.CSS?.supports?.('transform-style', 'preserve-3d')

if (forcedFallback) {
  root.classList.add('is-fallback')
  fallback.querySelector('.fallback-label').textContent = 'Progressive product view'
} else {
  try {
    const source = fallback.querySelector('.orbit-poster')
    const enhanced = source.cloneNode(true)
    enhanced.classList.add('enhanced-poster')
    stage.querySelector('.stage-enhanced').replaceChildren(enhanced)
    requestAnimationFrame(() => root.classList.add('enhanced-ready'))
  } catch (error) {
    root.classList.add('is-fallback')
    fallback.querySelector('.fallback-label').textContent = 'Progressive product view'
  }
}

const menuButton = document.querySelector('.menu-toggle')
const navigation = document.querySelector('.site-nav')
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false')
  root.classList.remove('menu-open')
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true'
  menuButton.setAttribute('aria-expanded', String(!open))
  root.classList.toggle('menu-open', !open)
})
navigation.addEventListener('click', (event) => { if (event.target.closest('a, button')) closeMenu() })
window.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu() })

const story = document.querySelector('.story')
const chapters = [...document.querySelectorAll('.chapter')]
const storyStage = document.querySelector('.story-stage')
const chapterData = {
  form: { angle: '34°', label: 'FORM' },
  light: { angle: '18°', label: 'LIGHT' },
  control: { angle: '00°', label: 'CONTROL' }
}

function activateChapter(name) {
  if (!chapterData[name]) return
  story.dataset.activeChapter = name
  chapters.forEach((chapter) => chapter.classList.toggle('is-active', chapter.dataset.chapter === name))
  storyStage.querySelector('.story-coordinate strong').textContent = chapterData[name].angle
  storyStage.querySelector('.story-stage-label b').textContent = chapterData[name].label
}

if ('IntersectionObserver' in window) {
  const chapterObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (visible) activateChapter(visible.target.dataset.chapter)
  }, { rootMargin: '-25% 0px -40%', threshold: [0.2, 0.5, 0.75] })
  chapters.forEach((chapter) => chapterObserver.observe(chapter))
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
function updateMotionPreference() { root.classList.toggle('reduce-motion', reduceMotion.matches) }
updateMotionPreference()
reduceMotion.addEventListener?.('change', updateMotionPreference)

document.addEventListener('visibilitychange', () => {
  root.classList.toggle('page-hidden', document.hidden)
})

const dialog = document.querySelector('#register-dialog')
const form = dialog.querySelector('form')
const formView = dialog.querySelector('.form-view')
const successView = dialog.querySelector('.success-view')
let returnFocus = null

function resetDialog() {
  form.reset()
  form.classList.remove('was-validated')
  formView.hidden = false
  successView.hidden = true
}

document.querySelectorAll('.register-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    returnFocus = trigger
    resetDialog()
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  })
})

function closeDialog() {
  dialog.close?.()
  if (dialog.hasAttribute('open')) dialog.removeAttribute('open')
}

dialog.querySelector('.dialog-close').addEventListener('click', closeDialog)
dialog.querySelector('.success-close').addEventListener('click', closeDialog)
dialog.addEventListener('close', () => returnFocus?.focus())
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog()
})

form.addEventListener('submit', (event) => {
  event.preventDefault()
  form.classList.add('was-validated')
  if (!form.checkValidity()) {
    form.querySelector(':invalid')?.focus()
    return
  }
  formView.hidden = true
  successView.hidden = false
  successView.focus()
})

document.documentElement.dataset.siteosStarter = 'orbit-launch-v1'
