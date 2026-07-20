const STUDIOS = ['focus', 'field', 'hearth']

const state = {
  selected: null,
  dialogOpen: false,
  initialFocus: null,
  lastFocus: null,
}

//ensure these IDs/refs exist or no-op
function $(selector, scope = document) {
  return scope.querySelector(selector)
}

function $$(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector))
}

// --- URL handling ---------------------------------------------------------
function readStudioFromURL() {
  const params = new URLSearchParams(window.location.search)
  const value = params.get('studio')
  if (STUDIOS.includes(value)) return value
  return null
}

function writeStudioToURL(studio) {
  const url = new URL(window.location)
  if (studio && STUDIOS.includes(studio)) {
    url.searchParams.set('studio', studio)
  } else {
    url.searchParams.delete('studio')
  }
  window.history.pushState({ studio }, '', url)
}

function replaceStudioURL(studio) {
  const url = new URL(window.location)
  if (studio && STUDIOS.includes(studio)) {
    url.searchParams.set('studio', studio)
  } else {
    url.searchParams.delete('studio')
  }
  window.history.replaceState({ studio }, '', url)
}

// --- Selection ------------------------------------------------------------
function selectStudio(studio, { pushState = true, scroll = false } = {}) {
  const valid = STUDIOS.includes(studio) ? studio : null
  state.selected = valid

  // buttons
  $$('.model-button').forEach(btn => {
    const isActive = btn.dataset.studio === valid
    btn.setAttribute('aria-pressed', String(isActive))
    btn.classList.toggle('is-active', isActive)
  })

  // panels
  const panels = $('#studio-selection')
  if (panels) {
    panels.dataset.selected = valid || ''
    $$('.studio-panel', panels).forEach(panel => {
      panel.hidden = panel.dataset.studio !== valid
    })
    if (valid) {
      const active = $(`.studio-panel[data-studio="${valid}"]`, panels)
      if (active) {
        $('.panel-placeholder', panels)?.setAttribute('hidden', '')
        active.hidden = false
      }
    } else {
      $('.panel-placeholder', panels)?.removeAttribute('hidden')
    }
  }

  // form selects
  const select = $('#preferred-studio')
  if (select && valid) select.value = valid

  // URL
  if (pushState && valid) writeStudioToURL(valid)
  else if (pushState && !valid) writeStudioToURL(null)

  if (scroll && valid) {
    const target = $('#studio-selection')
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// --- Mobile menu ----------------------------------------------------------
function initMobileMenu() {
  const toggle = $('#mobile-menu-toggle')
  const nav = $('#primary-menu')
  if (!toggle || !nav) return

  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open')
    nav.classList.toggle('is-open', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    document.body.style.overflow = open ? 'hidden' : ''
  })

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open')
      toggle.setAttribute('aria-expanded', 'false')
      toggle.setAttribute('aria-label', 'Open menu')
      document.body.style.overflow = ''
    })
  })
}

// --- FAQs -----------------------------------------------------------------
function initFAQs() {
  $$('.faq-button').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('aria-controls')
      const panel = $(`#${id}`)
      const expanded = btn.getAttribute('aria-expanded') === 'true'
      btn.setAttribute('aria-expanded', String(!expanded))
      panel.hidden = expanded
    })
  })
}

// --- Dialog ---------------------------------------------------------------
function initDialog() {
  const dialog = $('#enquiry-dialog')
  const closeButtons = $$('[data-close]', dialog)
  const form = $('#enquiry-form')
  const success = $('#enquiry-success')

  function closeDialog() {
    state.dialogOpen = false
    dialog.classList.remove('is-open')
    setTimeout(() => {
      dialog.hidden = true
      document.body.style.overflow = ''
      if (state.initialFocus && state.initialFocus.focus) {
        state.initialFocus.focus()
      }
    }, 220)
  }

  closeButtons.forEach(btn => btn.addEventListener('click', closeDialog))

  dialog.addEventListener('click', e => {
    if (e.target.classList.contains('dialog__scrim')) closeDialog()
  })

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeDialog()
    }
    if (e.key === 'Tab') {
      const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dialog)
        .filter(el => el.offsetParent !== null)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  })

  // Form validation
  form?.addEventListener('submit', e => {
    e.preventDefault()
    let valid = true

    const fields = [
      { id: 'name', validate: v => v.trim().length > 0 },
      { id: 'email', validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { id: 'postcode', validate: v => /^\d{4}$/.test(v.trim()) },
      { id: 'preferred-studio', validate: v => STUDIOS.includes(v) },
      { id: 'intended-use', validate: v => v.trim().length > 0 },
      { id: 'project-note', validate: v => v.trim().length >= 30 },
    ]

    fields.forEach(({ id, validate }) => {
      const input = $(`#${id}`)
      const errorEl = $(`#${id}-error`)
      if (!input) return
      const ok = validate(input.value)
      input.setAttribute('aria-invalid', String(!ok))
      if (errorEl) {
        errorEl.textContent = ok ? '' : errorMessage(id)
      }
      if (!ok) valid = false
    })

    if (!valid) {
      const firstInvalid = $('input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]', form)
      firstInvalid?.focus()
      return
    }

    form.hidden = true
    success.hidden = false
    $('#enquiry-title').textContent = 'Enquiry received'
    const doneBtn = $('button', success)
    if (doneBtn) doneBtn.focus()
  })

  function errorMessage(id) {
    const map = {
      name: 'Please enter your name.',
      email: 'Please enter a valid email address.',
      postcode: 'Please enter a four-digit postcode.',
      'preferred-studio': 'Please select a preferred studio.',
      'intended-use': 'Please describe the intended use.',
      'project-note': 'Please write a project note of at least 30 characters.',
    }
    return map[id] || 'This field is required.'
  }

  // Clear error on input
  $$('input, select, textarea', form).forEach(input => {
    input.addEventListener('input', () => {
      input.setAttribute('aria-invalid', 'false')
      const errorEl = $(`#${input.id}-error`)
      if (errorEl) errorEl.textContent = ''
    })
  })
}

// --- Missing asset fallback ---------------------------------------------
function initMissingFallback() {
  const img = $('#hearth-interior img')
  if (!img) return
  img.onerror = () => {
    img.setAttribute('src', '')
    img.alt = ''
  }
  // Trigger error if the browser hasn't loaded it successfully
  if (!img.complete || img.naturalWidth === 0) {
    // Browsers may have already fired onerror; setting an empty src ensures fallback styling
    if (img.complete && img.naturalWidth === 0) {
      img.setAttribute('src', '')
      img.alt = ''
    }
  }
}

// --- Reveal on scroll ----------------------------------------------------
function initReveal() {
  if (!window.IntersectionObserver) {
    $$('.reveal').forEach(el => el.classList.add('is-visible'))
    return
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
  $$('.reveal').forEach(el => observer.observe(el))
}

// --- History -------------------------------------------------------------
function initHistory() {
  window.addEventListener('popstate', (e) => {
    const studio = new URLSearchParams(window.location.search).get('studio')
    if (STUDIOS.includes(studio)) {
      selectStudio(studio, { pushState: false })
    } else {
      selectStudio(null, { pushState: false })
    }
  })
}

// --- Choose buttons ------------------------------------------------------
function initChooseButtons() {
  $$('.choose-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const studio = btn.dataset.choose
      selectStudio(studio, { pushState: true })
      openEnquiryDialog(btn)
    })
  })
}

function openEnquiryDialog(sourceButton = null) {
  const dialog = $('#enquiry-dialog')
  const form = $('#enquiry-form')
  const success = $('#enquiry-success')
  form.hidden = false
  success.hidden = true
  $('#enquiry-title').textContent = 'Plan your studio'

  state.dialogOpen = true
  state.initialFocus = sourceButton || document.activeElement
  dialog.hidden = false
  requestAnimationFrame(() => dialog.classList.add('is-open'))
  document.body.style.overflow = 'hidden'
  $('#name', dialog)?.focus()
}

// Attach global delegate listener for enquiry open buttons in case they appear later
function initEnquiryOpeners() {
  document.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-testid="studio-enquiry-open"]')
    if (!openBtn || openBtn.closest('#enquiry-dialog')) return
    e.preventDefault()
    openEnquiryDialog(openBtn)
  })
}

// --- CTA -> enquiry handoff via open buttons already handled ---------------

function init() {
  initMobileMenu()
  initFAQs()
  initDialog()
  initEnquiryOpeners()
  initMissingFallback()
  initReveal()
  initHistory()
  initChooseButtons()

  // Model rail buttons
  $$('.model-button').forEach(btn => {
    btn.addEventListener('click', () => {
      selectStudio(btn.dataset.studio, { pushState: true })
    })
  })

  // Direct load
  const fromURL = readStudioFromURL()
  if (fromURL) {
    replaceStudioURL(fromURL)
    selectStudio(fromURL, { pushState: false })
  } else {
    replaceStudioURL(null)
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
