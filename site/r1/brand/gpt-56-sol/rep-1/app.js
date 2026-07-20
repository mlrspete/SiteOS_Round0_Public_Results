const studios = {
  focus: { name: 'Focus 12', use: 'focused-work' },
  field: { name: 'Field 18', use: 'work-make' },
  hearth: { name: 'Hearth 24', use: 'host-retreat' },
}

const studioTabs = [...document.querySelectorAll('[data-studio]')]
const studioPanels = [...document.querySelectorAll('[data-panel]')]
const preferredStudio = document.querySelector('#preferred-studio')
const intendedUse = document.querySelector('#intended-use')
const selectionStatus = document.querySelector('[data-testid="studio-selection"]')

function studioFromUrl() {
  const value = new URL(window.location.href).searchParams.get('studio')
  return Object.hasOwn(studios, value) ? value : 'focus'
}

function renderStudio(key) {
  studioTabs.forEach((tab) => {
    const selected = tab.dataset.studio === key
    tab.setAttribute('aria-pressed', String(selected))
    tab.classList.toggle('is-selected', selected)
  })

  studioPanels.forEach((panel) => {
    const selected = panel.dataset.panel === key
    panel.hidden = !selected
    panel.classList.toggle('is-selected', selected)
  })

  preferredStudio.value = key
  selectionStatus.textContent = `Selected: ${studios[key].name}`
}

function setStudio(key, historyMode = 'push') {
  if (!Object.hasOwn(studios, key)) key = 'focus'
  const url = new URL(window.location.href)
  url.searchParams.set('studio', key)

  if (historyMode === 'replace') {
    window.history.replaceState({ studio: key }, '', url)
  } else if (studioFromUrl() !== key) {
    window.history.pushState({ studio: key }, '', url)
  }

  renderStudio(key)
}

const initialUrl = new URL(window.location.href)
const initialStudio = studioFromUrl()
if (initialUrl.searchParams.get('studio') !== initialStudio) {
  setStudio(initialStudio, 'replace')
} else {
  renderStudio(initialStudio)
}

studioTabs.forEach((tab) => {
  tab.addEventListener('click', () => setStudio(tab.dataset.studio))
})

window.addEventListener('popstate', () => renderStudio(studioFromUrl()))

preferredStudio.addEventListener('change', () => {
  setStudio(preferredStudio.value)
  intendedUse.value = studios[preferredStudio.value].use
})

const fixture = new URL(window.location.href).searchParams.get('fixture')
if (fixture === 'long-copy') {
  const detail = document.querySelector('[data-focus-detail]')
  detail.textContent = `${detail.textContent} ${detail.textContent}`
}

const menuButton = document.querySelector('[data-testid="mobile-menu-toggle"]')
const siteNav = document.querySelector('#site-nav')

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false')
  document.body.classList.remove('menu-open')
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true'
  menuButton.setAttribute('aria-expanded', String(!open))
  document.body.classList.toggle('menu-open', !open)
})

siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a, .mobile-nav-action')) closeMenu()
})

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    closeMenu()
    menuButton.focus()
  }
})

document.querySelectorAll('.faq-item button').forEach((button) => {
  button.addEventListener('click', () => {
    const answer = document.querySelector(`#${button.getAttribute('aria-controls')}`)
    const expanded = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!expanded))
    answer.hidden = expanded
  })
})

const dialog = document.querySelector('#enquiry-dialog')
const dialogClose = dialog.querySelector('.dialog-close')
const successClose = dialog.querySelector('.success-close')
const form = dialog.querySelector('.enquiry-form')
const success = dialog.querySelector('.enquiry-success')
let returnFocus = null

function focusableInDialog() {
  return [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.closest('[hidden]'))
}

function openEnquiry(trigger, key) {
  if (key) setStudio(key)
  returnFocus = trigger.classList.contains('mobile-nav-action') ? menuButton : trigger
  preferredStudio.value = studioFromUrl()
  if (key) intendedUse.value = studios[key].use
  form.hidden = false
  success.hidden = true

  if (typeof dialog.showModal === 'function') {
    dialog.showModal()
  } else {
    dialog.setAttribute('open', '')
    dialog.setAttribute('aria-modal', 'true')
  }
  document.body.classList.add('dialog-open')
  window.requestAnimationFrame(() => dialog.querySelector('#name').focus())
}

function closeEnquiry() {
  if (typeof dialog.close === 'function') {
    dialog.close()
  } else {
    dialog.removeAttribute('open')
    document.body.classList.remove('dialog-open')
    returnFocus?.focus()
  }
}

document.querySelectorAll('.enquiry-open').forEach((button) => {
  button.addEventListener('click', () => openEnquiry(button))
})

document.querySelectorAll('[data-choose]').forEach((button) => {
  button.addEventListener('click', () => openEnquiry(button, button.dataset.choose))
})

dialogClose.addEventListener('click', closeEnquiry)
successClose.addEventListener('click', closeEnquiry)

dialog.addEventListener('cancel', (event) => {
  event.preventDefault()
  closeEnquiry()
})

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open')
  returnFocus?.focus()
})

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeEnquiry()
})

dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return
  const focusable = focusableInDialog()
  const first = focusable[0]
  const last = focusable.at(-1)

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

const errorMessages = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  postcode: 'Enter your postcode.',
  preferredStudio: 'Choose a preferred studio.',
  intendedUse: 'Choose the intended use.',
  projectNote: 'Add a project note of at least 30 characters.',
}

function setFieldError(field) {
  const error = document.querySelector(`#${field.id}-error`)
  const invalid = !field.validity.valid
  field.setAttribute('aria-invalid', String(invalid))
  error.textContent = invalid ? errorMessages[field.name] : ''
  return invalid
}

const fields = [...form.querySelectorAll('input, select, textarea')]
fields.forEach((field) => {
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') setFieldError(field)
  })
  field.addEventListener('change', () => {
    if (field.getAttribute('aria-invalid') === 'true') setFieldError(field)
  })
})

form.addEventListener('submit', (event) => {
  event.preventDefault()
  let firstInvalid = null

  fields.forEach((field) => {
    if (setFieldError(field) && !firstInvalid) firstInvalid = field
  })

  if (firstInvalid) {
    firstInvalid.focus()
    return
  }

  form.hidden = true
  success.hidden = false
  success.focus()
})

const revealItems = document.querySelectorAll('.reveal')
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.12 })
  revealItems.forEach((item) => observer.observe(item))
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'))
}
