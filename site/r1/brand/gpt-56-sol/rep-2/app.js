document.documentElement.dataset.siteosStarter = 'neutral-web-v1'

const studios = {
  focus: {
    key: 'focus',
    number: '01',
    name: 'Focus 12',
    label: 'Focused work',
    area: '12 m²',
    dimensions: '3.0 × 4.0 m',
    summary: 'A compact, single-purpose studio for deep work, consultations or study.',
    detail: 'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not.',
    exterior: './assets/exterior-focus.svg',
    plan: './assets/plan-focus.svg'
  },
  field: {
    key: 'field',
    number: '02',
    name: 'Field 18',
    label: 'Work + make',
    area: '18 m²',
    dimensions: '3.6 × 5.0 m',
    summary: 'A wider plan for creative practice, paired desks or small client sessions.',
    detail: 'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.',
    exterior: './assets/exterior-field.svg',
    plan: './assets/plan-field.svg'
  },
  hearth: {
    key: 'hearth',
    number: '03',
    name: 'Hearth 24',
    label: 'Host + retreat',
    area: '24 m²',
    dimensions: '4.0 × 6.0 m',
    summary: 'A generous room for guest overflow, reading, music or work that needs space around it.',
    detail: 'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.',
    exterior: './assets/exterior-hearth.svg',
    plan: './assets/plan-hearth.svg'
  }
}

const params = new URLSearchParams(window.location.search)
const longCopyFixture = params.get('fixture') === 'long-copy'
if (longCopyFixture) {
  studios.focus.detail = `${studios.focus.detail} ${studios.focus.detail}`
}

const studioOptions = [...document.querySelectorAll('[data-studio]')]
const preferredStudio = document.querySelector('#preferred-studio')
const stage = {
  exterior: document.querySelector('#studio-exterior'),
  plan: document.querySelector('#studio-plan'),
  label: document.querySelector('#stage-label'),
  number: document.querySelector('#stage-number'),
  name: document.querySelector('#stage-name'),
  area: document.querySelector('#stage-area'),
  dimensions: document.querySelector('#stage-dimensions'),
  summary: document.querySelector('#stage-summary'),
  detail: document.querySelector('#stage-detail'),
  action: document.querySelector('.choose-and-plan'),
  missingMedia: document.querySelector('#missing-media')
}
const dialogModelName = document.querySelector('#dialog-model-name')
const dialogModelMeta = document.querySelector('#dialog-model-meta')

const validStudioKey = (value) => Object.hasOwn(studios, value)
let selectedStudio = validStudioKey(params.get('studio')) ? params.get('studio') : 'focus'

function renderStudio(key) {
  const studio = studios[key]
  selectedStudio = key

  studioOptions.forEach((option) => {
    const selected = option.dataset.studio === key
    option.classList.toggle('is-selected', selected)
    option.setAttribute('aria-pressed', String(selected))
  })

  stage.exterior.src = studio.exterior
  stage.exterior.alt = `Architectural illustration of the ${studio.name} studio exterior`
  stage.plan.src = studio.plan
  stage.plan.alt = `Plan diagram for the ${studio.name} studio`
  stage.label.textContent = studio.label
  stage.number.textContent = `${studio.number} / 03`
  stage.name.textContent = studio.name
  stage.area.textContent = studio.area
  stage.dimensions.textContent = studio.dimensions
  stage.summary.textContent = studio.summary
  stage.detail.textContent = studio.detail
  stage.action.firstChild.textContent = `Choose ${studio.name} `
  stage.missingMedia.hidden = key !== 'hearth'

  preferredStudio.value = key
  dialogModelName.textContent = studio.name
  dialogModelMeta.textContent = `${studio.area} / ${studio.dimensions}`
}

function updateStudio(key, historyMode = 'push') {
  if (!validStudioKey(key)) return

  renderStudio(key)
  if (historyMode === 'none') return

  const url = new URL(window.location.href)
  const alreadyCurrent = url.searchParams.get('studio') === key
  url.searchParams.set('studio', key)

  if (historyMode === 'replace') {
    window.history.replaceState({ studio: key }, '', url)
  } else if (!alreadyCurrent) {
    window.history.pushState({ studio: key }, '', url)
  }
}

studioOptions.forEach((option) => {
  option.addEventListener('click', () => updateStudio(option.dataset.studio))
})

preferredStudio.addEventListener('change', () => updateStudio(preferredStudio.value))

window.addEventListener('popstate', () => {
  const key = new URL(window.location.href).searchParams.get('studio')
  renderStudio(validStudioKey(key) ? key : 'focus')
})

renderStudio(selectedStudio)

const menuToggle = document.querySelector('.menu-toggle')
const siteNav = document.querySelector('.site-nav')

function closeMenu({ restoreFocus = false } = {}) {
  siteNav.classList.remove('is-open')
  menuToggle.setAttribute('aria-expanded', 'false')
  document.body.classList.remove('menu-open')
  if (restoreFocus) menuToggle.focus()
}

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true'
  siteNav.classList.toggle('is-open', willOpen)
  menuToggle.setAttribute('aria-expanded', String(willOpen))
  document.body.classList.toggle('menu-open', willOpen)
})

document.querySelectorAll('.site-nav a').forEach((link) => {
  link.addEventListener('click', () => closeMenu())
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
    event.preventDefault()
    closeMenu({ restoreFocus: true })
  }
})

window.addEventListener('resize', () => {
  if (window.innerWidth > 800) closeMenu()
})

const faqButtons = [...document.querySelectorAll('.faq-item button')]
faqButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!expanded))
    document.querySelector(`#${button.getAttribute('aria-controls')}`).hidden = expanded
  })
})

const dialog = document.querySelector('#enquiry-dialog')
const enquiryForm = document.querySelector('#enquiry-form')
const success = document.querySelector('.enquiry-success')
const openButtons = [...document.querySelectorAll('[data-open-enquiry]')]
const closeButtons = [document.querySelector('.dialog-close'), document.querySelector('.dialog-success-close')]
let enquiryOpener = null

function openEnquiry(opener) {
  enquiryOpener = opener
  closeMenu()
  renderStudio(selectedStudio)
  enquiryForm.hidden = false
  success.hidden = true
  dialog.showModal()
  window.requestAnimationFrame(() => document.querySelector('#name').focus())
}

function closeEnquiry() {
  if (!dialog.open) return
  dialog.close()
  enquiryOpener?.focus()
}

openButtons.forEach((button) => {
  button.addEventListener('click', () => openEnquiry(button))
})
closeButtons.forEach((button) => button.addEventListener('click', closeEnquiry))

dialog.addEventListener('cancel', (event) => {
  event.preventDefault()
  closeEnquiry()
})

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return
  const bounds = dialog.getBoundingClientRect()
  const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom
  if (outside) closeEnquiry()
})

dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return
  const focusable = [...dialog.querySelectorAll('button:not([hidden]), input:not([hidden]), select:not([hidden]), textarea:not([hidden]), a[href]:not([hidden])')]
    .filter((element) => !element.disabled && element.offsetParent !== null)
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

const fields = {
  name: document.querySelector('#name'),
  email: document.querySelector('#email'),
  postcode: document.querySelector('#postcode'),
  preferredStudio,
  intendedUse: document.querySelector('#intended-use'),
  projectNote: document.querySelector('#project-note')
}

const errors = {
  name: document.querySelector('#name-error'),
  email: document.querySelector('#email-error'),
  postcode: document.querySelector('#postcode-error'),
  preferredStudio: document.querySelector('#preferred-studio-error'),
  intendedUse: document.querySelector('#intended-use-error'),
  projectNote: document.querySelector('#project-note-error')
}

function getFieldError(key, field) {
  const value = field.value.trim()
  if (!value) return key === 'preferredStudio' ? 'Choose a preferred studio.' : 'This field is required.'
  if (key === 'email' && !field.validity.valid) return 'Enter a valid email address.'
  if (key === 'postcode' && !/^\d{4}$/.test(value)) return 'Enter a four-digit postcode.'
  if (key === 'projectNote' && value.length < 30) return 'Add a project note of at least 30 characters.'
  return ''
}

function validateField(key) {
  const field = fields[key]
  const message = getFieldError(key, field)
  errors[key].textContent = message
  if (message) {
    field.setAttribute('aria-invalid', 'true')
  } else {
    field.removeAttribute('aria-invalid')
  }
  return !message
}

Object.entries(fields).forEach(([key, field]) => {
  const eventName = field.tagName === 'SELECT' ? 'change' : 'input'
  field.addEventListener(eventName, () => {
    if (field.getAttribute('aria-invalid') === 'true') validateField(key)
  })
  field.addEventListener('blur', () => {
    if (field.value) validateField(key)
  })
})

const noteCount = document.querySelector('#note-count')
fields.projectNote.addEventListener('input', () => {
  noteCount.textContent = fields.projectNote.value.length
})

enquiryForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const invalidKey = Object.keys(fields).find((key) => !validateField(key))

  if (invalidKey) {
    Object.keys(fields).forEach(validateField)
    fields[invalidKey].focus()
    return
  }

  enquiryForm.hidden = true
  success.hidden = false
  success.focus()
})
