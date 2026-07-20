/* ORBIT/01 launch behaviours */

(function () {
  'use strict';

  const root = document.documentElement;
  const qs = new URLSearchParams(location.search);

  const state = {
    mode: 'focus',
    fallback: qs.get('render') === 'fallback',
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarse: matchMedia('(pointer: coarse)').matches,
    chapter: 'form'
  };

  const modeMap = {
    focus: {
      label: 'Focus',
      ring: '#bfe0ff',
      glow: 'rgba(162, 206, 255, 0.55)'
    },
    drift: {
      label: 'Drift',
      ring: '#ffd4a3',
      glow: 'rgba(255, 199, 139, 0.55)'
    },
    signal: {
      label: 'Signal',
      ring: '#ff5c8a',
      glow: 'rgba(255, 92, 138, 0.55)'
    }
  };

  /* ---- Mode state, URL, history ---- */

  function getModeFromURL() {
    const m = new URLSearchParams(location.search).get('mode');
    return modeMap[m] ? m : 'focus';
  }

  function setMode(mode, push = true) {
    if (!modeMap[mode]) mode = 'focus';
    state.mode = mode;
    root.setAttribute('data-mode', mode);

    // Buttons
    document.querySelectorAll('[data-testid^="mode-"][data-mode]').forEach(btn => {
      const active = btn.dataset.mode === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });

    // Descriptions
    document.querySelectorAll('[data-mode-desc]').forEach(desc => {
      desc.classList.toggle('is-active', desc.dataset.modeDesc === mode);
    });

    // State cue
    const stateText = document.getElementById('mode-state-text');
    if (stateText) stateText.textContent = modeMap[mode].label;

    markCanvasDirty();

    if (push) {
      const params = new URLSearchParams(location.search);
      params.set('mode', mode);
      const url = `${location.pathname}?${params.toString()}${location.hash}`;
      if (url !== `${location.pathname}${location.search}${location.hash}`) {
        history.pushState({ mode }, '', url);
      }
    }
  }

  window.addEventListener('popstate', (e) => {
    setMode(getModeFromURL(), false);
  });

  document.querySelectorAll('[data-testid^="mode-"][data-mode]').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  /* ---- Scroll story chapters ---- */

  const storyStage = document.getElementById('story-stage');
  const chapters = document.querySelectorAll('.story-chapters .chapter[data-chapter]');

  function setChapter(chapter) {
    if (!chapter || state.chapter === chapter) return;
    state.chapter = chapter;
    if (storyStage) storyStage.setAttribute('data-chapter', chapter);
    markCanvasDirty();
  }

  function initObserver() {
    if (!('IntersectionObserver' in window) || !storyStage || chapters.length === 0) {
      setChapter('form');
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
          setChapter(entry.target.dataset.chapter);
        }
      });
    }, { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-20% 0px -20% 0px' });

    chapters.forEach(ch => observer.observe(ch));
  }

  /* ---- Navigation / mobile menu ---- */

  const nav = document.querySelector('.main-nav');
  const menuToggle = document.getElementById('menu-toggle');

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('nav-is-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const opening = !nav.classList.contains('nav-is-open');
      nav.classList.toggle('nav-is-open', opening);
      menuToggle.setAttribute('aria-expanded', String(opening));
    });

    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && nav.classList.contains('nav-is-open')) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---- Registration dialog ---- */

  const dialog = document.getElementById('register-dialog');
  const form = document.getElementById('register-form');
  const success = document.getElementById('register-success');

  function openDialog() {
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    // reset view on reopen
    if (form) {
      form.hidden = false;
      form.reset();
      clearErrors();
    }
    if (success) success.hidden = true;
  }

  function closeDialog() {
    if (dialog && dialog.open) dialog.close();
  }

  document.querySelectorAll('[data-opens-dialog="true"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
      openDialog();
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach(btn => {
    btn.addEventListener('click', closeDialog);
  });

  function showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
  }

  function clearErrors() {
    document.querySelectorAll('.error').forEach(el => {
      el.textContent = '';
      el.classList.remove('is-visible');
    });
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();
      let ok = true;
      const data = new FormData(form);
      const email = String(data.get('email') || '').trim();
      const finish = data.get('finish');
      const consent = form.elements.consent ? form.elements.consent.checked : false;

      if (!email) {
        showError('email-error', 'Please enter your email address.');
        ok = false;
      } else if (!validateEmail(email)) {
        showError('email-error', 'Please enter a valid email address.');
        ok = false;
      }

      if (!finish) {
        showError('finish-error', 'Please choose a finish.');
        ok = false;
      }

      if (!consent) {
        showError('consent-error', 'Please agree to receive concept updates.');
        ok = false;
      }

      if (!ok) {
        const firstError = form.querySelector('.error.is-visible');
        if (firstError) {
          const field = firstError.closest('.field, fieldset');
          if (field) field.querySelector('input, button')?.focus();
        }
        return;
      }

      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    });
  }

  /* ---- Lazy enhanced canvas stage ---- */

  let canvas, ctx;
  let canvasDirty = true;
  let canvasReady = false;
  let rafId = null;

  function markCanvasDirty() {
    canvasDirty = true;
  }

  function addEnhancedCanvasStyles() {
    if (document.getElementById('enhanced-canvas-styles')) return;
    const style = document.createElement('style');
    style.id = 'enhanced-canvas-styles';
    style.textContent = `
      .enhanced-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        opacity: 0.92;
      }
    `;
    document.head.appendChild(style);
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvasDirty = true;
  }

  function drawCanvas(time) {
    if (!canvas || !ctx) return;
    if (document.hidden) { rafId = requestAnimationFrame(drawCanvas); return; }

    if (!canvasDirty) {
      rafId = requestAnimationFrame(drawCanvas);
      return;
    }

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const minDim = Math.min(w, h);

    ctx.clearRect(0, 0, w, h);

    const spec = modeMap[state.mode];
    const pulse = state.reducedMotion ? 0 : (Math.sin((time || 0) * 0.0015) * 0.06 + 0.94);
    const alpha = state.reducedMotion ? 1 : pulse;

    function drawRing(cx, cy, rx, ry, colour, glow, width) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 36 * alpha;
      ctx.globalAlpha = alpha;
      ctx.stroke();
      ctx.restore();
    }

    const cx = w / 2;
    const cy = h * 0.53;
    const scale = minDim / 420;

    let outerRx = 140 * scale;
    let outerRy = 132 * scale;
    let innerRx = 82 * scale;
    let innerRy = 76 * scale;

    if (state.chapter === 'form') {
      outerRx = 126 * scale; outerRy = 128 * scale;
      innerRx = 78 * scale; innerRy = 92 * scale;
    } else if (state.chapter === 'light') {
      outerRx = 148 * scale; outerRy = 118 * scale;
      innerRx = 90 * scale; innerRy = 64 * scale;
    } else {
      outerRx = 134 * scale; outerRy = 130 * scale;
      innerRx = 84 * scale; innerRy = 80 * scale;
    }

    // Base glow
    const grad = ctx.createRadialGradient(cx, cy, outerRx * 0.3, cx, cy, outerRx * 1.4);
    grad.addColorStop(0, spec.glow.replace(/[^,]+(?=\))/, String(state.mode === 'drift' ? 0.10 : 0.06)));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    drawRing(cx, cy, outerRx, outerRy, spec.ring, spec.glow, 11 * scale);
    drawRing(cx, cy, innerRx, innerRy, '#ffffff', spec.glow, 13 * scale);

    canvasDirty = false;
    rafId = requestAnimationFrame(drawCanvas);
  }

  function initEnhancedCanvas() {
    if (state.fallback) return;
    if (state.reducedMotion) return; // rely on high-quality CSS/SVG fallback

    try {
      addEnhancedCanvasStyles();
      const frame = document.getElementById('stage-frame');
      if (!frame) return;

      canvas = document.createElement('canvas');
      canvas.className = 'enhanced-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      frame.appendChild(canvas);

      ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('2d context unavailable');

      resizeCanvas();
      canvasReady = true;
      rafId = requestAnimationFrame(drawCanvas);

      window.addEventListener('resize', resizeCanvas);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) markCanvasDirty();
      });
    } catch (err) {
      state.fallback = true;
      if (canvas && canvas.parentElement) canvas.parentElement.removeChild(canvas);
      canvas = null; ctx = null;
      console.warn('Enhanced canvas unavailable; using fallback.', err);
    }
  }

  /* ---- Missing media fallback helper ---- */

  function initMissingMediaFallback() {
    const img = document.querySelector('.context-inner img');
    const container = document.querySelector('.context-inner');
    if (!img || !container) return;
    const markMissing = () => container.classList.add('has-fallback');
    if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) markMissing();
    img.addEventListener('error', markMissing);
  }

  /* ---- Boot ---- */

  function boot() {
    setMode(getModeFromURL(), false);
    initObserver();
    initMissingMediaFallback();

    if (!state.fallback && !state.reducedMotion) {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(initEnhancedCanvas, { timeout: 500 });
      } else {
        setTimeout(initEnhancedCanvas, 50);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
