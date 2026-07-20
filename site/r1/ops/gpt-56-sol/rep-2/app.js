const OWNERS = ['Unassigned', 'Imani', 'Theo', 'Marta']
const STATUSES = ['Open', 'Investigating', 'Waiting', 'Resolved']
const CHART_DATA = [3, 2, 1, 1, 0, 1]
const CHART_LABELS = ['09', '10', '11', '12', '13', '14']
const VALID_VIEWS = new Set(['all', 'unassigned', 'risk', 'waiting'])
const VALID_SORTS = new Set(['sla', 'newest', 'priority'])
const VALID_FIXTURES = new Set(['loading', 'empty', 'error'])
const SUCCESS_MESSAGE = 'Ticket updated. The queue and activity record now reflect this local benchmark change.'

const INITIAL_TICKETS = [
  {
    id: 'PB-1048',
    subject: 'Exports stall at 92% for large workspaces',
    priority: 'Urgent',
    status: 'Open',
    owner: 'Unassigned',
    sla: 0.7,
    tags: ['exports', 'enterprise'],
    impact: 'Large workspaces cannot finish scheduled compliance exports before their reporting window.',
    reported: 'Today, 07:18',
    description: 'Exports containing more than 600,000 records consistently progress to 92% and then remain in a processing state. The affected workspace has retried three times with the same result, including once after reducing the selected date range. Smaller exports from the same workspace complete normally. The operations team confirmed that the source records remain available and that no permissions changed overnight. The customer uses these files for a morning compliance handoff, so a delayed response will block a time-sensitive review. Initial reproduction notes point to the final archive assembly step rather than record retrieval. No data loss has been reported, and cancelling a stalled job returns the workspace to a usable state. Support should preserve the job identifiers in the activity record, avoid asking the customer to retry again, and coordinate any engineering handoff with the exports tag attached. The next useful update should state whether the team can recover an existing archive or needs to begin a fresh export. If a fresh run is required, confirm the expected completion window before changing the ticket to Waiting. This description is intentionally detailed so the support surface remains readable when operational context is substantially longer than a single screen.',
    activity: [
      { time: '08:04', label: 'Queue review', body: 'Operations confirmed three stalled jobs and marked the first-response window at risk.' },
      { time: '07:31', label: 'Customer reply', body: 'A third job identifier was added. No additional retries were requested.' },
      { time: '07:18', label: 'Ticket created', body: 'Reported through the support form and routed to the exports queue.' },
    ],
  },
  {
    id: 'PB-1047', subject: 'SSO redirect loops after domain update', priority: 'High', status: 'Investigating', owner: 'Imani', sla: 1.4, tags: ['auth', 'sso'],
    impact: 'Members using SSO cannot reach the workspace after an approved domain change.', reported: 'Today, 06:56',
    description: 'After the workspace domain was updated, SSO authentication succeeds at the identity provider but redirects back to the sign-in screen. Password-based access for an administrator remains available. The current investigation is comparing the callback host with the newly verified domain.',
    activity: [
      { time: '08:12', label: 'Investigation started', body: 'Imani requested the current callback configuration and captured the redirect sequence.' },
      { time: '06:56', label: 'Ticket created', body: 'Priority raised to High because normal member access is blocked.' },
    ],
  },
  {
    id: 'PB-1046', subject: 'Invoice PDF shows previous billing address', priority: 'High', status: 'Waiting', owner: 'Theo', sla: 2.2, tags: ['billing', 'pdf'],
    impact: 'The latest invoice cannot be filed while its PDF displays outdated legal details.', reported: 'Yesterday, 17:42',
    description: 'The billing profile shows the corrected address, but regenerating the latest invoice PDF continues to use the previous address. Earlier invoices are expected to remain unchanged. Support is waiting for confirmation of the exact profile update time.',
    activity: [
      { time: '08:01', label: 'Customer contacted', body: 'Theo asked when the billing profile update was saved and whether a new PDF was generated afterward.' },
      { time: '17:42', label: 'Ticket created', body: 'Ticket routed to the billing queue.' },
    ],
  },
  {
    id: 'PB-1045', subject: 'Webhook deliveries delayed in ap-southeast', priority: 'Medium', status: 'Open', owner: 'Marta', sla: 3.8, tags: ['webhooks', 'region'],
    impact: 'Event-driven fulfilment updates arrive between eight and twelve minutes late.', reported: 'Yesterday, 16:09',
    description: 'Webhook delivery is completing successfully but with elevated delay for endpoints in ap-southeast. There are no duplicate deliveries or signature failures in the samples provided. Regional queue timing is being compared with the normal delivery baseline.',
    activity: [
      { time: '07:48', label: 'Sample reviewed', body: 'Marta confirmed successful delivery and recorded the observed delay range.' },
      { time: '16:09', label: 'Ticket created', body: 'The workspace supplied six representative event identifiers.' },
    ],
  },
  {
    id: 'PB-1044', subject: 'Viewer role can see disabled export action', priority: 'Medium', status: 'Investigating', owner: 'Imani', sla: 4.5, tags: ['permissions', 'ui'],
    impact: 'Viewers see an unavailable control, creating uncertainty about their assigned permissions.', reported: 'Yesterday, 14:27',
    description: 'The export action is correctly disabled for the Viewer role, but it should not be shown. There is no indication that restricted data can be exported. The issue is limited to presentation and appears in both the records and reports views.',
    activity: [
      { time: '07:36', label: 'Scope confirmed', body: 'Permissions remain enforced. Investigation narrowed to action visibility.' },
      { time: '14:27', label: 'Ticket created', body: 'Submitted with screenshots from two affected views.' },
    ],
  },
  {
    id: 'PB-1043', subject: 'CSV import rejects valid UTF-8 headers', priority: 'Medium', status: 'Waiting', owner: 'Unassigned', sla: 5.1, tags: ['import', 'csv'],
    impact: 'A data migration is paused because valid accented column headers fail validation.', reported: 'Yesterday, 12:55',
    description: 'CSV files with accented UTF-8 characters in column headers are rejected before field mapping. The same rows import after headers are replaced with ASCII equivalents. Support is waiting for a safely redacted sample file.',
    activity: [
      { time: '07:22', label: 'Follow-up due', body: 'No sample has arrived. The ticket still needs an owner for the next response.' },
      { time: '12:55', label: 'Ticket created', body: 'Import validation rejected the supplied header names.' },
    ],
  },
  {
    id: 'PB-1042', subject: 'Mobile navigation overlaps help launcher', priority: 'Low', status: 'Open', owner: 'Theo', sla: 7.0, tags: ['mobile', 'ui'],
    impact: 'The help launcher covers the final navigation item on narrow mobile screens.', reported: 'Monday, 16:20',
    description: 'At viewport widths below 390 pixels, the fixed help launcher overlaps the final item in the account navigation. The item remains reachable by keyboard but is difficult to select by touch. Rotation to landscape clears the overlap.',
    activity: [
      { time: '08:18', label: 'Reproduction added', body: 'Theo reproduced the overlap at 360 pixels and documented the affected navigation item.' },
      { time: '16:20', label: 'Ticket created', body: 'Issue reported from a mobile browser.' },
    ],
  },
  {
    id: 'PB-1041', subject: 'Clarify retention wording in settings', priority: 'Low', status: 'Resolved', owner: 'Marta', sla: 12.0, tags: ['content', 'settings'],
    impact: 'Administrators may misread when deleted records leave recoverable storage.', reported: 'Monday, 11:08',
    description: 'The retention setting uses different terms in its summary and supporting help text. The policy behaviour is correct. Updated wording has been confirmed and the ticket is retained in this queue for shift context.',
    activity: [
      { time: '08:09', label: 'Resolved', body: 'Marta confirmed the revised wording and recorded the change for the next release note.' },
      { time: '11:08', label: 'Ticket created', body: 'Content discrepancy routed to support operations.' },
    ],
  },
]

let tickets = INITIAL_TICKETS.map((ticket) => ({ ...ticket, tags: [...ticket.tags], activity: ticket.activity.map((item) => ({ ...item })) }))
let state = readUrlState()
let selectedTicketId = null
let searchTimer = null
let menuOpen = false
let returnFocus = null

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  return {
    view: VALID_VIEWS.has(params.get('view')) ? params.get('view') : 'all',
    sort: VALID_SORTS.has(params.get('sort')) ? params.get('sort') : 'sla',
    q: (params.get('q') || '').trim().slice(0, 120),
    fixture: VALID_FIXTURES.has(params.get('fixture')) ? params.get('fixture') : null,
  }
}

function writeUrlState(next, mode = 'push') {
  state = { ...state, ...next }
  const params = new URLSearchParams()
  params.set('view', state.view)
  params.set('sort', state.sort)
  if (state.q) params.set('q', state.q)
  if (state.fixture) params.set('fixture', state.fixture)
  const url = `${window.location.pathname}?${params.toString()}`
  window.history[mode === 'replace' ? 'replaceState' : 'pushState']({ patchbay: true }, '', url)
}

function isUnresolved(ticket) {
  return ticket.status !== 'Resolved'
}

function isAtRisk(ticket) {
  return isUnresolved(ticket) && ticket.sla <= 2.5
}

function getVisibleTickets() {
  if (state.fixture) return []
  const query = state.q.toLocaleLowerCase()
  const priorityOrder = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
  return tickets
    .filter((ticket) => {
      if (state.view === 'unassigned' && !(isUnresolved(ticket) && ticket.owner === 'Unassigned')) return false
      if (state.view === 'risk' && !isAtRisk(ticket)) return false
      if (state.view === 'waiting' && ticket.status !== 'Waiting') return false
      if (query && ![ticket.id, ticket.subject, ...ticket.tags].some((value) => value.toLocaleLowerCase().includes(query))) return false
      return true
    })
    .slice()
    .sort((a, b) => {
      if (state.sort === 'newest') return Number(b.id.split('-')[1]) - Number(a.id.split('-')[1])
      if (state.sort === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority] || a.sla - b.sla
      return a.sla - b.sla
    })
}

function getMetrics() {
  const unresolved = tickets.filter(isUnresolved)
  const orderedSla = unresolved.map((ticket) => ticket.sla).sort((a, b) => a - b)
  const middle = Math.floor(orderedSla.length / 2)
  const median = orderedSla.length === 0
    ? null
    : orderedSla.length % 2
      ? orderedSla[middle]
      : (orderedSla[middle - 1] + orderedSla[middle]) / 2
  return {
    open: unresolved.length,
    risk: unresolved.filter(isAtRisk).length,
    unassigned: unresolved.filter((ticket) => ticket.owner === 'Unassigned').length,
    median,
  }
}

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function icon(name) {
  const paths = {
    queue: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    handoff: '<path d="M5 12h14M14 7l5 5-5 5"/><circle cx="6" cy="12" r="3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    note: '<path d="M5 4h14v12H9l-4 4V4Z"/><path d="M8 8h8M8 12h5"/>',
    alert: '<path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4M12 16h.01"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  }
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}

function navMarkup() {
  return `
    <nav class="primary-nav ${menuOpen ? 'is-open' : ''}" id="primary-navigation" aria-label="Primary navigation">
      <a class="nav-item is-active" href="#queue-heading" aria-current="page">${icon('queue')}<span>Queue</span><strong>08</strong></a>
      <a class="nav-item" href="#handoff-note" data-nav-placeholder>${icon('handoff')}<span>Handoffs</span></a>
      <a class="nav-item" href="#workspace" data-nav-placeholder>${icon('settings')}<span>Workspace</span></a>
    </nav>`
}

function metricMarkup() {
  const metrics = getMetrics()
  return `
    <section class="metrics" aria-label="Queue health" data-testid="queue-metrics">
      <article class="metric metric-open"><span>Open tickets</span><strong>${metrics.open}</strong><small>unresolved in queue</small></article>
      <article class="metric metric-risk"><span>At risk</span><strong>${metrics.risk}</strong><small>within 2.5 hours</small></article>
      <article class="metric"><span>Unassigned</span><strong>${metrics.unassigned}</strong><small>need an owner</small></article>
      <article class="metric"><span>Median first response</span><strong>${metrics.median === null ? 'n/a' : `${metrics.median.toFixed(1)}h`}</strong><small>current open set</small></article>
    </section>`
}

function chartMarkup() {
  const max = Math.max(...CHART_DATA)
  const bars = CHART_DATA.map((value, index) => {
    const height = max ? (value / max) * 82 : 0
    const y = 96 - height
    return `
      <g class="chart-column">
        <rect class="chart-track" x="${index * 60 + 18}" y="14" width="28" height="82" rx="3" />
        <rect class="chart-bar" x="${index * 60 + 18}" y="${y}" width="28" height="${height}" rx="3" />
        <text class="chart-value" x="${index * 60 + 32}" y="${Math.max(y - 6, 10)}" text-anchor="middle">${value}</text>
        <text class="chart-label" x="${index * 60 + 32}" y="118" text-anchor="middle">${CHART_LABELS[index]}</text>
      </g>`
  }).join('')
  const textAlternative = CHART_DATA.map((value, index) => `${CHART_LABELS[index]}: ${value} ticket${value === 1 ? '' : 's'}`).join('; ')
  return `
    <figure class="sla-chart" data-testid="sla-chart" aria-labelledby="chart-title chart-description">
      <div class="chart-copy">
        <div><span class="section-kicker">Next six hours</span><h2 id="chart-title">SLA exposure by hour</h2></div>
        <span class="chart-total"><strong>${CHART_DATA.reduce((sum, value) => sum + value, 0)}</strong> windows</span>
      </div>
      <p id="chart-description">Tickets whose first-response window expires in each of the next six hours.</p>
      <svg role="img" aria-label="${textAlternative}" viewBox="0 0 368 126" preserveAspectRatio="none">${bars}</svg>
      <div class="chart-axis"><span>Hour</span><span>Tue 14 Jul</span></div>
      <p class="sr-only">${textAlternative}</p>
    </figure>`
}

function tabsMarkup() {
  const counts = {
    all: tickets.length,
    unassigned: tickets.filter((ticket) => isUnresolved(ticket) && ticket.owner === 'Unassigned').length,
    risk: tickets.filter(isAtRisk).length,
    waiting: tickets.filter((ticket) => ticket.status === 'Waiting').length,
  }
  const tabs = [
    ['all', 'All'], ['unassigned', 'Needs owner'], ['risk', 'At risk'], ['waiting', 'Waiting'],
  ]
  return `<div class="queue-tabs" role="tablist" aria-label="Queue views">${tabs.map(([value, label]) => `
    <button type="button" role="tab" aria-selected="${state.view === value}" class="queue-tab ${state.view === value ? 'is-active' : ''}" data-view="${value}">
      ${label}<span>${counts[value]}</span>
    </button>`).join('')}</div>`
}

function filtersMarkup() {
  return `
    <section class="filters" data-testid="queue-filters" aria-label="Filter and sort queue">
      ${tabsMarkup()}
      <div class="filter-actions">
        <label class="search-control" for="ticket-search">${icon('search')}<span class="sr-only">Search tickets</span>
          <input id="ticket-search" data-testid="queue-search" type="search" value="${esc(state.q)}" placeholder="Search ID, subject or tag" autocomplete="off">
        </label>
        <label class="sort-control" for="queue-sort"><span>Sort queue</span>
          <select id="queue-sort" data-testid="queue-sort">
            <option value="sla" ${state.sort === 'sla' ? 'selected' : ''}>SLA first</option>
            <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Newest</option>
            <option value="priority" ${state.sort === 'priority' ? 'selected' : ''}>Priority</option>
          </select>
        </label>
      </div>
    </section>`
}

function priorityMarkup(priority) {
  const signal = { Urgent: '!', High: '↑', Medium: '•', Low: '–' }[priority]
  return `<span class="badge priority priority-${priority.toLowerCase()}"><span aria-hidden="true">${signal}</span>${priority}</span>`
}

function statusMarkup(status) {
  const statusClass = status.toLowerCase().replaceAll(' ', '-')
  return `<span class="badge status status-${statusClass}"><span class="status-dot" aria-hidden="true"></span>${status}</span>`
}

function ticketRowsMarkup(visibleTickets) {
  return visibleTickets.map((ticket) => `
    <tr class="ticket-row ${selectedTicketId === ticket.id ? 'is-selected' : ''}" data-ticket-row="${ticket.id}" data-testid="ticket-${ticket.id}">
      <td data-label="Ticket"><button type="button" class="ticket-id" data-open-ticket="${ticket.id}" aria-label="Open ${ticket.id}: ${esc(ticket.subject)}">${ticket.id}${icon('chevron')}</button></td>
      <td data-label="Subject"><button type="button" class="subject-button" data-open-ticket="${ticket.id}" aria-label="Open ${ticket.id}: ${esc(ticket.subject)}"><strong>${esc(ticket.subject)}</strong><span>${ticket.tags.map((tag) => esc(tag)).join(' · ')}</span></button></td>
      <td data-label="Priority">${priorityMarkup(ticket.priority)}</td>
      <td data-label="Status">${statusMarkup(ticket.status)}</td>
      <td data-label="Owner"><span class="owner ${ticket.owner === 'Unassigned' ? 'is-unassigned' : ''}">${ticket.owner === 'Unassigned' ? '<span aria-hidden="true">+</span>' : `<span aria-hidden="true">${esc(ticket.owner[0])}</span>`}${esc(ticket.owner)}</span></td>
      <td data-label="SLA"><div class="sla-cell"><strong>${ticket.sla.toFixed(1)}h</strong><span class="sla-track"><i style="width:${Math.max(8, Math.min(100, (ticket.sla / 12) * 100))}%"></i></span></div></td>
    </tr>`).join('')
}

function loadingMarkup() {
  return `
    <section class="state-panel loading-panel" data-testid="loading-state" aria-live="polite" aria-busy="true">
      <span class="loader" aria-hidden="true"></span>
      <div><span class="section-kicker">Preparing local fixture</span><h2>Loading the morning queue…</h2><p>Checking response windows and assignment state.</p></div>
      <div class="skeleton-lines" aria-hidden="true"><i></i><i></i><i></i></div>
    </section>`
}

function errorMarkup() {
  return `
    <section class="state-panel error-panel" data-testid="error-state" role="alert">
      <span class="state-icon">${icon('alert')}</span>
      <div><span class="section-kicker">Frozen fixture unavailable</span><h2>The queue could not be prepared.</h2><p>No ticket data was changed. Retry to restore the frozen morning queue.</p></div>
      <button class="button button-primary" type="button" id="retry-queue">Retry queue</button>
    </section>`
}

function emptyMarkup() {
  return `
    <section class="state-panel empty-panel" data-testid="empty-state">
      <span class="state-icon">${icon('search')}</span>
      <div><span class="section-kicker">0 matching tickets</span><h2>No tickets match this view.</h2><p>Clear one or more filters to return to the morning queue.</p></div>
      <button class="button button-secondary" type="button" id="clear-filters">Clear filters</button>
    </section>`
}

function listMarkup() {
  if (state.fixture === 'loading') return loadingMarkup()
  if (state.fixture === 'error') return errorMarkup()
  const visibleTickets = getVisibleTickets()
  if (!visibleTickets.length) return emptyMarkup()
  return `
    <div class="table-scroll">
      <table class="ticket-table">
        <caption class="sr-only">Morning support queue, sorted by ${state.sort}</caption>
        <thead><tr><th scope="col">ID</th><th scope="col">Subject</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col">Owner</th><th scope="col">SLA</th></tr></thead>
        <tbody>${ticketRowsMarkup(visibleTickets)}</tbody>
      </table>
    </div>`
}

function shellMarkup() {
  const visibleCount = getVisibleTickets().length
  return `
    <div class="app-shell ${selectedTicketId ? 'has-detail' : ''}" data-testid="ops-shell">
      <aside class="sidebar">
        <div class="brand"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>Patchbay</span></div>
        <button class="menu-button" type="button" aria-expanded="${menuOpen}" aria-controls="primary-navigation">${icon(menuOpen ? 'close' : 'menu')}<span>Menu</span></button>
        ${navMarkup()}
        <div class="sidebar-foot"><span class="workspace-mark" aria-hidden="true">NC</span><div><small>Workspace</small><strong>Northstar Cloud</strong></div></div>
      </aside>
      <main class="main-content">
        <header class="page-header">
          <div class="heading-block"><p>Tuesday · Morning queue</p><h1>Support operations</h1><span>Prioritise customer impact, protect response windows and leave the next shift a legible queue.</span></div>
          <button type="button" class="button button-primary" id="create-note" ${visibleCount ? '' : 'disabled'}>${icon('note')}Create internal note</button>
        </header>
        <div id="metrics-region">${metricMarkup()}</div>
        <section class="overview-grid" aria-label="Queue overview">
          ${chartMarkup()}
          <aside class="shift-brief"><span class="section-kicker">Shift brief</span><h2>Protect the 10:00 window</h2><p><strong>${tickets.filter(isAtRisk).length} tickets</strong> need an answer before the queue’s first handoff. Start with unowned export work.</p><div><span class="live-dot"></span>Local benchmark · no live sync</div></aside>
        </section>
        <section class="queue-section" aria-labelledby="queue-heading">
          <div class="queue-title"><div><span class="section-kicker">Tuesday 14 July</span><h2 id="queue-heading" tabindex="-1">Morning queue</h2></div><p id="queue-count" aria-live="polite">${visibleCount} of ${tickets.length} tickets</p></div>
          <div id="filters-region">${filtersMarkup()}</div>
          <div id="ticket-list" data-testid="ticket-list">${listMarkup()}</div>
        </section>
        <footer class="page-footer"><span>Patchbay operational workspace</span><span>Frozen at 08:30 · Tuesday 14 July</span></footer>
      </main>
      <div id="detail-root"></div>
    </div>`
}

function detailMarkup(ticket) {
  return `
    <aside class="detail-panel" role="dialog" aria-modal="false" aria-labelledby="detail-title" data-testid="ticket-detail">
      <div class="detail-header">
        <div><span class="ticket-reference">${ticket.id}</span><h2 id="detail-title">${esc(ticket.subject)}</h2></div>
        <button class="icon-button" type="button" id="close-detail" aria-label="Close ticket details">${icon('close')}</button>
      </div>
      <div class="detail-scroll">
        <section class="impact-block" aria-labelledby="impact-label">
          <div class="customer-mark" role="img" aria-label="Neutral customer mark; customer logo unavailable">NC</div>
          <div><span id="impact-label">Customer impact</span><p>${esc(ticket.impact)}</p></div>
        </section>
        <dl class="ticket-metadata">
          <div><dt>Reported</dt><dd>${esc(ticket.reported)}</dd></div>
          <div><dt>First-response target</dt><dd><strong>${ticket.sla.toFixed(1)} hours</strong>${isAtRisk(ticket) ? '<span class="risk-text">At risk</span>' : '<span>In window</span>'}</dd></div>
        </dl>
        <section class="detail-section"><h3>Description</h3><p class="description-copy">${esc(ticket.description)}</p></section>
        <section class="detail-section"><h3>Tags</h3><div class="tags">${ticket.tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}</div></section>
        <form id="ticket-update-form" data-testid="ticket-update-form" novalidate>
          <div class="form-heading"><div><span class="section-kicker">Local update</span><h3>Leave a clear handoff</h3></div><span>Required fields marked *</span></div>
          <div class="form-row">
            <label for="ticket-owner">Owner<select id="ticket-owner" name="owner">${OWNERS.map((owner) => `<option value="${owner}" ${owner === ticket.owner ? 'selected' : ''}>${owner}</option>`).join('')}</select></label>
            <label for="ticket-status">Status<select id="ticket-status" name="status">${STATUSES.map((status) => `<option value="${status}" ${status === ticket.status ? 'selected' : ''}>${status}</option>`).join('')}</select></label>
          </div>
          <label class="note-label" for="handoff-note">Handoff note <span aria-hidden="true">*</span><textarea id="handoff-note" name="note" rows="4" minlength="10" aria-describedby="note-hint" placeholder="Add the decision, context and next action"></textarea></label>
          <div class="field-message" id="note-hint"><span>Minimum 10 characters</span><span id="note-count">0 / 10</span></div>
          <div class="form-actions"><button class="button button-primary" type="submit">Save ticket update</button><button class="text-button" type="button" id="discard-detail">Discard &amp; close</button></div>
        </form>
        <div id="success-region" aria-live="polite"></div>
        <section class="detail-section activity-section" aria-labelledby="activity-title">
          <div class="activity-heading"><h3 id="activity-title">Activity</h3><span>${ticket.activity.length} entries</span></div>
          <ol class="activity-list">${ticket.activity.map((item) => `<li><span class="activity-node" aria-hidden="true"></span><div><time>${esc(item.time)}</time><strong>${esc(item.label)}</strong><p>${esc(item.body)}</p></div></li>`).join('')}</ol>
        </section>
      </div>
    </aside>`
}

function renderApp() {
  document.documentElement.dataset.siteosStarter = 'patchbay-ops-v1'
  document.getElementById('app').innerHTML = shellMarkup()
  bindShellEvents()
  if (selectedTicketId) renderDetail(false)
}

function renderQueue({ preserveFocus = false } = {}) {
  const activeId = preserveFocus ? document.activeElement?.id : null
  document.getElementById('metrics-region').innerHTML = metricMarkup()
  document.getElementById('filters-region').innerHTML = filtersMarkup()
  document.getElementById('ticket-list').innerHTML = listMarkup()
  const count = getVisibleTickets().length
  document.getElementById('queue-count').textContent = `${count} of ${tickets.length} tickets`
  const createButton = document.getElementById('create-note')
  createButton.disabled = count === 0
  bindQueueEvents()
  if (activeId) document.getElementById(activeId)?.focus()
}

function bindShellEvents() {
  document.querySelector('.menu-button').addEventListener('click', () => {
    menuOpen = !menuOpen
    const button = document.querySelector('.menu-button')
    button.setAttribute('aria-expanded', String(menuOpen))
    button.innerHTML = `${icon(menuOpen ? 'close' : 'menu')}<span>Menu</span>`
    document.querySelector('.primary-nav').classList.toggle('is-open', menuOpen)
  })
  document.querySelectorAll('[data-nav-placeholder]').forEach((link) => link.addEventListener('click', (event) => event.preventDefault()))
  document.getElementById('create-note').addEventListener('click', (event) => {
    const firstTicket = tickets.find((ticket) => ticket.id === selectedTicketId) || getVisibleTickets()[0]
    if (firstTicket) openDetail(firstTicket.id, event.currentTarget, true)
  })
  bindQueueEvents()
}

function bindQueueEvents() {
  document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.view === state.view) return
    writeUrlState({ view: button.dataset.view, fixture: null })
    renderQueue()
  }))
  document.querySelector('.queue-tabs')?.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const tabs = [...document.querySelectorAll('[data-view]')]
    const currentIndex = tabs.indexOf(document.activeElement)
    if (currentIndex < 0) return
    const nextIndex = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tabs.length - 1
        : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    const nextView = tabs[nextIndex].dataset.view
    writeUrlState({ view: nextView, fixture: null })
    renderQueue()
    document.querySelector(`[data-view="${nextView}"]`)?.focus()
  })
  document.getElementById('queue-sort')?.addEventListener('change', (event) => {
    writeUrlState({ sort: event.target.value, fixture: null })
    renderQueue({ preserveFocus: true })
  })
  const search = document.getElementById('ticket-search')
  search?.addEventListener('input', (event) => {
    window.clearTimeout(searchTimer)
    const value = event.target.value.trim().slice(0, 120)
    searchTimer = window.setTimeout(() => {
      if (value === state.q && !state.fixture) return
      writeUrlState({ q: value, fixture: null })
      renderQueue({ preserveFocus: true })
      const restored = document.getElementById('ticket-search')
      restored?.setSelectionRange(restored.value.length, restored.value.length)
    }, 240)
  })
  search?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      window.clearTimeout(searchTimer)
      const value = event.currentTarget.value.trim().slice(0, 120)
      if (value !== state.q || state.fixture) {
        writeUrlState({ q: value, fixture: null })
        renderQueue({ preserveFocus: true })
      }
    }
  })
  document.querySelectorAll('[data-open-ticket]').forEach((button) => button.addEventListener('click', (event) => openDetail(button.dataset.openTicket, event.currentTarget)))
  document.getElementById('retry-queue')?.addEventListener('click', () => {
    writeUrlState({ fixture: null }, 'replace')
    renderQueue()
    document.getElementById('queue-heading').focus({ preventScroll: true })
  })
  document.getElementById('clear-filters')?.addEventListener('click', () => {
    writeUrlState({ view: 'all', q: '', fixture: null })
    renderQueue()
    document.querySelector('[data-view="all"]')?.focus()
  })
}

function openDetail(ticketId, trigger, focusNote = false) {
  if (!tickets.some((ticket) => ticket.id === ticketId)) return
  returnFocus = trigger || document.activeElement
  selectedTicketId = ticketId
  document.querySelector('.app-shell').classList.add('has-detail')
  document.querySelectorAll('.ticket-row').forEach((row) => row.classList.toggle('is-selected', row.dataset.ticketRow === ticketId))
  renderDetail(true, focusNote)
}

function renderDetail(shouldFocus = false, focusNote = false) {
  const ticket = tickets.find((item) => item.id === selectedTicketId)
  if (!ticket) return
  document.getElementById('detail-root').innerHTML = detailMarkup(ticket)
  bindDetailEvents()
  if (shouldFocus) window.requestAnimationFrame(() => document.getElementById(focusNote ? 'handoff-note' : 'close-detail')?.focus())
}

function bindDetailEvents() {
  document.getElementById('close-detail').addEventListener('click', closeDetail)
  document.getElementById('discard-detail').addEventListener('click', closeDetail)
  const note = document.getElementById('handoff-note')
  note.addEventListener('input', () => {
    document.getElementById('note-count').textContent = `${note.value.trim().length} / 10`
    if (note.getAttribute('aria-invalid') === 'true' && note.value.trim().length >= 10) clearNoteError(note)
  })
  document.getElementById('ticket-update-form').addEventListener('submit', saveTicket)
}

function clearNoteError(note) {
  note.removeAttribute('aria-invalid')
  note.setAttribute('aria-describedby', 'note-hint')
  document.getElementById('note-error')?.remove()
}

function saveTicket(event) {
  event.preventDefault()
  const form = event.currentTarget
  const note = form.elements.note
  const noteValue = note.value.trim()
  clearNoteError(note)
  if (noteValue.length < 10) {
    note.setAttribute('aria-invalid', 'true')
    note.setAttribute('aria-describedby', 'note-hint note-error')
    const error = document.createElement('p')
    error.id = 'note-error'
    error.className = 'field-error'
    error.innerHTML = `${icon('alert')} Handoff note must contain at least 10 characters.`
    note.insertAdjacentElement('afterend', error)
    note.focus()
    return
  }
  const owner = form.elements.owner.value
  const status = form.elements.status.value
  tickets = tickets.map((ticket) => ticket.id === selectedTicketId
    ? {
        ...ticket,
        owner,
        status,
        activity: [{ time: 'Tue 14 Jul · 08:30', label: 'Benchmark update', body: noteValue }, ...ticket.activity],
      }
    : ticket)
  renderQueue()
  renderDetail(false)
  const success = document.getElementById('success-region')
  success.innerHTML = `<div class="success-message" data-testid="ticket-update-success" role="status">${icon('check')}<p>${SUCCESS_MESSAGE}</p></div>`
  success.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  document.getElementById('close-detail').focus()
}

function closeDetail() {
  selectedTicketId = null
  document.getElementById('detail-root').innerHTML = ''
  document.querySelector('.app-shell').classList.remove('has-detail')
  document.querySelectorAll('.ticket-row').forEach((row) => row.classList.remove('is-selected'))
  const focusTarget = returnFocus
  returnFocus = null
  if (focusTarget?.isConnected) focusTarget.focus()
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && selectedTicketId) closeDetail()
})

window.addEventListener('popstate', () => {
  window.clearTimeout(searchTimer)
  state = readUrlState()
  closeDetail()
  renderQueue()
})

writeUrlState(state, 'replace')
renderApp()
