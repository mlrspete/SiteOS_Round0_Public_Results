import { CHART_LABELS, CHART_VALUES, OWNERS, STATUSES, cloneTickets, createInitialTickets } from './fixtures.js'

document.documentElement.dataset.siteosStarter = 'neutral-web-v1'

const VIEW_MAP = {
  all: 'all',
  unassigned: 'unassigned',
  risk: 'risk',
  waiting: 'waiting',
}

const VIEW_FROM_TAB = {
  all: 'all',
  'needs-owner': 'unassigned',
  'at-risk': 'risk',
  waiting: 'waiting',
}

const TAB_FROM_VIEW = {
  all: 'all',
  unassigned: 'needs-owner',
  risk: 'at-risk',
  waiting: 'waiting',
}

const SORT_VALUES = new Set(['sla', 'newest', 'priority'])
const FIXTURES = new Set(['loading', 'empty', 'error'])
const PRIORITY_RANK = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
const SEARCH_DEBOUNCE_MS = 200

const appRoot = document.getElementById('app')

/** @type {{ tickets: ReturnType<typeof createInitialTickets>, source: ReturnType<typeof createInitialTickets> }} */
const store = {
  source: createInitialTickets(),
  tickets: cloneTickets(createInitialTickets()),
}

let searchTimer = null
let draft = null
let menuOpen = false
let lastFocusEl = null

function parseUrl() {
  const params = new URLSearchParams(window.location.search)
  let view = params.get('view') || 'all'
  if (!VIEW_MAP[view]) view = 'all'
  let sort = params.get('sort') || 'sla'
  if (!SORT_VALUES.has(sort)) sort = 'sla'
  const q = params.get('q') ?? ''
  let fixture = params.get('fixture')
  if (fixture && !FIXTURES.has(fixture)) fixture = null
  const ticket = params.get('ticket')
  return { view, sort, q, fixture, ticket }
}

function buildUrl({ view, sort, q, fixture, ticket }, replace = false) {
  const params = new URLSearchParams()
  if (view && view !== 'all') params.set('view', view)
  if (sort && sort !== 'sla') params.set('sort', sort)
  if (q) params.set('q', q)
  if (fixture) params.set('fixture', fixture)
  if (ticket) params.set('ticket', ticket)
  const qs = params.toString()
  const url = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
  if (replace) history.replaceState(null, '', url)
  else history.pushState(null, '', url)
}

function isUnresolved(t) {
  return t.status !== 'Resolved'
}

function isAtRisk(t) {
  return isUnresolved(t) && t.slaHours <= 2.5
}

function needsOwner(t) {
  return isUnresolved(t) && t.owner === 'Unassigned'
}

function isWaiting(t) {
  return t.status === 'Waiting'
}

function median(values) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) return (sorted[mid - 1] + sorted[mid]) / 2
  return sorted[mid]
}

function formatHours(h) {
  if (h == null) return '—'
  if (Number.isInteger(h)) return `${h}h`
  return `${h.toFixed(1)}h`
}

function deriveMetrics(tickets) {
  const open = tickets.filter(isUnresolved)
  const atRisk = tickets.filter(isAtRisk)
  const unassigned = tickets.filter(needsOwner)
  const med = median(open.map((t) => t.slaHours))
  return {
    open: open.length,
    atRisk: atRisk.length,
    unassigned: unassigned.length,
    medianFirstResponse: med,
  }
}

function filterTickets(tickets, { view, q }) {
  let list = tickets
  if (view === 'unassigned') list = list.filter(needsOwner)
  else if (view === 'risk') list = list.filter(isAtRisk)
  else if (view === 'waiting') list = list.filter(isWaiting)

  const query = q.trim().toLowerCase()
  if (query) {
    list = list.filter((t) => {
      const hay = [t.id, t.subject, ...t.tags].join(' ').toLowerCase()
      return hay.includes(query)
    })
  }
  return list
}

function sortTickets(tickets, sort) {
  const list = [...tickets]
  if (sort === 'newest') {
    list.sort((a, b) => b.id.localeCompare(a.id))
  } else if (sort === 'priority') {
    list.sort((a, b) => {
      const d = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      return d !== 0 ? d : a.slaHours - b.slaHours
    })
  } else {
    list.sort((a, b) => a.slaHours - b.slaHours)
  }
  return list
}

function nowStamp() {
  return 'Tue 14 Jul · benchmark'
}

function monogram(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function priorityClass(p) {
  return `prio-${p.toLowerCase()}`
}

function statusClass(s) {
  return `status-${s.toLowerCase()}`
}

function slaLabel(hours) {
  if (hours <= 2.5) return `${formatHours(hours)} · at risk`
  return formatHours(hours)
}

function getState() {
  return parseUrl()
}

function setSearchQuery(q, { push = true } = {}) {
  const s = parseUrl()
  if (s.q === q) return
  const next = { ...s, q }
  if (push) buildUrl(next, false)
  else buildUrl(next, true)
  render()
}

function updateUrlPartial(partial, { replace = false } = {}) {
  const s = { ...parseUrl(), ...partial }
  buildUrl(s, replace)
  render()
}

function openTicket(id) {
  lastFocusEl = document.activeElement
  draft = null
  updateUrlPartial({ ticket: id })
  queueMicrotask(() => {
    const panel = document.querySelector('[data-testid="ticket-detail"]')
    if (panel) {
      const focusable = panel.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ;(focusable || panel).focus()
    }
  })
}

function closeTicket({ discard = true } = {}) {
  if (discard) draft = null
  const s = parseUrl()
  updateUrlPartial({ ticket: null })
  queueMicrotask(() => {
    if (lastFocusEl && document.contains(lastFocusEl)) lastFocusEl.focus()
    else {
      const row = document.querySelector(`[data-testid="ticket-${s.ticket}"]`)
      if (row) row.focus()
    }
  })
}

function ensureDraft(ticket) {
  if (!draft || draft.id !== ticket.id) {
    draft = {
      id: ticket.id,
      owner: ticket.owner,
      status: ticket.status,
      note: '',
      errors: {},
      success: false,
    }
  }
  return draft
}

function validateDraft(d) {
  const errors = {}
  if (!OWNERS.includes(d.owner)) errors.owner = 'Choose a valid owner.'
  if (!STATUSES.includes(d.status)) errors.status = 'Choose a valid status.'
  if (!d.note || d.note.trim().length < 10) {
    errors.note = 'Handoff note must be at least 10 characters.'
  }
  return errors
}

function saveDraft() {
  const d = draft
  if (!d) return
  const errors = validateDraft(d)
  d.errors = errors
  d.success = false
  if (Object.keys(errors).length) {
    render()
    queueMicrotask(() => {
      const firstKey = Object.keys(errors)[0]
      const el = document.getElementById(`field-${firstKey}`)
      if (el) el.focus()
    })
    return
  }

  const ticket = store.tickets.find((t) => t.id === d.id)
  if (!ticket) return

  ticket.owner = d.owner
  ticket.status = d.status
  const note = d.note.trim()
  ticket.activity = [
    ...ticket.activity,
    `${nowStamp()} · Benchmark · Owner set to ${d.owner}; status set to ${d.status}. Note: ${note}`,
  ]
  d.note = ''
  d.errors = {}
  d.success = true
  draft = { ...d, owner: ticket.owner, status: ticket.status }
  render()
}

function retryQueue() {
  updateUrlPartial({ fixture: null }, { replace: false })
}

function clearFilters() {
  const s = parseUrl()
  buildUrl({ view: 'all', sort: s.sort, q: '', fixture: null, ticket: s.ticket }, false)
  render()
}

function toggleMenu() {
  menuOpen = !menuOpen
  render()
  queueMicrotask(() => {
    const btn = document.querySelector('[data-menu-toggle]')
    if (btn) btn.focus()
  })
}

function renderChart() {
  const max = Math.max(...CHART_VALUES, 1)
  const w = 360
  const h = 140
  const padL = 28
  const padR = 8
  const padT = 12
  const padB = 28
  const innerW = w - padL - padR
  const innerH = h - padT - padB
  const barGap = 8
  const barW = (innerW - barGap * (CHART_VALUES.length - 1)) / CHART_VALUES.length

  const bars = CHART_VALUES.map((v, i) => {
    const bh = (v / max) * innerH
    const x = padL + i * (barW + barGap)
    const y = padT + innerH - bh
    const label = CHART_LABELS[i]
    return `
      <g class="chart-bar-group">
        <rect class="chart-bar" x="${x}" y="${y}" width="${barW}" height="${Math.max(bh, v > 0 ? 2 : 0)}" rx="3"
          data-value="${v}" aria-label="${label}:00 — ${v} ticket${v === 1 ? '' : 's'}"></rect>
        <text class="chart-val" x="${x + barW / 2}" y="${y - 4}" text-anchor="middle">${v}</text>
        <text class="chart-label" x="${x + barW / 2}" y="${h - 8}" text-anchor="middle">${label}</text>
      </g>`
  }).join('')

  const alt = CHART_LABELS.map((l, i) => `${l}:00 — ${CHART_VALUES[i]}`).join('; ')

  return `
    <section class="panel chart-panel" data-testid="sla-chart" aria-labelledby="chart-title">
      <div class="panel-head">
        <h2 id="chart-title">SLA exposure by hour</h2>
        <p class="muted">Tickets whose first-response window expires in each of the next six hours.</p>
      </div>
      <div class="chart-wrap">
        <svg class="sla-chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="chart-title chart-desc">
          <title>SLA exposure by hour</title>
          <desc id="chart-desc">${escapeHtml(alt)}</desc>
          <line class="chart-axis" x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" />
          ${bars}
        </svg>
        <p class="visually-hidden" id="chart-text-alt">SLA exposure by hour: ${escapeHtml(alt)} tickets at risk whose first-response window expires in each hour.</p>
        <table class="chart-data-table">
          <caption class="visually-hidden">SLA exposure counts by hour</caption>
          <thead><tr><th scope="col">Hour</th><th scope="col">Tickets</th></tr></thead>
          <tbody>
            ${CHART_LABELS.map((l, i) => `<tr><th scope="row">${l}:00</th><td>${CHART_VALUES[i]}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>`
}

function renderMetrics(metrics) {
  return `
    <section class="metrics" data-testid="queue-metrics" aria-label="Queue health">
      <article class="metric">
        <p class="metric-label">Open tickets</p>
        <p class="metric-value">${metrics.open}</p>
      </article>
      <article class="metric metric-risk">
        <p class="metric-label">At risk</p>
        <p class="metric-value">${metrics.atRisk}</p>
      </article>
      <article class="metric">
        <p class="metric-label">Unassigned</p>
        <p class="metric-value">${metrics.unassigned}</p>
      </article>
      <article class="metric">
        <p class="metric-label">Median first response</p>
        <p class="metric-value">${formatHours(metrics.medianFirstResponse)}</p>
      </article>
    </section>`
}

function renderFilters(state) {
  const tabs = [
    { id: 'all', label: 'All', view: 'all' },
    { id: 'needs-owner', label: 'Needs owner', view: 'unassigned' },
    { id: 'at-risk', label: 'At risk', view: 'risk' },
    { id: 'waiting', label: 'Waiting', view: 'waiting' },
  ]
  return `
    <div class="filters" data-testid="queue-filters">
      <div class="tabs" role="tablist" aria-label="Queue views">
        ${tabs
          .map(
            (t) => `
          <button type="button" role="tab" class="tab${state.view === t.view ? ' is-active' : ''}"
            aria-selected="${state.view === t.view}"
            data-view="${t.view}" id="tab-${t.id}">
            ${t.label}
          </button>`,
          )
          .join('')}
      </div>
      <div class="filter-controls">
        <label class="field search-field">
          <span class="field-label">Search tickets</span>
          <input data-testid="queue-search" type="search" name="q" id="queue-search"
            value="${escapeHtml(state.q)}" placeholder="ID, subject, or tag" autocomplete="off" />
        </label>
        <label class="field sort-field">
          <span class="field-label">Sort queue</span>
          <select data-testid="queue-sort" id="queue-sort" name="sort">
            <option value="sla"${state.sort === 'sla' ? ' selected' : ''}>SLA first</option>
            <option value="newest"${state.sort === 'newest' ? ' selected' : ''}>Newest</option>
            <option value="priority"${state.sort === 'priority' ? ' selected' : ''}>Priority</option>
          </select>
        </label>
      </div>
    </div>`
}

function renderTicketRow(t, selected) {
  const risk = isAtRisk(t)
  return `
    <tr class="ticket-row${selected ? ' is-selected' : ''}${risk ? ' is-risk' : ''}" data-ticket-id="${t.id}">
      <td class="col-id">
        <button type="button" class="ticket-open ticket-open-desktop"
          aria-label="Open ticket ${t.id}: ${escapeHtml(t.subject)}"
          data-open-ticket="${t.id}" data-ticket-ref="${t.id}">
          ${t.id}
        </button>
      </td>
      <td class="col-subject">
        <button type="button" class="ticket-open subject-btn" data-open-ticket="${t.id}">
          <span class="subject-text">${escapeHtml(t.subject)}</span>
          <span class="tag-row">
            ${t.tags.map((tag) => `<span class="tag" title="${escapeHtml(tag)}">${escapeHtml(tag)}</span>`).join('')}
          </span>
        </button>
      </td>
      <td class="col-priority">
        <span class="pill ${priorityClass(t.priority)}" data-priority="${t.priority}">
          <span class="pill-mark" aria-hidden="true"></span>${t.priority}
        </span>
      </td>
      <td class="col-status">
        <span class="pill ${statusClass(t.status)}" data-status="${t.status}">
          <span class="pill-mark" aria-hidden="true"></span>${t.status}
        </span>
      </td>
      <td class="col-owner">${escapeHtml(t.owner)}</td>
      <td class="col-sla"><span class="${risk ? 'sla-risk' : ''}">${escapeHtml(slaLabel(t.slaHours))}</span></td>
    </tr>`
}

function renderTicketCard(t, selected) {
  const risk = isAtRisk(t)
  return `
    <article class="ticket-card${selected ? ' is-selected' : ''}${risk ? ' is-risk' : ''}" data-ticket-id="${t.id}">
      <button type="button" class="ticket-open card-open ticket-open-mobile"
        aria-label="Open ticket ${t.id}: ${escapeHtml(t.subject)}" data-open-ticket="${t.id}" data-ticket-ref="${t.id}">
        <div class="card-top">
          <span class="card-id">${t.id}</span>
          <span class="pill ${priorityClass(t.priority)}"><span class="pill-mark" aria-hidden="true"></span>${t.priority}</span>
        </div>
        <p class="card-subject">${escapeHtml(t.subject)}</p>
        <div class="card-meta">
          <span class="pill ${statusClass(t.status)}"><span class="pill-mark" aria-hidden="true"></span>${t.status}</span>
          <span>${escapeHtml(t.owner)}</span>
          <span class="${risk ? 'sla-risk' : ''}">SLA ${escapeHtml(formatHours(t.slaHours))}</span>
        </div>
        <span class="tag-row">
          ${t.tags.map((tag) => `<span class="tag" title="${escapeHtml(tag)}">${escapeHtml(tag)}</span>`).join('')}
        </span>
      </button>
    </article>`
}

function renderList(visible, selectedId) {
  if (!visible.length) {
    return `
      <div class="state-panel" data-testid="empty-state">
        <h2>No tickets match this view.</h2>
        <p>Clear one or more filters to return to the morning queue.</p>
        <button type="button" class="btn btn-primary" data-action="clear-filters">Clear filters</button>
      </div>`
  }

  return `
    <div class="ticket-list" data-testid="ticket-list">
      <div class="table-scroll" role="region" aria-label="Support ticket queue" tabindex="0">
        <table class="queue-table">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Subject</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Owner</th>
              <th scope="col">SLA</th>
            </tr>
          </thead>
          <tbody>
            ${visible.map((t) => renderTicketRow(t, t.id === selectedId)).join('')}
          </tbody>
        </table>
      </div>
      <div class="card-list" aria-label="Support ticket queue">
        ${visible.map((t) => renderTicketCard(t, t.id === selectedId)).join('')}
      </div>
    </div>`
}

function renderDetail(ticket) {
  if (!ticket) return ''
  const d = ensureDraft(ticket)
  const ownerErr = d.errors.owner
  const statusErr = d.errors.status
  const noteErr = d.errors.note

  return `
    <button type="button" class="detail-backdrop" data-action="close-detail" aria-label="Close ticket detail"></button>
    <aside class="detail-panel" data-testid="ticket-detail" role="dialog" aria-modal="true"
      aria-labelledby="detail-title" tabindex="-1">
      <div class="detail-header">
        <div>
          <p class="eyebrow">${ticket.id}</p>
          <h2 id="detail-title">${escapeHtml(ticket.subject)}</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-detail" aria-label="Close ticket detail">
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div class="detail-body">
        <div class="customer-row">
          <div class="customer-mark" aria-label="Customer ${escapeHtml(ticket.customer)}">
            <img src="./assets/customer-logo-${ticket.id}.svg" alt="" width="40" height="40"
              data-fallback-monogram="${escapeHtml(monogram(ticket.customer))}" />
          </div>
          <div>
            <p class="customer-name">${escapeHtml(ticket.customer)}</p>
            <p class="muted">Customer workspace</p>
          </div>
        </div>

        <section class="detail-block">
          <h3>Customer impact</h3>
          <p>${escapeHtml(ticket.impact)}</p>
        </section>

        <section class="detail-block">
          <h3>Description</h3>
          <p class="description">${escapeHtml(ticket.description)}</p>
        </section>

        <dl class="meta-grid">
          <div><dt>Reported</dt><dd>${escapeHtml(ticket.reported)}</dd></div>
          <div><dt>First-response target</dt><dd>${escapeHtml(ticket.firstResponseTarget)}</dd></div>
          <div><dt>Owner</dt><dd>${escapeHtml(ticket.owner)}</dd></div>
          <div><dt>Status</dt><dd><span class="pill ${statusClass(ticket.status)}"><span class="pill-mark" aria-hidden="true"></span>${ticket.status}</span></dd></div>
          <div class="full"><dt>Tags</dt><dd class="tag-row">${ticket.tags.map((tag) => `<span class="tag" title="${escapeHtml(tag)}">${escapeHtml(tag)}</span>`).join('')}</dd></div>
        </dl>

        <section class="detail-block">
          <h3>Activity</h3>
          <ol class="activity-list">
            ${ticket.activity.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ol>
        </section>

        <form class="update-form" data-testid="ticket-update-form" novalidate>
          <h3>Update ticket</h3>
          ${
            d.success
              ? `<div class="success-banner" data-testid="ticket-update-success" role="status">
                  Ticket updated. The queue and activity record now reflect this local benchmark change.
                </div>`
              : ''
          }
          <div class="form-row">
            <div class="field">
              <label for="field-owner">Owner</label>
              <select id="field-owner" name="owner" aria-invalid="${ownerErr ? 'true' : 'false'}"
                aria-describedby="${ownerErr ? 'err-owner' : ''}" data-draft="owner">
                ${OWNERS.map((o) => `<option value="${o}"${d.owner === o ? ' selected' : ''}>${o}</option>`).join('')}
              </select>
              ${ownerErr ? `<p class="field-error" id="err-owner" role="alert">${escapeHtml(ownerErr)}</p>` : ''}
            </div>
            <div class="field">
              <label for="field-status">Status</label>
              <select id="field-status" name="status" aria-invalid="${statusErr ? 'true' : 'false'}"
                aria-describedby="${statusErr ? 'err-status' : ''}" data-draft="status">
                ${STATUSES.map((s) => `<option value="${s}"${d.status === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
              ${statusErr ? `<p class="field-error" id="err-status" role="alert">${escapeHtml(statusErr)}</p>` : ''}
            </div>
          </div>
          <div class="field">
            <label for="field-note">Handoff note</label>
            <textarea id="field-note" name="note" rows="3" minlength="10" required
              aria-invalid="${noteErr ? 'true' : 'false'}"
              aria-describedby="note-hint${noteErr ? ' err-note' : ''}"
              data-draft="note" placeholder="What should the next shift know?">${escapeHtml(d.note)}</textarea>
            <p class="field-hint" id="note-hint">Minimum 10 characters.</p>
            ${noteErr ? `<p class="field-error" id="err-note" role="alert">${escapeHtml(noteErr)}</p>` : ''}
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Save update</button>
            <button type="button" class="btn btn-ghost" data-action="close-detail">Cancel</button>
          </div>
        </form>
      </div>
    </aside>`
}

function renderShell(content) {
  return `
    <div class="ops-shell" data-testid="ops-shell">
      <a class="skip-link" href="#main-content">Skip to content</a>
      <header class="app-header">
        <div class="brand-block">
          <span class="brand-mark" aria-hidden="true">Pb</span>
          <div>
            <p class="brand">Patchbay</p>
            <p class="workspace">Northstar Cloud</p>
          </div>
        </div>
        <button type="button" class="icon-btn menu-toggle" data-menu-toggle aria-expanded="${menuOpen}"
          aria-controls="site-nav" aria-label="${menuOpen ? 'Close menu' : 'Open menu'}">
          <span class="burger" aria-hidden="true"></span>
        </button>
        <nav id="site-nav" class="site-nav${menuOpen ? ' is-open' : ''}" aria-label="Primary">
          <a href="?" class="nav-link is-current" aria-current="page">Morning queue</a>
          <a href="?view=risk" class="nav-link">SLA board</a>
          <a href="?view=unassigned" class="nav-link">Assignment</a>
          <button type="button" class="btn btn-primary btn-compact" data-action="focus-note">
            Create internal note
          </button>
        </nav>
      </header>
      <main id="main-content" class="app-main">
        ${content}
      </main>
    </div>`
}

function renderLoading() {
  return renderShell(`
    <div class="page-intro">
      <p class="eyebrow">Tuesday · Morning queue</p>
      <h1>Support operations</h1>
    </div>
    <div class="state-panel" data-testid="loading-state" role="status" aria-live="polite" aria-busy="true">
      <div class="spinner" aria-hidden="true"></div>
      <h2>Preparing morning queue…</h2>
      <p class="muted">Loading the frozen Tuesday fixture.</p>
    </div>`)
}

function renderError() {
  return renderShell(`
    <div class="page-intro">
      <p class="eyebrow">Tuesday · Morning queue</p>
      <h1>Support operations</h1>
    </div>
    <div class="state-panel state-error" data-testid="error-state" role="alert">
      <h2>The queue could not be prepared.</h2>
      <p>No ticket data was changed. Retry to restore the frozen morning queue.</p>
      <button type="button" class="btn btn-primary" data-action="retry-queue">Retry queue</button>
    </div>`)
}

function renderMain() {
  const state = getState()

  if (state.fixture === 'loading') {
    appRoot.innerHTML = renderLoading()
    bindShellEvents()
    return
  }
  if (state.fixture === 'error') {
    appRoot.innerHTML = renderError()
    bindShellEvents()
    return
  }

  const tickets = state.fixture === 'empty' ? [] : store.tickets
  const metrics = deriveMetrics(tickets)
  const visible = sortTickets(filterTickets(tickets, state), state.sort)
  const selected = state.ticket ? tickets.find((t) => t.id === state.ticket) : null
  // If ticket id invalid, still show queue without detail
  const selectedId = selected ? selected.id : null

  const emptyByFixture = state.fixture === 'empty'
  const showEmpty = emptyByFixture || visible.length === 0

  const content = `
    <div class="page-intro">
      <p class="eyebrow">Tuesday · Morning queue</p>
      <h1>Support operations</h1>
      <p class="lede">Prioritise customer impact, protect response windows and leave the next shift a legible queue.</p>
    </div>
    ${renderMetrics(metrics)}
    <div class="workspace-grid${selectedId ? ' has-detail' : ''}">
      <div class="queue-column">
        ${renderChart()}
        <section class="panel queue-panel" aria-labelledby="queue-heading">
          <div class="panel-head queue-head">
            <h2 id="queue-heading">Queue</h2>
            <p class="muted count-line">${showEmpty && !emptyByFixture ? 0 : visible.length} shown · ${tickets.length} in workspace</p>
          </div>
          ${renderFilters(state)}
          ${
            emptyByFixture
              ? `<div class="state-panel" data-testid="empty-state">
                  <h2>No tickets match this view.</h2>
                  <p>Clear one or more filters to return to the morning queue.</p>
                  <button type="button" class="btn btn-primary" data-action="clear-filters">Clear filters</button>
                </div>`
              : renderList(visible, selectedId)
          }
        </section>
      </div>
      ${selected ? renderDetail(selected) : ''}
    </div>`

  appRoot.innerHTML = renderShell(content)
  bindShellEvents()
  fixCustomerMarks()
  applyTicketTestIds()

  if (selected) {
    document.body.classList.add('detail-open')
  } else {
    document.body.classList.remove('detail-open')
  }
}

function applyTicketTestIds() {
  const mobile = window.matchMedia('(max-width: 767px)').matches
  document.querySelectorAll('[data-ticket-ref]').forEach((el) => {
    el.removeAttribute('data-testid')
  })
  const selector = mobile ? '.ticket-open-mobile' : '.ticket-open-desktop'
  document.querySelectorAll(selector).forEach((el) => {
    const id = el.getAttribute('data-ticket-ref')
    if (id) el.setAttribute('data-testid', `ticket-${id}`)
  })
}

function fixCustomerMarks() {
  document.querySelectorAll('.customer-mark img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.handled) return
      img.dataset.handled = '1'
      const span = document.createElement('span')
      span.className = 'monogram'
      span.textContent = img.dataset.fallbackMonogram || '?'
      span.setAttribute('role', 'img')
      span.setAttribute('aria-label', 'Customer mark')
      img.replaceWith(span)
    })
    // Force check for already-broken cached
    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'))
    }
  })
}

function bindShellEvents() {
  // Events are delegated from appRoot via single listeners set once
}

function onClick(e) {
  const t = e.target.closest('[data-open-ticket]')
  if (t) {
    e.preventDefault()
    openTicket(t.getAttribute('data-open-ticket'))
    return
  }

  const actionEl = e.target.closest('[data-action]')
  if (actionEl) {
    const action = actionEl.getAttribute('data-action')
    if (action === 'close-detail') {
      e.preventDefault()
      closeTicket({ discard: true })
      return
    }
    if (action === 'retry-queue') {
      e.preventDefault()
      retryQueue()
      return
    }
    if (action === 'clear-filters') {
      e.preventDefault()
      clearFilters()
      return
    }
    if (action === 'focus-note') {
      e.preventDefault()
      const state = parseUrl()
      if (state.ticket) {
        const note = document.getElementById('field-note')
        if (note) note.focus()
      } else {
        const first = document.querySelector('[data-open-ticket]')
        if (first) openTicket(first.getAttribute('data-open-ticket'))
        queueMicrotask(() => {
          const note = document.getElementById('field-note')
          if (note) note.focus()
        })
      }
      return
    }
  }

  const tab = e.target.closest('[data-view]')
  if (tab && tab.matches('[role="tab"]')) {
    e.preventDefault()
    updateUrlPartial({ view: tab.getAttribute('data-view') })
    return
  }

  if (e.target.closest('[data-menu-toggle]')) {
    e.preventDefault()
    toggleMenu()
    return
  }

  // close menu when nav link clicked on mobile
  if (e.target.closest('.nav-link') && menuOpen) {
    menuOpen = false
  }
}

function onChange(e) {
  if (e.target.matches('#queue-sort')) {
    updateUrlPartial({ sort: e.target.value })
    return
  }
  if (e.target.matches('[data-draft]')) {
    if (!draft) return
    const key = e.target.getAttribute('data-draft')
    draft[key] = e.target.value
    draft.success = false
    if (draft.errors && draft.errors[key]) {
      delete draft.errors[key]
      // light re-render only of errors would be nicer; full render preserves values from draft
      const sel = e.target.selectionStart
      render()
      queueMicrotask(() => {
        const el = document.getElementById(e.target.id)
        if (el && typeof sel === 'number') {
          el.focus()
          if (el.setSelectionRange) el.setSelectionRange(sel, sel)
        }
      })
    }
  }
}

function onInput(e) {
  if (e.target.matches('#queue-search')) {
    const value = e.target.value
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      setSearchQuery(value)
    }, SEARCH_DEBOUNCE_MS)
    return
  }
  if (e.target.matches('[data-draft="note"]')) {
    if (!draft) return
    draft.note = e.target.value
    draft.success = false
  }
}

function onSubmit(e) {
  const form = e.target.closest('[data-testid="ticket-update-form"]')
  if (!form) return
  e.preventDefault()
  if (draft) {
    const owner = form.querySelector('[name="owner"]')
    const status = form.querySelector('[name="status"]')
    const note = form.querySelector('[name="note"]')
    draft.owner = owner.value
    draft.status = status.value
    draft.note = note.value
  }
  saveDraft()
}

function onKeydown(e) {
  if (e.key === 'Escape') {
    const state = parseUrl()
    if (state.ticket) {
      e.preventDefault()
      closeTicket({ discard: true })
      return
    }
    if (menuOpen) {
      menuOpen = false
      render()
    }
  }
}

function render() {
  renderMain()
}

// Single delegated listeners
appRoot.addEventListener('click', onClick)
appRoot.addEventListener('change', onChange)
appRoot.addEventListener('input', onInput)
appRoot.addEventListener('submit', onSubmit)
document.addEventListener('keydown', onKeydown)
window.addEventListener('popstate', () => {
  draft = null
  menuOpen = false
  render()
})

window.matchMedia('(max-width: 767px)').addEventListener('change', () => {
  applyTicketTestIds()
})

// Search form enter should commit immediately
appRoot.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Enter' && e.target.matches('#queue-search')) {
      if (searchTimer) clearTimeout(searchTimer)
      setSearchQuery(e.target.value)
    }
  },
  true,
)

render()
