document.documentElement.dataset.siteosStarter = 'neutral-web-v1'

const studios = {
  focus: {
    name: 'Focus 12',
    label: 'Focused work',
    area: '12 m²',
    dimensions: '3.0 × 4.0 m',
    summary: 'A compact, single-purpose studio for deep work, consultations or study.',
    detail: 'A small room has no spare space for unresolved decisions. Door swings, glare, storage depth, power locations, acoustic separation and the view from a seated position all compete inside the same compact envelope. Serein treats those constraints as the design brief: each standard footprint establishes a disciplined starting point while leaving enough flexibility for the room to feel personal, useful and calm.',
    longDetail: true,
    exterior:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Focus 12 exterior"><rect width="400" height="300" fill="#e8e0d4"/><rect x="120" y="80" width="160" height="140" fill="#f5f1eb" stroke="#1a1a1a" stroke-width="2"/><rect x="140" y="110" width="50" height="70" fill="#b85c3d" fill-opacity="0.18" stroke="#1a1a1a" stroke-width="1"/><rect x="220" y="110" width="40" height="60" fill="#c4b6a6" stroke="#1a1a1a" stroke-width="1"/><line x1="120" y1="80" x2="200" y2="40" stroke="#1a1a1a" stroke-width="2"/><line x1="280" y1="80" x2="200" y2="40" stroke="#1a1a1a" stroke-width="2"/></svg>',
    interior:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Focus 12 interior"><rect width="400" height="300" fill="#f5f1eb"/><rect x="60" y="40" width="60" height="220" fill="#c4b6a6" fill-opacity="0.35" stroke="#1a1a1a" stroke-width="1"/><rect x="140" y="140" width="80" height="40" fill="#b85c3d" fill-opacity="0.25"/><rect x="260" y="60" width="80" height="140" fill="#e8e0d4" stroke="#1a1a1a" stroke-width="1"/></svg>',
    plan:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Focus 12 plan"><rect x="50" y="50" width="300" height="200" fill="none" stroke="#1a1a1a" stroke-width="2"/><rect x="60" y="60" width="60" height="180" fill="#c4b6a6" fill-opacity="0.25"/><rect x="240" y="70" width="90" height="60" fill="#b85c3d" fill-opacity="0.18"/><circle cx="200" cy="180" r="25" fill="#1a1a1a" fill-opacity="0.08"/><path d="M 280 220 L 300 220 L 300 240" fill="none" stroke="#1a1a1a" stroke-width="2"/></svg>'
  },
  field: {
    name: 'Field 18',
    label: 'Work + make',
    area: '18 m²',
    dimensions: '3.6 × 5.0 m',
    summary: 'A wider plan for creative practice, paired desks or small client sessions.',
    detail: 'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.',
    exterior:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Field 18 exterior"><rect width="400" height="300" fill="#e8e0d4"/><rect x="100" y="70" width="200" height="160" fill="#f5f1eb" stroke="#1a1a1a" stroke-width="2"/><rect x="130" y="100" width="80" height="70" fill="#b85c3d" fill-opacity="0.18" stroke="#1a1a1a" stroke-width="1"/><rect x="240" y="110" width="40" height="90" fill="#c4b6a6" stroke="#1a1a1a" stroke-width="1"/><line x1="100" y1="70" x2="200" y2="25" stroke="#1a1a1a" stroke-width="2"/><line x1="300" y1="70" x2="200" y2="25" stroke="#1a1a1a" stroke-width="2"/></svg>',
    interior:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Field 18 interior"><rect width="400" height="300" fill="#f5f1eb"/><rect x="40" y="140" width="120" height="60" fill="#b85c3d" fill-opacity="0.22"/><rect x="200" y="130" width="90" height="50" fill="#c4b6a6" fill-opacity="0.35"/><rect x="320" y="60" width="40" height="160" fill="#e8e0d4" stroke="#1a1a1a" stroke-width="1"/></svg>',
    plan:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Field 18 plan"><rect x="50" y="50" width="300" height="200" fill="none" stroke="#1a1a1a" stroke-width="2"/><rect x="60" y="160" width="100" height="70" fill="#b85c3d" fill-opacity="0.2"/><rect x="220" y="90" width="80" height="60" fill="#c4b6a6" fill-opacity="0.25"/><circle cx="200" cy="180" r="30" fill="#1a1a1a" fill-opacity="0.08"/><path d="M 300 230 L 320 230 L 320 250" fill="none" stroke="#1a1a1a" stroke-width="2"/></svg>'
  },
  hearth: {
    name: 'Hearth 24',
    label: 'Host + retreat',
    area: '24 m²',
    dimensions: '4.0 × 6.0 m',
    summary: 'A generous room for guest overflow, reading, music or work that needs space around it.',
    detail: 'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.',
    exterior:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hearth 24 exterior"><rect width="400" height="300" fill="#e8e0d4"/><rect x="80" y="60" width="240" height="180" fill="#f5f1eb" stroke="#1a1a1a" stroke-width="2"/><rect x="110" y="100" width="100" height="80" fill="#b85c3d" fill-opacity="0.18" stroke="#1a1a1a" stroke-width="1"/><rect x="240" y="90" width="50" height="120" fill="#c4b6a6" stroke="#1a1a1a" stroke-width="1"/><line x1="80" y1="60" x2="200" y2="15" stroke="#1a1a1a" stroke-width="2"/><line x1="320" y1="60" x2="200" y2="15" stroke="#1a1a1a" stroke-width="2"/></svg>',
    interiorMissing: true,
    plan:
      '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hearth 24 plan"><rect x="50" y="50" width="300" height="200" fill="none" stroke="#1a1a1a" stroke-width="2"/><rect x="60" y="60" width="90" height="180" fill="#c4b6a6" fill-opacity="0.25"/><rect x="180" y="120" width="60" height="50" fill="#b85c3d" fill-opacity="0.18"/><circle cx="280" cy="150" r="35" fill="#1a1a1a" fill-opacity="0.08"/><path d="M 300 220 L 320 220 L 320 240" fill="none" stroke="#1a1a1a" stroke-width="2"/></svg>'
  }
}

let currentModel = null
let isMenuOpen = false
let lastFocusedElement = null

const cards = Array.from(document.querySelectorAll('.studio-card'))
const stageHeading = document.getElementById('stage-heading')
const stageSummary = document.getElementById('stage-summary')
const stageDetail = document.getElementById('stage-detail')
const stageExterior = document.getElementById('stage-exterior')
const stageInterior = document.getElementById('stage-interior')
const stagePlan = document.getElementById('stage-plan')
const stageChoose = document.getElementById('stage-choose')
const enquirySelect = document.getElementById('enquiry-studio')
const dialog = document.querySelector('.enquiry-dialog')
const form = document.getElementById('enquiry-form')
const success = document.querySelector('[data-testid="studio-enquiry-success"]')
const openButtons = document.querySelectorAll('[data-testid="studio-enquiry-open"]')
const closeButtons = dialog.querySelectorAll('[data-dialog-close]')
const mobileToggle = document.querySelector('[data-testid="mobile-menu-toggle"]')
const navMenu = document.getElementById('nav-menu')

function getModelFromURL() {
  const params = new URLSearchParams(window.location.search)
  const value = params.get('studio')
  return studios[value] ? value : null
}

function setURLModel(model) {
  const url = new URL(window.location.href)
  if (model) {
    url.searchParams.set('studio', model)
  } else {
    url.searchParams.delete('studio')
  }
  window.history.replaceState({ studio: model }, '', url)
}

function pushURLModel(model) {
  const url = new URL(window.location.href)
  if (model) {
    url.searchParams.set('studio', model)
  } else {
    url.searchParams.delete('studio')
  }
  window.history.pushState({ studio: model }, '', url)
}

function renderMissingFallback(container) {
  container.innerHTML =
    '<div class="missing-fallback" data-testid="missing-media-fallback"><span>Interior visual coming for Hearth 24</span></div>'
}

function renderStage(modelKey) {
  const data = studios[modelKey]
  currentModel = modelKey

  cards.forEach((card) => {
    const selected = card.dataset.model === modelKey
    card.setAttribute('aria-pressed', selected ? 'true' : 'false')
    if (selected) card.classList.add('is-selected')
    else card.classList.remove('is-selected')
  })

  stageHeading.textContent = `${data.name}`
  stageSummary.textContent = data.summary
  stageDetail.textContent = data.detail
  stageDetail.classList.toggle('long-detail', !!data.longDetail)
  stageChoose.textContent = `Choose ${data.name}`

  stageExterior.innerHTML = data.exterior
  if (data.interiorMissing) {
    renderMissingFallback(stageInterior)
  } else {
    stageInterior.innerHTML = data.interior
  }
  stagePlan.innerHTML = data.plan

  if (enquirySelect) enquirySelect.value = modelKey
}

function selectModel(modelKey, pushHistory = true) {
  if (!studios[modelKey]) return
  renderStage(modelKey)
  if (pushHistory) {
    pushURLModel(modelKey)
  } else {
    setURLModel(modelKey)
  }
}

function openDialog() {
  lastFocusedElement = document.activeElement
  resetForm()
  dialog.showModal()
  document.body.style.overflow = 'hidden'
  const firstField = dialog.querySelector('input, select, textarea, button')
  if (firstField) firstField.focus()
}

function closeDialog() {
  dialog.close()
  document.body.style.overflow = ''
  if (lastFocusedElement) {
    lastFocusedElement.focus()
    lastFocusedElement = null
  }
}

function trapFocus(event) {
  if (event.key !== 'Tab') return
  const focusable = dialog.querySelectorAll(
    'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )
  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validatePostcode(postcode) {
  return /^\d{4}$/.test(postcode)
}

function validateForm() {
  const name = form.elements.name.value.trim()
  const email = form.elements.email.value.trim()
  const postcode = form.elements.postcode.value.trim()
  const studio = form.elements.studio.value
  const use = form.elements.use.value.trim()
  const note = form.elements.note.value.trim()

  let isValid = true

  setFieldError('name', name ? '' : 'Name is required.')
  setFieldError('email', email ? (validateEmail(email) ? '' : 'Enter a valid email address.') : 'Email is required.')
  setFieldError('postcode', postcode ? (validatePostcode(postcode) ? '' : 'Enter a 4-digit postcode.') : 'Postcode is required.')
  setFieldError('studio', studio ? '' : 'Select a preferred studio.')
  setFieldError('use', use ? '' : 'Intended use is required.')
  setFieldError('note', note.length >= 30 ? '' : 'Project note must be at least 30 characters.')

  isValid =
    name &&
    validateEmail(email) &&
    validatePostcode(postcode) &&
    studio &&
    use &&
    note.length >= 30

  return isValid
}

function setFieldError(field, message) {
  const group = document.getElementById(`enquiry-${field}`).closest('.form-group')
  const error = document.getElementById(`error-${field}`)
  error.textContent = message
  group.classList.toggle('has-error', !!message)
}

function resetForm() {
  form.reset()
  form.hidden = false
  success.hidden = true
  form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('has-error'))
  form.querySelectorAll('.error').forEach((e) => (e.textContent = ''))
  if (currentModel) form.elements.studio.value = currentModel
}

function showSuccess() {
  form.hidden = true
  success.hidden = false
}

function toggleMenu(force) {
  isMenuOpen = force !== undefined ? force : !isMenuOpen
  navMenu.classList.toggle('is-open', isMenuOpen)
  mobileToggle.setAttribute('aria-expanded', isMenuOpen ? 'true' : 'false')
  mobileToggle.setAttribute('aria-label', isMenuOpen ? 'Close menu' : 'Open menu')
}

function closeMenu() {
  toggleMenu(false)
}

// Event bindings
cards.forEach((card) => {
  card.addEventListener('click', () => {
    selectModel(card.dataset.model)
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  })
})

stageChoose.addEventListener('click', () => {
  openDialog()
})

openButtons.forEach((btn) => {
  btn.addEventListener('click', openDialog)
})

closeButtons.forEach((btn) => {
  btn.addEventListener('click', closeDialog)
})

dialog.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    closeDialog()
  }
  trapFocus(e)
})

dialog.addEventListener('click', (e) => {
  if (e.target.classList.contains('dialog-backdrop')) {
    closeDialog()
  }
})

dialog.addEventListener('close', () => {
  document.body.style.overflow = ''
})

form.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!validateForm()) return
  showSuccess()
})

mobileToggle.addEventListener('click', () => toggleMenu())

mobileToggle.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isMenuOpen) {
    e.preventDefault()
    closeMenu()
  }
})

navMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => closeMenu())
})

navMenu.addEventListener('focusout', (e) => {
  if (!navMenu.contains(e.relatedTarget)) {
    closeMenu()
  }
})

window.addEventListener('popstate', (event) => {
  const model = (event.state && event.state.studio) || getModelFromURL() || 'focus'
  renderStage(model)
})

// Initialise
const initialModel = getModelFromURL() || 'focus'
renderStage(initialModel)
setURLModel(initialModel)
