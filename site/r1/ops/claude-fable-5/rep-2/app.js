/*
 * Patchbay — Support operations (Morning queue, Tuesday 14 July)
 * Entirely local benchmark implementation. No network, no persistence
 * across reloads. All mutations are in-memory and deterministic.
 */

/* ------------------------------------------------------------------ */
/* Frozen fixtures                                                     */
/* ------------------------------------------------------------------ */

const OWNERS = Object.freeze(['Unassigned', 'Imani', 'Theo', 'Marta'])
const STATUSES = Object.freeze(['Open', 'Investigating', 'Waiting', 'Resolved'])
const PRIORITY_RANK = Object.freeze({ Urgent: 0, High: 1, Medium: 2, Low: 3 })

const VIEWS = Object.freeze(['all', 'unassigned', 'risk', 'waiting'])
const SORTS = Object.freeze(['sla', 'newest', 'priority'])
const FIXTURE_MODES = Object.freeze(['loading', 'empty', 'error'])

const RISK_THRESHOLD_HOURS = 2.5

/* Tickets whose first-response window expires in each of the next six hours. */
const CHART_FIXTURE = Object.freeze({
  labels: Object.freeze(['09', '10', '11', '12', '13', '14']),
  values: Object.freeze([3, 2, 1, 1, 0, 1])
})

const LONG_DESCRIPTION_PB_1048 =
  'Several enterprise workspaces report that scheduled and manual exports ' +
  'stall at 92% and never complete. The progress indicator reaches 92%, the ' +
  'job stays in the running state, and after roughly forty minutes the ' +
  'export silently disappears from the queue without producing a file or an ' +
  'error entry in the workspace audit log. Reproduction is consistent for ' +
  'workspaces above approximately 40,000 records with attachments enabled; ' +
  'smaller workspaces complete normally. The customer-facing effect is that ' +
  'compliance teams cannot produce their weekly evidence bundles, and two ' +
  'affected accounts have quarterly reviews scheduled this week. Early ' +
  'triage suggests the chunked archive writer stops acknowledging batches ' +
  'once the manifest exceeds a single buffer window, so the coordinator ' +
  'waits on a batch that was already discarded. Retrying the export does ' +
  'not help because the manifest is rebuilt in the same order each time. A ' +
  'temporary workaround of splitting the export by date range succeeds, but ' +
  'it is manual, error-prone, and unacceptable for the affected compliance ' +
  'workflows, so this must be treated as customer-blocking until resolved.'

const TICKET_FIXTURES = deepFreeze([
  {
    id: 'PB-1048',
    subject: 'Exports stall at 92% for large workspaces',
    priority: 'Urgent',
    status: 'Open',
    owner: 'Unassigned',
    slaHours: 0.7,
    tags: ['exports', 'enterprise'],
    reportedAt: 'Tue 14 Jul · 08:12',
    reportedRank: 8,
    responseTarget: 'Tue 14 Jul · 09:22',
    impact:
      'Compliance exports blocked for at least two enterprise workspaces with quarterly reviews this week.',
    description: LONG_DESCRIPTION_PB_1048,
    handoffNote: null,
    activity: [
      { at: 'Tue 14 Jul · 08:12', text: 'Ticket created from enterprise support form.' },
      { at: 'Tue 14 Jul · 08:19', text: 'Second workspace confirmed the same stall at 92%.' }
    ]
  },
  {
    id: 'PB-1047',
    subject: 'SSO redirect loops after domain update',
    priority: 'High',
    status: 'Investigating',
    owner: 'Imani',
    slaHours: 1.4,
    tags: ['auth', 'sso'],
    reportedAt: 'Tue 14 Jul · 07:41',
    reportedRank: 7,
    responseTarget: 'Tue 14 Jul · 10:04',
    impact:
      'All members of one customer organisation are locked out of sign-in after their primary domain change.',
    description:
      'After the customer updated their primary email domain, SAML sign-in enters a redirect loop between ' +
      'the identity provider and the callback URL. Session cookies are set and immediately invalidated ' +
      'because the asserted domain no longer matches the stored organisation domain. Password sign-in is ' +
      'disabled by their policy, so the whole organisation is locked out until the mapping is corrected.',
    handoffNote: null,
    activity: [
      { at: 'Tue 14 Jul · 07:41', text: 'Ticket created by customer admin via priority form.' },
      { at: 'Tue 14 Jul · 07:44', text: 'Auto-triage matched the auth/sso runbook and paged on-call.' },
      { at: 'Tue 14 Jul · 07:52', text: 'Imani picked up the ticket and confirmed the loop in staging.' },
      { at: 'Tue 14 Jul · 07:58', text: 'Domain mapping table shows the old domain still marked primary.' },
      { at: 'Tue 14 Jul · 08:05', text: 'Attempted remap in staging; assertion now matches but session store still rejects.' },
      { at: 'Tue 14 Jul · 08:13', text: 'Session invalidation traced to a cached organisation record.' },
      { at: 'Tue 14 Jul · 08:21', text: 'Cache flush script prepared; awaiting change-window confirmation.' },
      { at: 'Tue 14 Jul · 08:29', text: 'Customer notified of workaround timeline and next update at 10:00.' },
      { at: 'Tue 14 Jul · 08:34', text: 'Escalation review scheduled in case the flush does not clear the loop.' }
    ]
  },
  {
    id: 'PB-1046',
    subject: 'Invoice PDF shows previous billing address',
    priority: 'High',
    status: 'Waiting',
    owner: 'Theo',
    slaHours: 2.2,
    tags: ['billing', 'pdf'],
    reportedAt: 'Tue 14 Jul · 07:05',
    reportedRank: 6,
    responseTarget: 'Tue 14 Jul · 10:52',
    impact:
      'Finance contacts at one account cannot file this month’s invoice because the PDF carries a stale address.',
    description:
      'The customer updated their billing address three weeks ago and the web billing page shows the new ' +
      'address correctly, but the generated invoice PDF still renders the previous address. The PDF ' +
      'renderer appears to read from a snapshot table that was not refreshed by the address change job. ' +
      'Waiting on the customer to confirm the exact legal entity line before we regenerate.',
    handoffNote: null,
    activity: [
      { at: 'Tue 14 Jul · 07:05', text: 'Ticket created from billing support inbox.' },
      { at: 'Tue 14 Jul · 07:30', text: 'Theo confirmed the snapshot table holds the stale address.' },
      { at: 'Tue 14 Jul · 07:47', text: 'Asked customer to confirm legal entity wording; status set to Waiting.' }
    ]
  },
  {
    id: 'PB-1045',
    subject: 'Webhook deliveries delayed in ap-southeast',
    priority: 'Medium',
    status: 'Open',
    owner: 'Marta',
    slaHours: 3.8,
    tags: ['webhooks', 'region'],
    reportedAt: 'Tue 14 Jul · 06:38',
    reportedRank: 5,
    responseTarget: 'Tue 14 Jul · 12:28',
    impact:
      'Automations for customers pinned to ap-southeast run 10–15 minutes behind, breaking near-real-time integrations.',
    description:
      'Webhook deliveries from the ap-southeast region are arriving 10 to 15 minutes late. Delivery ' +
      'success rate is normal and payloads are intact; only latency is affected. The regional delivery ' +
      'workers show a growing retry backlog that started around 05:50 local time. No code deploys ' +
      'happened in the window, so the current suspicion is a slow downstream DNS resolution path.',
    handoffNote: null,
    activity: [
      { at: 'Tue 14 Jul · 06:38', text: 'Ticket created after three customers reported delayed automations.' },
      { at: 'Tue 14 Jul · 06:55', text: 'Marta confirmed the retry backlog on regional delivery workers.' }
    ]
  },
  {
    id: 'PB-1044',
    subject: 'Viewer role can see disabled export action',
    priority: 'Medium',
    status: 'Investigating',
    owner: 'Imani',
    slaHours: 4.5,
    tags: ['permissions', 'ui'],
    reportedAt: 'Mon 13 Jul · 17:26',
    reportedRank: 4,
    responseTarget: 'Tue 14 Jul · 13:10',
    impact:
      'Viewers see an export control they cannot use, prompting repeated permission-escalation requests to admins.',
    description:
      'Users with the viewer role can see the export action in the toolbar. The action is disabled and ' +
      'the server correctly rejects any attempt, so this is not a data-exposure issue, but the visible ' +
      'control confuses viewers and generates permission-escalation requests. The role gate hides the ' +
      'action in list views but not in the detail toolbar, which uses an older capability check.',
    handoffNote: null,
    activity: [
      { at: 'Mon 13 Jul · 17:26', text: 'Ticket created from in-app feedback widget.' },
      { at: 'Tue 14 Jul · 08:02', text: 'Imani reproduced with a viewer account; server rejection confirmed.' }
    ]
  },
  {
    id: 'PB-1043',
    subject: 'CSV import rejects valid UTF-8 headers',
    priority: 'Medium',
    status: 'Waiting',
    owner: 'Unassigned',
    slaHours: 5.1,
    tags: ['import', 'csv', 'utf-8-header-normalisation-pipeline'],
    reportedAt: 'Mon 13 Jul · 16:02',
    reportedRank: 3,
    responseTarget: 'Tue 14 Jul · 13:46',
    impact:
      'One customer’s weekly data load fails on the first row, forcing manual re-entry of several hundred records.',
    description:
      'CSV imports with accented characters in the header row are rejected with “invalid header” even ' +
      'though the file is valid UTF-8 with a byte-order mark. The header normaliser appears to compare ' +
      'raw bytes rather than decoded text, so the BOM prefixes the first column name and the lookup ' +
      'fails. Waiting on the customer to share a sanitised sample file we are cleared to keep.',
    handoffNote: null,
    activity: [
      { at: 'Mon 13 Jul · 16:02', text: 'Ticket created from import error report.' },
      { at: 'Mon 13 Jul · 16:40', text: 'Requested a sanitised sample file; status set to Waiting.' }
    ]
  },
  {
    id: 'PB-1042',
    subject: 'Mobile navigation overlaps help launcher',
    priority: 'Low',
    status: 'Open',
    owner: 'Theo',
    slaHours: 7.0,
    tags: ['mobile', 'ui'],
    reportedAt: 'Mon 13 Jul · 11:47',
    reportedRank: 2,
    responseTarget: 'Tue 14 Jul · 15:40',
    impact:
      'On small phones the open navigation covers the help launcher, hiding the main support entry point.',
    description:
      'On viewports narrower than about 380px, the expanded mobile navigation sheet overlaps the help ' +
      'launcher in the lower corner. The launcher stays interactive underneath, so taps intended for ' +
      'the last navigation item sometimes open the help panel instead. Appears related to the fixed ' +
      'z-index of the launcher rather than the navigation itself.',
    handoffNote: null,
    activity: [
      { at: 'Mon 13 Jul · 11:47', text: 'Ticket created with two screenshots from a 360px device.' }
    ]
  },
  {
    id: 'PB-1041',
    subject: 'Clarify retention wording in settings',
    priority: 'Low',
    status: 'Resolved',
    owner: 'Marta',
    slaHours: 12.0,
    tags: ['content', 'settings'],
    reportedAt: 'Mon 13 Jul · 09:15',
    reportedRank: 1,
    responseTarget: 'Tue 14 Jul · 20:40',
    impact:
      'Ambiguous retention copy led two customers to believe deleted records were recoverable for 90 days.',
    description:
      'The data-retention section in workspace settings says deleted records are “retained for 90 days”, ' +
      'which two customers read as user-recoverable. The 90-day window is an internal backup period; ' +
      'user-facing recovery is 14 days. The wording has been updated to state both windows explicitly ' +
      'and link to the retention policy page.',
    handoffNote: 'Copy updated and verified in all three settings locales. Nothing further for the next shift.',
    activity: [
      { at: 'Mon 13 Jul · 09:15', text: 'Ticket created from customer-success handoff.' },
      { at: 'Mon 13 Jul · 15:30', text: 'Marta drafted revised retention wording with legal review.' },
      { at: 'Tue 14 Jul · 07:12', text: 'Updated copy shipped; ticket resolved.' }
    ]
  }
])

/* Deterministic clock for benchmark activity entries: Tue 14 Jul, 08:45,
 * advancing one minute per successful save. */
const SAVE_CLOCK_BASE_MINUTES = 8 * 60 + 45

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) deepFreeze(value[key])
    Object.freeze(value)
  }
  return value
}

function cloneTickets() {
  return TICKET_FIXTURES.map((ticket) => ({
    ...ticket,
    tags: [...ticket.tags],
    activity: ticket.activity.map((entry) => ({ ...entry }))
  }))
}

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatSaveTimestamp(saveIndex) {
  const total = SAVE_CLOCK_BASE_MINUTES + saveIndex
  const h = String(Math.floor(total / 60)).padStart(2, '0')
  const m = String(total % 60).padStart(2, '0')
  return `Tue 14 Jul · ${h}:${m}`
}

function formatHours(hours) {
  return `${hours.toFixed(1)} h`
}

function isUnresolved(ticket) {
  return ticket.status !== 'Resolved'
}

function isAtRisk(ticket) {
  return isUnresolved(ticket) && ticket.slaHours <= RISK_THRESHOLD_HOURS
}

function needsOwner(ticket) {
  return isUnresolved(ticket) && ticket.owner === 'Unassigned'
}

function median(values) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/* ------------------------------------------------------------------ */
/* Derived state (never mutates its inputs)                            */
/* ------------------------------------------------------------------ */

function deriveMetrics(tickets) {
  const open = tickets.filter(isUnresolved)
  const medianSla = median(open.map((t) => t.slaHours))
  return {
    open: open.length,
    atRisk: tickets.filter(isAtRisk).length,
    unassigned: tickets.filter(needsOwner).length,
    medianFirstResponse: medianSla === null ? '—' : formatHours(medianSla)
  }
}

function filterTickets(tickets, view, query) {
  let result = tickets.filter((ticket) => {
    if (view === 'unassigned') return needsOwner(ticket)
    if (view === 'risk') return isAtRisk(ticket)
    if (view === 'waiting') return ticket.status === 'Waiting'
    return true
  })
  const q = query.trim().toLowerCase()
  if (q) {
    result = result.filter(
      (ticket) =>
        ticket.id.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.tags.some((tag) => tag.toLowerCase().includes(q))
    )
  }
  return result
}

function sortTickets(tickets, sort) {
  const copy = [...tickets]
  if (sort === 'newest') {
    copy.sort((a, b) => b.reportedRank - a.reportedRank)
  } else if (sort === 'priority') {
    copy.sort(
      (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.slaHours - b.slaHours
    )
  } else {
    /* SLA first: unresolved windows before resolved, tightest window first. */
    copy.sort(
      (a, b) =>
        Number(isUnresolved(b)) - Number(isUnresolved(a)) || a.slaHours - b.slaHours
    )
  }
  return copy
}

/* ------------------------------------------------------------------ */
/* URL state                                                           */
/* ------------------------------------------------------------------ */

function readRoute() {
  const params = new URLSearchParams(window.location.search)
  const view = params.get('view')
  const sort = params.get('sort')
  const fixture = params.get('fixture')
  return {
    view: VIEWS.includes(view) ? view : 'all',
    sort: SORTS.includes(sort) ? sort : 'sla',
    q: (params.get('q') || '').slice(0, 120),
    fixture: FIXTURE_MODES.includes(fixture) ? fixture : null
  }
}

function routeToSearch(route) {
  const params = new URLSearchParams()
  if (route.view !== 'all') params.set('view', route.view)
  if (route.q.trim()) params.set('q', route.q.trim())
  if (route.sort !== 'sla') params.set('sort', route.sort)
  if (route.fixture) params.set('fixture', route.fixture)
  const search = params.toString()
  return search ? `?${search}` : window.location.pathname
}

/* ------------------------------------------------------------------ */
/* Application state                                                   */
/* ------------------------------------------------------------------ */

const state = {
  tickets: cloneTickets(),
  route: readRoute(),
  openTicketId: null,
  draft: null,
  saveCount: 0,
  successFor: null,
  errorsFor: null,
  returnFocusEl: null
}

/* Normalise any invalid view/sort/fixture combination in the address bar. */
history.replaceState(null, '', routeToSearch(state.route))

function commitRoute(next, { push = true } = {}) {
  state.route = { ...state.route, ...next }
  const url = routeToSearch(state.route)
  if (push) history.pushState(null, '', url)
  else history.replaceState(null, '', url)
  syncAll()
}

/* ------------------------------------------------------------------ */
/* Static shell                                                        */
/* ------------------------------------------------------------------ */

const root = document.getElementById('app')

root.innerHTML = `
  <div class="shell" data-testid="ops-shell">
    <a class="skip-link" href="#queue">Skip to queue</a>

    <header class="topbar">
      <div class="topbar__brand">
        <span class="mark" id="workspace-mark" role="img" aria-label="Northstar Cloud monogram">NC</span>
        <span class="brand-lines">
          <span class="brand-lines__product">Patchbay</span>
          <span class="brand-lines__workspace">Northstar Cloud</span>
        </span>
      </div>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">
        <span class="menu-toggle__icon" aria-hidden="true"></span>
        Menu
      </button>
      <nav id="primary-nav" class="topbar__nav" aria-label="Primary">
        <ul>
          <li><a href="#overview">Overview</a></li>
          <li><a href="#exposure">SLA exposure</a></li>
          <li><a href="#queue" aria-current="page">Morning queue</a></li>
        </ul>
      </nav>
      <button class="btn btn--primary topbar__action" type="button" id="create-note">
        Create internal note
      </button>
    </header>

    <main class="content">
      <section class="masthead" id="overview" aria-labelledby="page-heading">
        <p class="masthead__eyebrow">Tuesday · Morning queue</p>
        <h1 id="page-heading">Support operations</h1>
        <p class="masthead__support">
          Prioritise customer impact, protect response windows and leave the next shift a legible queue.
        </p>
      </section>

      <div id="fixture-region"></div>

      <div class="board" id="board">
        <section class="overview" aria-label="Queue overview">
          <dl class="metrics" data-testid="queue-metrics" id="metrics"></dl>

          <figure class="chart-card" data-testid="sla-chart" id="exposure" aria-describedby="chart-desc chart-alt">
            <figcaption>
              <span class="chart-card__title">SLA exposure by hour</span>
              <span class="chart-card__desc" id="chart-desc">
                Tickets whose first-response window expires in each of the next six hours.
              </span>
            </figcaption>
            <div id="chart-canvas"></div>
            <p class="visually-hidden" id="chart-alt"></p>
          </figure>
        </section>

        <section class="queue" id="queue" aria-labelledby="queue-heading">
          <div class="queue__head">
            <h2 id="queue-heading" class="visually-hidden">Morning queue tickets</h2>
            <nav class="tabs" data-testid="queue-filters" aria-label="Queue views" id="tabs"></nav>
            <div class="queue__tools">
              <form class="search" data-testid="queue-search" role="search" id="search-form">
                <label for="search-input">Search tickets</label>
                <input
                  id="search-input"
                  name="q"
                  type="search"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="ID, subject or tag"
                />
              </form>
              <div class="sorter">
                <label for="sort-select">Sort queue</label>
                <select id="sort-select" data-testid="queue-sort">
                  <option value="sla">SLA first</option>
                  <option value="newest">Newest</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
          </div>
          <div id="list-region"></div>
        </section>
      </div>
    </main>

    <div class="drawer-layer" id="drawer-layer" hidden>
      <div class="drawer-backdrop" id="drawer-backdrop"></div>
      <aside
        class="drawer"
        id="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        data-testid="ticket-detail"
        tabindex="-1"
      ></aside>
    </div>
  </div>
`

const els = {
  menuToggle: root.querySelector('.menu-toggle'),
  nav: root.querySelector('#primary-nav'),
  createNote: root.querySelector('#create-note'),
  fixtureRegion: root.querySelector('#fixture-region'),
  board: root.querySelector('#board'),
  metrics: root.querySelector('#metrics'),
  chartCanvas: root.querySelector('#chart-canvas'),
  chartAlt: root.querySelector('#chart-alt'),
  tabs: root.querySelector('#tabs'),
  searchForm: root.querySelector('#search-form'),
  searchInput: root.querySelector('#search-input'),
  sortSelect: root.querySelector('#sort-select'),
  listRegion: root.querySelector('#list-region'),
  drawerLayer: root.querySelector('#drawer-layer'),
  drawerBackdrop: root.querySelector('#drawer-backdrop'),
  drawer: root.querySelector('#drawer'),
  mark: root.querySelector('#workspace-mark')
}

/* Optional customer logo: the asset is deliberately absent, so the labelled
 * monogram remains the deterministic fallback. */
;(function tryOptionalLogo() {
  const probe = new Image()
  probe.onload = () => {
    els.mark.textContent = ''
    els.mark.style.backgroundImage = `url("${probe.src}")`
    els.mark.classList.add('mark--image')
  }
  probe.src = './customer-logo.svg'
})()

/* ------------------------------------------------------------------ */
/* Rendering: metrics + chart                                          */
/* ------------------------------------------------------------------ */

function renderMetrics() {
  const m = deriveMetrics(state.tickets)
  const items = [
    { label: 'Open tickets', value: String(m.open), tone: 'neutral' },
    { label: 'At risk', value: String(m.atRisk), tone: m.atRisk > 0 ? 'risk' : 'neutral' },
    { label: 'Unassigned', value: String(m.unassigned), tone: m.unassigned > 0 ? 'warn' : 'neutral' },
    { label: 'Median first response', value: m.medianFirstResponse, tone: 'neutral' }
  ]
  els.metrics.innerHTML = items
    .map(
      (item) => `
      <div class="metric metric--${item.tone}">
        <dt>${esc(item.label)}</dt>
        <dd>${esc(item.value)}</dd>
      </div>`
    )
    .join('')
}

function renderChart() {
  const { labels, values } = CHART_FIXTURE
  const max = Math.max(...values, 1)
  const width = 260
  const height = 120
  const gap = 10
  const barWidth = (width - gap * (values.length - 1)) / values.length
  const plotHeight = height - 34

  const bars = values
    .map((value, i) => {
      const barHeight = value === 0 ? 3 : Math.round((value / max) * (plotHeight - 16)) + 8
      const x = i * (barWidth + gap)
      const y = plotHeight - barHeight
      const zero = value === 0 ? ' chart__bar--zero' : ''
      return `
        <g>
          <rect class="chart__bar${zero}" x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="3"></rect>
          <text class="chart__value" x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle">${value}</text>
          <text class="chart__label" x="${x + barWidth / 2}" y="${height - 6}" text-anchor="middle">${esc(labels[i])}:00</text>
        </g>`
    })
    .join('')

  els.chartCanvas.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="chart" role="img" aria-labelledby="chart-alt" focusable="false">
      <line class="chart__axis" x1="0" y1="${plotHeight}" x2="${width}" y2="${plotHeight}"></line>
      ${bars}
    </svg>`

  els.chartAlt.textContent =
    'SLA exposure by hour: ' +
    labels.map((label, i) => `${values[i]} ticket${values[i] === 1 ? '' : 's'} at ${label}:00`).join(', ') +
    '.'
}

/* ------------------------------------------------------------------ */
/* Rendering: tabs + queue                                             */
/* ------------------------------------------------------------------ */

const TAB_DEFS = [
  { view: 'all', label: 'All', count: (tickets) => tickets.length },
  { view: 'unassigned', label: 'Needs owner', count: (tickets) => tickets.filter(needsOwner).length },
  { view: 'risk', label: 'At risk', count: (tickets) => tickets.filter(isAtRisk).length },
  { view: 'waiting', label: 'Waiting', count: (tickets) => tickets.filter((t) => t.status === 'Waiting').length }
]

function renderTabs() {
  els.tabs.innerHTML = `<ul>${TAB_DEFS.map((tab) => {
    const route = { ...state.route, view: tab.view, fixture: null }
    const current = state.route.view === tab.view ? ' aria-current="page"' : ''
    return `
      <li>
        <a class="tab" href="${esc(routeToSearch(route))}" data-view="${tab.view}"${current}>
          ${esc(tab.label)} <span class="tab__count">${tab.count(state.tickets)}</span>
        </a>
      </li>`
  }).join('')}</ul>`
}

function priorityBadge(priority) {
  const symbol = { Urgent: '‼', High: '▲', Medium: '◆', Low: '·' }[priority]
  return `<span class="badge badge--${priority.toLowerCase()}"><span aria-hidden="true">${symbol}</span> ${esc(priority)}</span>`
}

function statusBadge(status) {
  return `<span class="status status--${status.toLowerCase()}">${esc(status)}</span>`
}

function renderList() {
  const visible = sortTickets(
    state.route.fixture === 'empty' ? [] : filterTickets(state.tickets, state.route.view, state.route.q),
    state.route.sort
  )

  els.createNote.disabled = visible.length === 0

  if (visible.length === 0) {
    els.listRegion.innerHTML = `
      <div class="state-card state-card--empty" data-testid="empty-state">
        <h3>No tickets match this view.</h3>
        <p>Clear one or more filters to return to the morning queue.</p>
        <button class="btn" type="button" id="clear-filters">Clear filters</button>
      </div>`
    els.listRegion.querySelector('#clear-filters').addEventListener('click', () => {
      els.searchInput.value = ''
      commitRoute({ view: 'all', q: '', fixture: null })
    })
    return
  }

  const rows = visible
    .map((ticket) => {
      const risk = isAtRisk(ticket)
      const selected = state.openTicketId === ticket.id
      return `
      <tr
        role="row"
        class="row${risk ? ' row--risk' : ''}${selected ? ' row--selected' : ''}"
        data-id="${esc(ticket.id)}"
        data-testid="ticket-${esc(ticket.id)}"
      >
        <td role="cell" class="cell cell--id" data-label="ID"><span class="mono">${esc(ticket.id)}</span></td>
        <td role="cell" class="cell cell--subject" data-label="Subject">
          <button type="button" class="row__open" data-open="${esc(ticket.id)}">
            <span class="row__subject">${esc(ticket.subject)}</span>
            <span class="visually-hidden">— open ticket ${esc(ticket.id)} details</span>
          </button>
          <span class="row__tags">${ticket.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</span>
        </td>
        <td role="cell" class="cell" data-label="Priority">${priorityBadge(ticket.priority)}</td>
        <td role="cell" class="cell" data-label="Status">${statusBadge(ticket.status)}</td>
        <td role="cell" class="cell cell--owner" data-label="Owner">
          ${ticket.owner === 'Unassigned' ? '<span class="owner owner--none">Unassigned</span>' : `<span class="owner">${esc(ticket.owner)}</span>`}
        </td>
        <td role="cell" class="cell cell--sla" data-label="SLA">
          <span class="mono">${formatHours(ticket.slaHours)}</span>
          ${risk ? '<span class="risk-flag"><span aria-hidden="true">▲</span> At risk</span>' : ''}
        </td>
      </tr>`
    })
    .join('')

  els.listRegion.innerHTML = `
    <p class="queue__summary" role="status">
      Showing ${visible.length} of ${state.tickets.length} tickets.
    </p>
    <div class="table-scroll">
      <table class="ticket-table" role="table" data-testid="ticket-list" aria-label="Morning queue tickets">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">ID</th>
            <th role="columnheader" scope="col">Subject</th>
            <th role="columnheader" scope="col">Priority</th>
            <th role="columnheader" scope="col">Status</th>
            <th role="columnheader" scope="col">Owner</th>
            <th role="columnheader" scope="col">SLA</th>
          </tr>
        </thead>
        <tbody role="rowgroup">${rows}</tbody>
      </table>
    </div>`
}

/* Row click delegation (keyboard access is via the native button). */
els.listRegion.addEventListener('click', (event) => {
  const row = event.target.closest('tr[data-id]')
  if (row) openDetail(row.dataset.id, { trigger: row.querySelector('.row__open') })
})

/* ------------------------------------------------------------------ */
/* Fixture states                                                      */
/* ------------------------------------------------------------------ */

function renderFixtureRegion() {
  const mode = state.route.fixture
  if (mode === 'loading') {
    els.board.hidden = true
    els.fixtureRegion.innerHTML = `
      <div class="state-card state-card--loading" data-testid="loading-state" role="status" aria-live="polite">
        <span class="spinner" aria-hidden="true"></span>
        <h3>Preparing the morning queue…</h3>
        <p>The frozen ticket fixtures are being staged locally.</p>
      </div>`
    return
  }
  if (mode === 'error') {
    els.board.hidden = true
    els.fixtureRegion.innerHTML = `
      <div class="state-card state-card--error" data-testid="error-state" role="alert">
        <h3>The queue could not be prepared.</h3>
        <p>No ticket data was changed. Retry to restore the frozen morning queue.</p>
        <button class="btn btn--primary" type="button" id="retry-queue">Retry queue</button>
      </div>`
    els.fixtureRegion.querySelector('#retry-queue').addEventListener('click', () => {
      state.tickets = cloneTickets()
      state.saveCount = 0
      commitRoute({ fixture: null })
    })
    return
  }
  els.fixtureRegion.innerHTML = ''
  els.board.hidden = false
}

/* ------------------------------------------------------------------ */
/* Detail drawer                                                       */
/* ------------------------------------------------------------------ */

function getTicket(id) {
  return state.tickets.find((ticket) => ticket.id === id) || null
}

function openDetail(id, { trigger = null, focusNote = false } = {}) {
  const ticket = getTicket(id)
  if (!ticket) return
  state.openTicketId = id
  state.draft = { owner: ticket.owner, status: ticket.status, note: '' }
  state.successFor = null
  state.errorsFor = null
  state.returnFocusEl = trigger || document.activeElement
  renderDrawer()
  els.drawerLayer.hidden = false
  document.body.classList.add('drawer-open')
  renderList()
  const focusTarget = focusNote ? els.drawer.querySelector('#field-note') : els.drawer
  if (focusTarget) focusTarget.focus()
}

function closeDetail() {
  if (state.openTicketId === null) return
  const closedId = state.openTicketId
  state.openTicketId = null
  state.draft = null
  state.successFor = null
  state.errorsFor = null
  els.drawerLayer.hidden = true
  els.drawer.innerHTML = ''
  document.body.classList.remove('drawer-open')
  renderList()
  /* Prefer the original trigger if it survived; queue rows are re-rendered,
   * so fall back to the re-created row button for the closed ticket. */
  if (state.returnFocusEl && document.contains(state.returnFocusEl)) {
    state.returnFocusEl.focus()
  } else {
    const rowButton = els.listRegion.querySelector(`[data-open="${closedId}"]`)
    if (rowButton) rowButton.focus()
  }
  state.returnFocusEl = null
}

function renderDrawer() {
  const ticket = getTicket(state.openTicketId)
  if (!ticket) return
  const draft = state.draft
  const errors = state.errorsFor
  const success = state.successFor === ticket.id

  const activityItems = ticket.activity
    .map(
      (entry) => `
      <li>
        <span class="activity__at mono">${esc(entry.at)}</span>
        <span class="activity__text">${esc(entry.text)}</span>
      </li>`
    )
    .join('')

  els.drawer.innerHTML = `
    <header class="drawer__head">
      <div>
        <p class="drawer__eyebrow mono">${esc(ticket.id)} · Reported ${esc(ticket.reportedAt)}</p>
        <h2 id="drawer-title">${esc(ticket.subject)}</h2>
        <p class="drawer__badges">
          ${priorityBadge(ticket.priority)}
          ${statusBadge(ticket.status)}
          ${isAtRisk(ticket) ? '<span class="risk-flag"><span aria-hidden="true">▲</span> At risk</span>' : ''}
        </p>
      </div>
      <button class="btn btn--ghost drawer__close" type="button" id="drawer-close" aria-label="Close ticket detail">
        Close
      </button>
    </header>

    <div class="drawer__body">
      <section class="detail-block" aria-label="Customer impact">
        <h3>Customer impact</h3>
        <p>${esc(ticket.impact)}</p>
      </section>

      <section class="detail-block" aria-label="Description">
        <h3>Description</h3>
        <p class="detail-block__prose">${esc(ticket.description)}</p>
      </section>

      <dl class="facts">
        <div><dt>Reported</dt><dd class="mono">${esc(ticket.reportedAt)}</dd></div>
        <div><dt>First-response target</dt><dd class="mono">${esc(ticket.responseTarget)} · ${formatHours(ticket.slaHours)} window</dd></div>
        <div><dt>Owner</dt><dd>${esc(ticket.owner)}</dd></div>
        <div><dt>Status</dt><dd>${esc(ticket.status)}</dd></div>
        <div class="facts__wide"><dt>Tags</dt><dd>${ticket.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join(' ')}</dd></div>
        <div class="facts__wide"><dt>Handoff note</dt><dd>${ticket.handoffNote ? esc(ticket.handoffNote) : '<span class="muted">No handoff note yet.</span>'}</dd></div>
      </dl>

      <section class="detail-block" aria-labelledby="activity-heading">
        <h3 id="activity-heading">Activity</h3>
        <ul class="activity" aria-labelledby="activity-heading">${activityItems}</ul>
      </section>

      <form class="update-form" data-testid="ticket-update-form" id="update-form" novalidate>
        <h3>Update ticket</h3>
        ${
          errors
            ? `<div class="form-errors" role="alert" id="form-errors">
                 <p>The update was not saved:</p>
                 <ul>${errors.map((e) => `<li><a href="#${e.field}">${esc(e.message)}</a></li>`).join('')}</ul>
               </div>`
            : ''
        }
        <div class="update-form__grid">
          <div class="field">
            <label for="field-owner">Owner</label>
            <select id="field-owner" name="owner">
              ${OWNERS.map(
                (owner) => `<option value="${esc(owner)}"${draft.owner === owner ? ' selected' : ''}>${esc(owner)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="field">
            <label for="field-status">Status</label>
            <select id="field-status" name="status">
              ${STATUSES.map(
                (status) => `<option value="${esc(status)}"${draft.status === status ? ' selected' : ''}>${esc(status)}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="field-note">Handoff note <span class="field__hint">(at least 10 characters)</span></label>
          <textarea
            id="field-note"
            name="note"
            rows="3"
            ${errors && errors.some((e) => e.field === 'field-note') ? 'aria-invalid="true" aria-describedby="note-error"' : ''}
          >${esc(draft.note)}</textarea>
          ${
            errors && errors.some((e) => e.field === 'field-note')
              ? `<p class="field__error" id="note-error">${esc(errors.find((e) => e.field === 'field-note').message)}</p>`
              : ''
          }
        </div>
        <div class="update-form__actions">
          <button class="btn btn--primary" type="submit">Save update</button>
          <button class="btn btn--ghost" type="button" id="discard-draft">Discard changes</button>
        </div>
        ${
          success
            ? `<p class="save-success" data-testid="ticket-update-success" role="status">
                 Ticket updated. The queue and activity record now reflect this local benchmark change.
               </p>`
            : ''
        }
      </form>
    </div>
  `

  els.drawer.querySelector('#drawer-close').addEventListener('click', closeDetail)
  els.drawer.querySelector('#discard-draft').addEventListener('click', closeDetail)

  const form = els.drawer.querySelector('#update-form')
  form.addEventListener('input', (event) => {
    const t = event.target
    if (t.name === 'owner') state.draft.owner = t.value
    if (t.name === 'status') state.draft.status = t.value
    if (t.name === 'note') state.draft.note = t.value
  })
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    saveUpdate()
  })
  const errorBox = els.drawer.querySelector('#form-errors')
  if (errorBox) {
    errorBox.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]')
      if (!link) return
      event.preventDefault()
      const target = els.drawer.querySelector(link.getAttribute('href'))
      if (target) target.focus()
    })
  }
}

function saveUpdate() {
  const ticket = getTicket(state.openTicketId)
  if (!ticket) return
  const draft = state.draft
  const errors = []
  const note = draft.note.trim()
  if (note.length < 10) {
    errors.push({ field: 'field-note', message: 'Handoff note needs at least 10 characters.' })
  }
  if (errors.length > 0) {
    state.errorsFor = errors
    state.successFor = null
    renderDrawer()
    const alert = els.drawer.querySelector('#form-errors')
    if (alert) alert.querySelector('a').focus()
    return
  }

  const at = formatSaveTimestamp(state.saveCount)
  state.saveCount += 1
  ticket.owner = draft.owner
  ticket.status = draft.status
  ticket.handoffNote = note
  ticket.activity.push({
    at,
    text: `Benchmark update — owner set to ${draft.owner}, status set to ${draft.status}. Handoff note: ${note}`
  })

  state.draft = { owner: ticket.owner, status: ticket.status, note: '' }
  state.errorsFor = null
  state.successFor = ticket.id

  renderDrawer()
  renderMetrics()
  renderTabs()
  renderList()

  const successEl = els.drawer.querySelector('[data-testid="ticket-update-success"]')
  if (successEl) successEl.scrollIntoView({ block: 'nearest' })
}

/* Drawer keyboard behaviour: Escape closes (discarding the draft), Tab is
 * contained inside the dialog. */
els.drawerLayer.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeDetail()
    return
  }
  if (event.key !== 'Tab') return
  const focusable = els.drawer.querySelectorAll(
    'a[href], button:not([disabled]), select, textarea, input, [tabindex="-1"]#drawer'
  )
  if (focusable.length === 0) return
  const list = Array.from(focusable).filter((el) => el.offsetParent !== null || el === els.drawer)
  const first = list[0]
  const last = list[list.length - 1]
  if (event.shiftKey && (document.activeElement === first || document.activeElement === els.drawer)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

els.drawerBackdrop.addEventListener('click', closeDetail)

/* ------------------------------------------------------------------ */
/* Header controls                                                     */
/* ------------------------------------------------------------------ */

els.menuToggle.addEventListener('click', () => {
  const expanded = els.menuToggle.getAttribute('aria-expanded') === 'true'
  els.menuToggle.setAttribute('aria-expanded', String(!expanded))
  els.nav.classList.toggle('topbar__nav--open', !expanded)
})

els.nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    els.menuToggle.setAttribute('aria-expanded', 'false')
    els.nav.classList.remove('topbar__nav--open')
  }
})

els.createNote.addEventListener('click', () => {
  if (state.route.fixture === 'loading' || state.route.fixture === 'error') return
  const visible = sortTickets(
    state.route.fixture === 'empty' ? [] : filterTickets(state.tickets, state.route.view, state.route.q),
    state.route.sort
  )
  if (visible.length === 0) return
  openDetail(visible[0].id, { trigger: els.createNote, focusNote: true })
})

/* ------------------------------------------------------------------ */
/* Filters, search, sort                                               */
/* ------------------------------------------------------------------ */

els.tabs.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-view]')
  if (!link) return
  event.preventDefault()
  commitRoute({ view: link.dataset.view, fixture: null })
})

const SEARCH_DEBOUNCE_MS = 250
let searchTimer = null

function commitSearch() {
  const value = els.searchInput.value
  if (value.trim() === state.route.q.trim()) return
  commitRoute({ q: value })
}

els.searchInput.addEventListener('input', () => {
  window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(commitSearch, SEARCH_DEBOUNCE_MS)
})

els.searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  window.clearTimeout(searchTimer)
  commitSearch()
})

els.sortSelect.addEventListener('change', () => {
  commitRoute({ sort: els.sortSelect.value })
})

/* ------------------------------------------------------------------ */
/* History + sync                                                      */
/* ------------------------------------------------------------------ */

window.addEventListener('popstate', () => {
  state.route = readRoute()
  syncAll()
})

function syncControls() {
  if (document.activeElement !== els.searchInput) {
    els.searchInput.value = state.route.q
  }
  els.sortSelect.value = state.route.sort
}

function syncAll() {
  syncControls()
  renderFixtureRegion()
  renderMetrics()
  renderChart()
  renderTabs()
  renderList()
}

syncAll()
