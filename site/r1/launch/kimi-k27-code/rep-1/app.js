(function () {
  'use strict'

  function init () {
    const MODES = {
      focus: {
        number: '01',
        name: 'Focus',
        color: 'Clear neutral light',
        copy: 'The inner ring angles toward the work surface while the outer field lowers, keeping contrast where the task needs it.'
      },
      drift: {
        number: '02',
        name: 'Drift',
        color: 'Warm low-intensity light',
        copy: 'Both rings settle into a wider, quieter field designed for reading, sketching and the last hour of the working day.'
      },
      signal: {
        number: '03',
        name: 'Signal',
        color: 'Saturated directional colour',
        copy: 'A restrained colour layer marks a timer, transition or notification without adding another screen to the desk.'
      }
    }

    const body = document.body
    const reduceMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointerMQ = window.matchMedia('(pointer: coarse)')

    const prefersReducedMotion = reduceMotionMQ.matches
    const isCoarsePointer = coarsePointerMQ.matches

    if (prefersReducedMotion) {
      body.classList.add('reduce-motion')
    }
    if (isCoarsePointer) {
      body.classList.add('coarse-pointer')
    }

    const initialParams = new URLSearchParams(window.location.search)
    const forceFallback = initialParams.get('render') === 'fallback'
    if (forceFallback) {
      body.classList.add('force-fallback')
    }

    // If the browser cannot support the enhanced stage, switch to the static poster.
    function supportsEnhancedStage () {
      const el = document.createElement('div')
      return 'transform' in el.style && 'perspective' in el.style
    }

    if (!forceFallback && !supportsEnhancedStage()) {
      body.classList.add('force-fallback')
    }

    // ── Mobile menu ───────────────────────────────────────────────────────────
    const menuToggle = document.querySelector('.menu-toggle')
    const siteNav = document.querySelector('.site-nav')

    if (menuToggle && siteNav) {
      function closeMenu () {
        menuToggle.setAttribute('aria-expanded', 'false')
        siteNav.classList.remove('is-open')
      }

      function openMenu () {
        menuToggle.setAttribute('aria-expanded', 'true')
        siteNav.classList.add('is-open')
      }

      menuToggle.addEventListener('click', () => {
        if (siteNav.classList.contains('is-open')) {
          closeMenu()
        } else {
          openMenu()
        }
      })

      siteNav.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
          closeMenu()
        }
      })

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu()
      })
    }

    // ── Lighting modes ────────────────────────────────────────────────────────
    const modeButtons = document.querySelectorAll('[data-testid="mode-controls"] [data-mode]')
    const modeNumber = document.getElementById('mode-number')
    const modeName = document.getElementById('mode-name')
    const modeColor = document.getElementById('mode-color')
    const modeCopy = document.getElementById('mode-copy')
    const forceFallbackRef = { value: forceFallback }

    function applyMode (mode, updateHistory) {
      const settings = MODES[mode] || MODES.focus

      body.dataset.mode = mode

      if (modeNumber) modeNumber.textContent = settings.number
      if (modeName) modeName.textContent = settings.name
      if (modeColor) modeColor.textContent = settings.color
      if (modeCopy) modeCopy.textContent = settings.copy

      modeButtons.forEach((button) => {
        const active = button.dataset.mode === mode
        button.setAttribute('aria-pressed', String(active))
        button.classList.toggle('is-active', active)
      })

      if (updateHistory) {
        const url = new URL(window.location.href)
        url.searchParams.set('mode', mode)
        if (forceFallbackRef.value) {
          url.searchParams.set('render', 'fallback')
        } else {
          url.searchParams.delete('render')
        }
        window.history.pushState({ mode }, '', url)
      }
    }

    const initialMode = MODES[initialParams.get('mode')] ? initialParams.get('mode') : 'focus'
    applyMode(initialMode, false)

    modeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        applyMode(button.dataset.mode, true)
        button.focus()
      })
    })

    window.addEventListener('popstate', () => {
      const fromURL = new URLSearchParams(window.location.search).get('mode')
      applyMode(MODES[fromURL] ? fromURL : 'focus', false)
    })

    // ── Scroll story ───────────────────────────────────────────────────────────
    const stages = document.querySelectorAll('[data-testid="product-stage"]')
    const chapters = document.querySelectorAll('.chapter[data-chapter]')

    if (chapters.length && stages.length) {
      const chapterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const chapter = entry.target.dataset.chapter
              stages.forEach((stage) => {
                stage.dataset.chapter = chapter
              })
            }
          })
        },
        { root: null, rootMargin: '-45% 0px -45% 0px', threshold: 0 }
      )

      chapters.forEach((chapter) => chapterObserver.observe(chapter))

      const firstChapter = chapters[0].dataset.chapter || 'form'
      stages.forEach((stage) => {
        if (!stage.dataset.chapter) stage.dataset.chapter = firstChapter
      })
    }

    // ── Pause continuous animation when the tab is hidden ─────────────────────
    if (!prefersReducedMotion) {
      document.addEventListener('visibilitychange', () => {
        stages.forEach((stage) => {
          stage.classList.toggle('is-paused', document.hidden)
        })
      })
    }

    // ── Registration form ───────────────────────────────────────────────────
    const form = document.querySelector('[data-testid="register-form"]')
    const success = document.querySelector('[data-testid="register-success"]')

    if (form) {
      const emailField = form.querySelector('#reg-email')?.closest('.field')
      const finishRadios = form.querySelectorAll('input[name="finish"]')
      const finishField = finishRadios[0]?.closest('.field')
      const consentField = form.querySelector('#reg-consent')?.closest('.field')

      function showFieldError (field, show) {
        if (field) field.classList.toggle('is-invalid', show)
      }

      function validateEmail (value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '')
      }

      form.addEventListener('submit', (event) => {
        event.preventDefault()

        const formData = new FormData(form)
        const email = String(formData.get('email') || '').trim()
        const finish = formData.get('finish')
        const consent = formData.get('consent') === 'on'

        let valid = true
        showFieldError(emailField, !validateEmail(email))
        showFieldError(finishField, !finish)
        showFieldError(consentField, !consent)

        if (!validateEmail(email)) valid = false
        if (!finish) valid = false
        if (!consent) valid = false

        if (!valid) {
          const firstError = form.querySelector('.is-invalid')
          if (firstError) {
            const invalidInput = firstError.querySelector('input, button')
            if (invalidInput) invalidInput.focus()
          }
          return
        }

        form.hidden = true
        if (success) {
          success.hidden = false
          success.setAttribute('tabindex', '-1')
          success.focus()
        }
      })

      form.addEventListener('input', (event) => {
        const target = event.target
        if (target.matches('#reg-email')) {
          showFieldError(emailField, !validateEmail(target.value.trim()))
        }
        if (target.matches('input[name="finish"]')) {
          showFieldError(finishField, false)
        }
        if (target.matches('#reg-consent')) {
          showFieldError(consentField, !target.checked)
        }
      })
    }

    // ── Optional subtle cursor glow (disabled for reduced motion / coarse) ─────
    if (!prefersReducedMotion && !isCoarsePointer && !forceFallbackRef.value) {
      const cursorGlow = document.createElement('div')
      cursorGlow.className = 'cursor-glow'
      cursorGlow.setAttribute('aria-hidden', 'true')
      body.appendChild(cursorGlow)

      let targetX = 0
      let targetY = 0
      let currentX = 0
      let currentY = 0
      let raf = null
      let active = false

      function updateCursorGlow () {
        if (!cursorGlow.isConnected) return
        currentX += (targetX - currentX) * 0.08
        currentY += (targetY - currentY) * 0.08
        cursorGlow.style.transform = `translate(${currentX}px, ${currentY}px)`
        if (active || Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
          raf = requestAnimationFrame(updateCursorGlow)
        } else {
          raf = null
        }
      }

      document.addEventListener('mousemove', (event) => {
        targetX = event.clientX
        targetY = event.clientY
        if (!active) {
          active = true
          if (!raf) raf = requestAnimationFrame(updateCursorGlow)
        }
      }, { passive: true })

      document.addEventListener('mouseleave', () => {
        active = false
      })
    }
  }

  try {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init)
    } else {
      init()
    }
  } catch (err) {
    document.body.classList.add('force-fallback')
    // eslint-disable-next-line no-console
    console.error('ORBIT/01 enhanced stage failed; fallback activated.', err)
  }
})()
