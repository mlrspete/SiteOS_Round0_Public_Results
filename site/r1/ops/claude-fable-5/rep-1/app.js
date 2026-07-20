/*
 * Patchbay — Support operations · Morning queue (Tuesday 14 July)
 * Entirely local, deterministic benchmark implementation. No network use.
 */

/* ------------------------------------------------------------------ */
/* Frozen fixtures                                                     */
/* ------------------------------------------------------------------ */

const OWNERS = Object.freeze(['Unassigned', 'Imani', 'Theo', 'Marta'])
const STATUSES = Object.freeze(['Open', 'Investigating', 'Waiting', 'Resolved'])
const PRIORITY_RANK = Object.freeze({ Urgent: 0, High: 1, Medium: 2, Low: 3 })
const AT_RISK_HOURS = 2.5

const CHART_FIXTURE = Object.freeze({
  labels: Object.freeze(['09', '10', '11', '12', '13', '14']),
  values: Object.freeze([3, 2, 1, 1, 0, 1]),
})

/*
 * reportedOrder is minutes-from-Monday-midnight, used only for the
 * deterministic "Newest" sort. Display strings are frozen text.
 */
const TICKET_FIXTURE = deepFreeze([
  {
    id: 'PB-1048',
    subject: 'Exports stall at 92% for large workspaces',
    priority: 'Urgent',
    status: 'Open',
    owner: 'Unassigned',
    slaHours: 0.7,
    tags: ['exports', 'enterprise'],
    customer: 'Halyard Freight',
    // Deliberately absent optional asset; the UI must fall back to a monogram.
    logo: './assets/customer-halyard.svg',
    impact:
      'Nightly workspace exports never complete for the three largest tenants, blocking their Tuesday reconciliation runs.',
    reported: 'Tue 14 Jul · 07:58',
    reportedOrder: 1918,
    target: 'Tue 14 Jul · 08:57',
    description:
      'Large workspaces consistently stall at 92% when generating a full export archive. The progress indicator reaches 92%, the job stays in the running state, and no archive is ever produced. Reproduced with the Halyard Freight workspace (41,000 records, 6.2 GB of attachments) and with two internal seed workspaces that were padded to a similar size. Smaller workspaces of under roughly five thousand records complete normally, which suggests the failure is tied to the attachment bundling pass rather than record serialisation. The worker log shows the bundler entering its final compaction step and then emitting no further lines; memory on the worker climbs steadily until the run is abandoned. Retrying the export produces an identical stall at the same percentage, so the behaviour is deterministic for a given workspace. Customer effect is severe: finance teams schedule reconciliation against the nightly archive, and three tenants have now missed two consecutive runs. A manual per-project export succeeds, which is the current workaround, but it requires an operator to babysit around forty separate jobs and stitch the results together by hand. We need either a fix to the compaction step or a supported chunked-export path before the next nightly window opens.',
    activity: [
      { time: 'Tue 14 Jul · 07:59', text: 'Ticket opened from the enterprise escalation form.' },
      { time: 'Tue 14 Jul · 08:04', text: 'Queue triage marked priority Urgent and flagged the first-response window.' },
    ],
  },
  {
    id: 'PB-1047',
    subject: 'SSO redirect loops after domain update',
    priority: 'High',
    status: 'Investigating',
    owner: 'Imani',
    slaHours: 1.4,
    tags: ['auth', 'sso'],
    customer: 'Bluefin Analytics',
    impact:
      'Every SSO sign-in for the affected tenant bounces between the identity provider and the app, locking out all seats.',
    reported: 'Tue 14 Jul · 07:31',
    reportedOrder: 1891,
    target: 'Tue 14 Jul · 09:39',
    description:
      'After the customer renamed their primary email domain, single sign-on now loops between our callback URL and their identity provider without ever establishing a session. The relay state carries the old domain, the provider rewrites it to the new one, and our audience check rejects the mismatch, restarting the flow. Password fallback is disabled for this tenant by policy, so the loop is a full lockout.',
    activity: [
      { time: 'Tue 14 Jul · 07:33', text: 'Ticket opened by workspace admin after the domain migration.' },
      { time: 'Tue 14 Jul · 07:36', text: 'Auto-rule attached the sso tag from the subject line.' },
      { time: 'Tue 14 Jul · 07:41', text: 'Imani picked up the ticket and set status Investigating.' },
      { time: 'Tue 14 Jul · 07:44', text: 'Imani requested a SAML trace from the tenant admin.' },
      { time: 'Tue 14 Jul · 07:52', text: 'Tenant admin attached the trace; audience mismatch confirmed on assertion 4.' },
      { time: 'Tue 14 Jul · 07:58', text: 'Imani reproduced the loop on the staging tenant with a renamed domain.' },
      { time: 'Tue 14 Jul · 08:03', text: 'Engineering thread opened to discuss relaxing the audience check during domain grace periods.' },
      { time: 'Tue 14 Jul · 08:07', text: 'Interim plan drafted: re-issue the service-provider metadata with both domains listed.' },
      { time: 'Tue 14 Jul · 08:11', text: 'Imani scheduled a follow-up call with the tenant admin for 09:00.' },
    ],
  },
  {
    id: 'PB-1046',
    subject: 'Invoice PDF shows previous billing address',
    priority: 'High',
    status: 'Waiting',
    owner: 'Theo',
    slaHours: 2.2,
    tags: ['billing', 'pdf'],
    customer: 'Coppersmith Legal',
    impact:
      'July invoices carry a superseded billing address, so the customer’s accounts team is rejecting them on receipt.',
    reported: 'Tue 14 Jul · 06:48',
    reportedOrder: 1848,
    target: 'Tue 14 Jul · 10:27',
    description:
      'The customer updated their billing address in workspace settings on 30 June, and the settings screen shows the new address correctly. The July invoice PDF, generated on 1 July, still renders the previous address in the remit-to block. The PDF pipeline appears to read from a cached billing profile snapshot rather than the live record. Waiting on the customer to confirm whether a re-issued corrected PDF will satisfy their accounts-payable checks or whether they also need the historical copy amended.',
    activity: [
      { time: 'Tue 14 Jul · 06:50', text: 'Ticket opened with the July invoice PDF attached.' },
      { time: 'Tue 14 Jul · 07:12', text: 'Theo confirmed the stale snapshot in the render cache and drafted a corrected invoice.' },
      { time: 'Tue 14 Jul · 07:15', text: 'Status set to Waiting pending customer confirmation of the re-issue.' },
    ],
  },
  {
    id: 'PB-1045',
    subject: 'Webhook deliveries delayed in ap-southeast',
    priority: 'Medium',
    status: 'Open',
    owner: 'Marta',
    slaHours: 3.8,
    tags: ['webhooks', 'region'],
    customer: 'Aster Labs',
    impact:
      'Webhook events in the ap-southeast region arrive 15–40 minutes late, so the customer’s downstream automation is firing on stale data.',
    reported: 'Tue 14 Jul · 06:04',
    reportedOrder: 1804,
    target: 'Tue 14 Jul · 12:03',
    description:
      'Delivery latency for webhooks originating in ap-southeast rose sharply at 04:20 local time and has stayed elevated since. Events are not lost — every delivery eventually lands with a valid signature — but the delay ranges from fifteen to forty minutes. Other regions are inside the normal two-second envelope. Dispatcher queue depth in the region is climbing in step with the delay, pointing at a consumer that stopped scaling rather than a network path issue.',
    activity: [
      { time: 'Tue 14 Jul · 06:06', text: 'Ticket opened; customer supplied delivery timestamps for twelve delayed events.' },
      { time: 'Tue 14 Jul · 06:31', text: 'Marta correlated the delay with regional dispatcher queue depth and took ownership.' },
    ],
  },
  {
    id: 'PB-1044',
    subject: 'Viewer role can see disabled export action',
    priority: 'Medium',
    status: 'Investigating',
    owner: 'Imani',
    slaHours: 4.5,
    tags: ['permissions', 'ui'],
    customer: 'Quill & Ledger',
    impact:
      'Viewers see an export button they can never use, prompting repeated internal support requests inside the customer’s team.',
    reported: 'Tue 14 Jul · 05:26',
    reportedOrder: 1766,
    target: 'Tue 14 Jul · 12:45',
    description:
      'Accounts holding only the viewer role see the workspace export action rendered in a disabled state instead of the action being removed entirely. The permission check that gates execution is correct — no viewer can trigger an export — but the visibility rule diverges from the documented behaviour, which states the action should be hidden. The customer’s internal help desk reports a steady trickle of “why is export greyed out for me” questions.',
    activity: [
      { time: 'Tue 14 Jul · 05:29', text: 'Ticket opened referencing the role-permissions documentation page.' },
      { time: 'Tue 14 Jul · 06:58', text: 'Imani reproduced with a seeded viewer account and set status Investigating.' },
    ],
  },
  {
    id: 'PB-1043',
    subject: 'CSV import rejects valid UTF-8 headers',
    priority: 'Medium',
    status: 'Waiting',
    owner: 'Unassigned',
    slaHours: 5.1,
    tags: ['import', 'csv', 'internationalisation-regression'],
    customer: 'Nordwind Retail',
    impact:
      'Imports with accented column headers fail validation, blocking the customer’s weekly catalogue upload.',
    reported: 'Mon 13 Jul · 21:33',
    reportedOrder: 1293,
    target: 'Tue 14 Jul · 13:21',
    description:
      'CSV files whose header row contains accented characters — for example “Größe” or “Catégorie” — are rejected with “header contains invalid characters”, even though the files are valid UTF-8 with a correct byte-order mark. The same files imported cleanly in June, so this looks like a regression in the header sanitiser. Waiting on the customer to confirm they can share a trimmed sample file that we may attach to the engineering issue.',
    activity: [
      { time: 'Mon 13 Jul · 21:36', text: 'Ticket opened with a redacted screenshot of the rejection banner.' },
      { time: 'Mon 13 Jul · 22:02', text: 'Night shift confirmed the June importer accepted an identical header row.' },
      { time: 'Tue 14 Jul · 05:44', text: 'Status set to Waiting for a shareable sample file; ticket left unowned for the morning shift.' },
    ],
  },
  {
    id: 'PB-1042',
    subject: 'Mobile navigation overlaps help launcher',
    priority: 'Low',
    status: 'Open',
    owner: 'Theo',
    slaHours: 7.0,
    tags: ['mobile', 'ui'],
    customer: 'Pinecone Health',
    impact:
      'On small phones the expanded navigation covers the help launcher, hiding the customer’s main support entry point.',
    reported: 'Mon 13 Jul · 18:05',
    reportedOrder: 1085,
    target: 'Tue 14 Jul · 15:15',
    description:
      'On viewports narrower than about 380 pixels, the expanded mobile navigation sheet extends over the floating help launcher in the bottom-right corner. The launcher remains in the tab order but is not visible, so users on smaller phones believe help is unavailable. Reported on two devices; reproduced in a narrow browser window.',
    activity: [
      { time: 'Mon 13 Jul · 18:09', text: 'Ticket opened with two annotated device screenshots.' },
      { time: 'Tue 14 Jul · 06:20', text: 'Theo confirmed the overlap in a 360 px viewport and queued a z-index review.' },
    ],
  },
  {
    id: 'PB-1041',
    subject: 'Clarify retention wording in settings',
    priority: 'Low',
    status: 'Resolved',
    owner: 'Marta',
    slaHours: 12.0,
    tags: ['content', 'settings'],
    customer: 'Vantage Media',
    impact:
      'Ambiguous retention copy caused the customer to believe deleted records were purged immediately rather than after the recovery window.',
    reported: 'Mon 13 Jul · 16:42',
    reportedOrder: 1002,
    target: 'Tue 14 Jul · 20:15',
    description:
      'The data-retention section in workspace settings says deleted records are “removed from the workspace”, which the customer read as immediate purge. In practice records enter a thirty-day recovery window first. The wording has been updated to state the recovery window explicitly, and the customer confirmed the new copy answers their audit question.',
    activity: [
      { time: 'Mon 13 Jul · 16:45', text: 'Ticket opened following an internal audit question.' },
      { time: 'Mon 13 Jul · 19:10', text: 'Marta proposed revised wording naming the thirty-day recovery window.' },
      { time: 'Tue 14 Jul · 07:05', text: 'Customer confirmed the revised copy; ticket resolved.' },
    ],
  },
])

const COPY = Object.freeze({
  product: 'Patchbay',
  workspace: 'Northstar Cloud',
  eyebrow: 'Tuesday · Morning queue',
  heading: 'Support operations',
  supporting:
    'Prioritise customer impact, protect response windows and leave the next shift a legible queue.',
  primaryAction: 'Create internal note',
  searchLabel: 'Search tickets',
  sortLabel: 'Sort queue',
  chartTitle: 'SLA exposure by hour',
  chartDescription:
    'Tickets whose first-response window expires in each of the next six hours.',
  success:
    'Ticket updated. The queue and activity record now reflect this local benchmark change.',
  errorHeading: 'The queue could not be prepared.',
  errorBody: 'No ticket data was changed. Retry to restore the frozen morning queue.',
  retryAction: 'Retry queue',
  emptyHeading: 'No tickets match this view.',
  emptyBody: 'Clear one or more filters to return to the morning queue.',
  emptyAction: 'Clear filters',
})

const VIEWS = Object.freeze([
  { key: 'all', label: 'All' },
  { key: 'unassigned', label: 'Needs owner' },
  { key: 'risk', label: 'At risk' },
  { key: 'waiting', label: 'Waiting' },
])
const SORTS = Object.freeze([
  { key: 'sla', label: 'SLA first' },
  { key: 'newest', label: 'Newest' },
  { key: 'priority', label: 'Priority' },
])
const FIXTURE_MODES = Object.freeze(['loading', 'empty', 'error'])

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) deepFreeze(value[key])
    Object.freeze(value)
  }
  return value
}

/* ------------------------------------------------------------------ */
/* Local mutable state (in-memory only — resets on reload by design)   */
/* ------------------------------------------------------------------ */

const state = {
  tickets: structuredClone(TICKET_FIXTURE), // working copies; fixture stays frozen
  saves: 0, // drives the deterministic benchmark clock
  drawerId: null,
  drawerSuccess: false,
  drawerErrors: null,
  returnFocusId: null,
}

/** Deterministic clock: frozen "now" is 08:15; each save advances one minute. */
function benchmarkTimestamp() {
  const minutes = 8 * 60 + 15 + state.saves
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0')
  const mm = String(minutes % 60).padStart(2, '0')
  return `Tue 14 Jul · ${hh}:${mm}`
}

/* ------------------------------------------------------------------ */
/* Pure derivations (never mutate inputs)                              */
/* ------------------------------------------------------------------ */

/** Dataset in effect for the current fixture mode. */
function activeTickets() {
  return params.fixture === 'empty' ? [] : state.tickets
}

const isUnresolved = (t) => t.status !== 'Resolved'
const isAtRisk = (t) => isUnresolved(t) && t.slaHours <= AT_RISK_HOURS
const needsOwner = (t) => isUnresolved(t) && t.owner === 'Unassigned'
const isWaiting = (t) => t.status === 'Waiting'

function deriveMetrics(tickets) {
  const open = tickets.filter(isUnresolved)
  const sla = open.map((t) => t.slaHours).sort((a, b) => a - b)
  let median = '—'
  if (sla.length) {
    const mid = Math.floor(sla.length / 2)
    const value = sla.length % 2 ? sla[mid] : (sla[mid - 1] + sla[mid]) / 2
    median = `${value.toFixed(1)} h`
  }
  return {
    open: open.length,
    risk: tickets.filter(isAtRisk).length,
    unassigned: tickets.filter(needsOwner).length,
    median,
  }
}

function viewFilter(view) {
  switch (view) {
    case 'unassigned': return needsOwner
    case 'risk': return isAtRisk
    case 'waiting': return isWaiting
    default: return () => true
  }
}

function filterTickets(tickets, view, q) {
  const inView = viewFilter(view)
  const needle = q.trim().toLowerCase()
  return tickets.filter((t) => {
    if (!inView(t)) return false
    if (!needle) return true
    return (
      t.id.toLowerCase().includes(needle) ||
      t.subject.toLowerCase().includes(needle) ||
      t.tags.some((tag) => tag.toLowerCase().includes(needle))
    )
  })
}

function sortTickets(list, sort) {
  const copy = [...list] // never mutate the filtered slice or source state
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => b.reportedOrder - a.reportedOrder)
    case 'priority':
      return copy.sort(
        (a, b) =>
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          a.slaHours - b.slaHours,
      )
    default:
      return copy.sort((a, b) => a.slaHours - b.slaHours)
  }
}

/* ------------------------------------------------------------------ */
/* URL state                                                           */
/* ------------------------------------------------------------------ */

function readParams() {
  const search = new URLSearchParams(location.search)
  const view = VIEWS.some((v) => v.key === search.get('view')) ? search.get('view') : 'all'
  const sort = SORTS.some((s) => s.key === search.get('sort')) ? search.get('sort') : 'sla'
  const q = (search.get('q') ?? '').slice(0, 120)
  const fixture = FIXTURE_MODES.includes(search.get('fixture')) ? search.get('fixture') : null
  return { view, sort, q, fixture }
}

function buildUrl(params) {
  const search = new URLSearchParams()
  if (params.view !== 'all') search.set('view', params.view)
  if (params.q.trim()) search.set('q', params.q.trim())
  if (params.sort !== 'sla') search.set('sort', params.sort)
  if (params.fixture) search.set('fixture', params.fixture)
  const qs = search.toString()
  return qs ? `${location.pathname}?${qs}` : location.pathname
}

let params = { view: 'all', sort: 'sla', q: '', fixture: null }

function navigate(patch) {
  const next = { ...params, ...patch }
  const url = buildUrl(next)
  if (url !== location.pathname + location.search) {
    history.pushState(null, '', url)
  }
  params = next
  update()
}

window.addEventListener('popstate', () => {
  params = readParams()
  closeDrawer({ restoreFocus: false })
  update()
})

/* ------------------------------------------------------------------ */
/* Rendering helpers                                                   */
/* ------------------------------------------------------------------ */

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const fmtHours = (h) => `${h.toFixed(1)} h`

function monogram(customer) {
  const initials = customer
    .split(/\s+/)
    .map((w) => w[0])
    .filter((c) => /[A-Za-z]/.test(c))
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return initials || '•'
}

/* ------------------------------------------------------------------ */
/* Static shell                                                        */
/* ------------------------------------------------------------------ */

const app = document.getElementById('app')
app.innerHTML = `
  <a class="skip-link" href="#queue">Skip to queue</a>
  <div class="shell" data-testid="ops-shell">
    <header class="topbar">
      <p class="brand">
        <span class="brand-mark" aria-hidden="true">◫</span>
        <span class="brand-name">${COPY.product}</span>
        <span class="brand-workspace">${COPY.workspace}</span>
      </p>
      <button
        type="button"
        class="menu-toggle"
        id="menu-toggle"
        aria-expanded="false"
        aria-controls="primary-nav"
      >Menu</button>
      <nav aria-label="Primary" id="primary-nav" class="primary-nav">
        <ul>
          <li><a href="#overview" aria-current="page">Overview</a></li>
          <li><a href="#queue">Queue</a></li>
          <li><a href="#sla-outlook">SLA outlook</a></li>
        </ul>
      </nav>
    </header>

    <main class="page">
      <section class="masthead" id="overview" aria-labelledby="page-heading">
        <div class="masthead-copy">
          <p class="eyebrow">${COPY.eyebrow}</p>
          <h1 id="page-heading">${COPY.heading}</h1>
          <p class="supporting">${COPY.supporting}</p>
        </div>
        <button type="button" class="primary-action" id="create-note">${COPY.primaryAction}</button>
      </section>

      <div id="stage-state" hidden></div>

      <div id="stage-content">
        <section class="metrics" aria-label="Queue health" data-testid="queue-metrics" id="metrics"></section>

        <div class="workbench">
          <section class="queue-panel" id="queue" aria-labelledby="queue-heading">
            <div class="queue-head">
              <h2 id="queue-heading" class="panel-title">Morning queue</h2>
              <div class="queue-controls">
                <nav class="queue-tabs" aria-label="Queue views" data-testid="queue-filters" id="queue-tabs"></nav>
                <form class="queue-search" id="search-form" role="search" data-testid="queue-search">
                  <label for="search-input">${COPY.searchLabel}</label>
                  <input
                    type="search"
                    id="search-input"
                    name="q"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="ID, subject or tag"
                  >
                </form>
                <div class="queue-sortwrap">
                  <label for="sort-select">${COPY.sortLabel}</label>
                  <select id="sort-select" data-testid="queue-sort">
                    ${SORTS.map((s) => `<option value="${s.key}">${s.label}</option>`).join('')}
                  </select>
                </div>
              </div>
            </div>
            <div id="queue-body"></div>
          </section>

          <section class="chart-panel" id="sla-outlook" aria-labelledby="chart-title">
            <figure class="sla-figure" data-testid="sla-chart">
              <figcaption>
                <h2 id="chart-title" class="panel-title">${COPY.chartTitle}</h2>
                <p class="chart-desc">${COPY.chartDescription}</p>
              </figcaption>
              <div id="chart-body"></div>
            </figure>
          </section>
        </div>
      </div>
    </main>

    <footer class="foot">
      <p>Frozen local benchmark data · Tuesday 14 July · no live customer information.</p>
    </footer>
  </div>

  <div class="drawer-overlay" id="drawer-overlay" hidden></div>
  <aside
    class="drawer"
    id="drawer"
    role="dialog"
    aria-modal="true"
    aria-labelledby="drawer-title"
    data-testid="ticket-detail"
    hidden
  ></aside>
`

const el = {
  menuToggle: document.getElementById('menu-toggle'),
  nav: document.getElementById('primary-nav'),
  metrics: document.getElementById('metrics'),
  tabs: document.getElementById('queue-tabs'),
  searchForm: document.getElementById('search-form'),
  searchInput: document.getElementById('search-input'),
  sortSelect: document.getElementById('sort-select'),
  queueBody: document.getElementById('queue-body'),
  chartBody: document.getElementById('chart-body'),
  stageState: document.getElementById('stage-state'),
  stageContent: document.getElementById('stage-content'),
  createNote: document.getElementById('create-note'),
  overlay: document.getElementById('drawer-overlay'),
  drawer: document.getElementById('drawer'),
}

/* ------------------------------------------------------------------ */
/* Chart (rendered once — the exposure fixture is frozen)              */
/* ------------------------------------------------------------------ */

function renderChart() {
  const { labels, values } = CHART_FIXTURE
  const max = Math.max(...values, 1)
  const bw = 34
  const gap = 22
  const plotH = 120
  const width = labels.length * (bw + gap) + gap
  const bars = labels
    .map((label, i) => {
      const v = values[i]
      const h = v === 0 ? 0 : Math.max(6, Math.round((v / max) * plotH))
      const x = gap + i * (bw + gap)
      const y = plotH - h + 16
      return `
        <g>
          <rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" class="bar${v === 0 ? ' bar-zero' : ''}"></rect>
          <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" class="bar-value">${v}</text>
          <text x="${x + bw / 2}" y="${plotH + 34}" text-anchor="middle" class="bar-label">${label}:00</text>
        </g>`
    })
    .join('')
  const summary = labels
    .map((label, i) => `${values[i]} at ${label}:00`)
    .join(', ')
  el.chartBody.innerHTML = `
    <svg viewBox="0 0 ${width} ${plotH + 44}" class="sla-svg" role="img"
      aria-label="Bar chart. First-response windows expiring per hour: ${summary}.">
      <line x1="${gap / 2}" y1="${plotH + 16}" x2="${width - gap / 2}" y2="${plotH + 16}" class="baseline"></line>
      ${bars}
    </svg>
    <p class="visually-hidden">
      Text alternative — first-response windows expiring per hour:
      ${labels.map((label, i) => `${label}:00, ${values[i]} ticket${values[i] === 1 ? '' : 's'}`).join('; ')}.
    </p>
  `
}

/* ------------------------------------------------------------------ */
/* Queue rendering                                                     */
/* ------------------------------------------------------------------ */

function tabCounts() {
  const tickets = activeTickets()
  return {
    all: tickets.length,
    unassigned: tickets.filter(needsOwner).length,
    risk: tickets.filter(isAtRisk).length,
    waiting: tickets.filter(isWaiting).length,
  }
}

function renderTabs() {
  const counts = tabCounts()
  el.tabs.innerHTML = VIEWS.map((v) => {
    const href = buildUrl({ ...params, view: v.key })
    const current = params.view === v.key
    return `
      <a
        href="${esc(href)}"
        data-view="${v.key}"
        class="tab${current ? ' tab-current' : ''}"
        ${current ? 'aria-current="true"' : ''}
      >${v.label} <span class="tab-count">${counts[v.key]}</span></a>`
  }).join('')
}

function renderMetrics() {
  const m = deriveMetrics(activeTickets())
  const cards = [
    { label: 'Open tickets', value: m.open, note: 'unresolved in queue' },
    { label: 'At risk', value: m.risk, note: `SLA ≤ ${AT_RISK_HOURS} h`, risk: m.risk > 0 },
    { label: 'Unassigned', value: m.unassigned, note: 'need an owner' },
    { label: 'Median first response', value: m.median, note: 'across open tickets' },
  ]
  el.metrics.innerHTML = cards
    .map(
      (c) => `
      <div class="metric${c.risk ? ' metric-risk' : ''}">
        <span class="metric-label">${c.label}</span>
        <span class="metric-value">${c.value}</span>
        <span class="metric-note">${c.note}</span>
      </div>`,
    )
    .join('')
}

function emptyStateHtml() {
  return `
    <div class="state-panel" data-testid="empty-state">
      <h3>${COPY.emptyHeading}</h3>
      <p>${COPY.emptyBody}</p>
      <button type="button" class="ghost-action" data-action="clear-filters">${COPY.emptyAction}</button>
    </div>`
}

function renderQueue() {
  const source = activeTickets()
  const visible = sortTickets(filterTickets(source, params.view, params.q), params.sort)

  if (!visible.length) {
    el.queueBody.innerHTML = emptyStateHtml()
    return
  }

  const rows = visible
    .map((t) => {
      const risk = isAtRisk(t)
      const open = state.drawerId === t.id
      return `
      <li>
        <button
          type="button"
          class="ticket-row${open ? ' row-open' : ''}${risk ? ' row-risk' : ''}"
          data-ticket="${t.id}"
          data-testid="ticket-${t.id}"
          aria-haspopup="dialog"
          ${open ? 'aria-expanded="true"' : ''}
        >
          <span class="cell cell-id"><span class="cell-label">ID</span><span class="mono">${t.id}</span></span>
          <span class="cell cell-subject"><span class="cell-label">Subject</span>${esc(t.subject)}</span>
          <span class="cell cell-priority">
            <span class="cell-label">Priority</span>
            <span class="badge priority-${t.priority.toLowerCase()}">${t.priority}</span>
          </span>
          <span class="cell cell-status">
            <span class="cell-label">Status</span>
            <span class="badge status-${t.status.toLowerCase()}">${t.status}</span>
          </span>
          <span class="cell cell-owner">
            <span class="cell-label">Owner</span>
            ${t.owner === 'Unassigned' ? '<span class="owner-unassigned">Unassigned</span>' : esc(t.owner)}
          </span>
          <span class="cell cell-sla">
            <span class="cell-label">SLA</span>
            <span class="mono">${fmtHours(t.slaHours)}</span>
            ${risk ? '<span class="risk-flag">▲ at risk</span>' : ''}
          </span>
        </button>
      </li>`
    })
    .join('')

  el.queueBody.innerHTML = `
    <p class="queue-summary" role="status">
      Showing ${visible.length} of ${source.length} tickets.
    </p>
    <div class="queue-header-row" aria-hidden="true">
      <span class="cell cell-id">ID</span>
      <span class="cell cell-subject">Subject</span>
      <span class="cell cell-priority">Priority</span>
      <span class="cell cell-status">Status</span>
      <span class="cell cell-owner">Owner</span>
      <span class="cell cell-sla">SLA</span>
    </div>
    <ul class="ticket-list" data-testid="ticket-list" aria-label="Ticket queue">${rows}</ul>
  `
}

/* ------------------------------------------------------------------ */
/* Fixture stage states                                                */
/* ------------------------------------------------------------------ */

function renderStage() {
  if (params.fixture === 'loading') {
    el.stageContent.hidden = true
    el.stageState.hidden = false
    el.stageState.innerHTML = `
      <div class="state-panel state-loading" data-testid="loading-state" role="status" aria-live="polite">
        <span class="spinner" aria-hidden="true"></span>
        <h2>Preparing the morning queue…</h2>
        <p>Loading the frozen Tuesday fixture. No network request is made.</p>
        <div class="skeleton-rows" aria-hidden="true">
          <span></span><span></span><span></span><span></span>
        </div>
      </div>`
    return
  }
  if (params.fixture === 'error') {
    el.stageContent.hidden = true
    el.stageState.hidden = false
    el.stageState.innerHTML = `
      <div class="state-panel state-error" data-testid="error-state" role="alert">
        <h2>${COPY.errorHeading}</h2>
        <p>${COPY.errorBody}</p>
        <button type="button" class="primary-action" data-action="retry">${COPY.retryAction}</button>
      </div>`
    return
  }
  el.stageState.hidden = true
  el.stageState.innerHTML = ''
  el.stageContent.hidden = false
}

/* ------------------------------------------------------------------ */
/* Detail drawer                                                       */
/* ------------------------------------------------------------------ */

function getTicket(id) {
  return state.tickets.find((t) => t.id === id) ?? null
}

function renderDrawer() {
  const t = getTicket(state.drawerId)
  if (!t) {
    el.drawer.hidden = true
    el.overlay.hidden = true
    document.body.classList.remove('drawer-open')
    return
  }
  const errors = state.drawerErrors
  const noteError = errors?.note
  const risk = isAtRisk(t)

  el.drawer.innerHTML = `
    <div class="drawer-head">
      <div class="drawer-id-row">
        <span class="mono drawer-id">${t.id}</span>
        <span class="badge priority-${t.priority.toLowerCase()}">${t.priority}</span>
        ${risk ? '<span class="risk-flag">▲ at risk</span>' : ''}
        <button type="button" class="drawer-close" data-action="close-drawer" aria-label="Close ticket detail">✕</button>
      </div>
      <h2 id="drawer-title">${esc(t.subject)}</h2>
      <p class="drawer-customer">
        <span class="customer-mark" data-customer="${esc(t.customer)}">
          ${t.logo ? `<img src="${esc(t.logo)}" alt="" onerror="this.remove()">` : ''}
          <span class="monogram" role="img" aria-label="${esc(t.customer)} customer mark">${monogram(t.customer)}</span>
        </span>
        ${esc(t.customer)}
      </p>
    </div>

    ${state.drawerSuccess
      ? `<p class="save-success" data-testid="ticket-update-success" role="status" tabindex="-1">${COPY.success}</p>`
      : ''}

    <div class="drawer-body">
      <section class="detail-block" aria-label="Customer impact">
        <h3>Customer impact</h3>
        <p>${esc(t.impact)}</p>
      </section>

      <dl class="detail-meta">
        <div><dt>Reported</dt><dd class="mono">${t.reported}</dd></div>
        <div><dt>First-response target</dt><dd class="mono">${t.target} <span class="meta-note">(${fmtHours(t.slaHours)} remaining)</span></dd></div>
        <div><dt>Owner</dt><dd>${esc(t.owner)}</dd></div>
        <div><dt>Status</dt><dd><span class="badge status-${t.status.toLowerCase()}">${t.status}</span></dd></div>
      </dl>

      <section class="detail-block" aria-label="Tags">
        <h3>Tags</h3>
        <ul class="tag-list">
          ${t.tags.map((tag) => `<li class="tag">${esc(tag)}</li>`).join('')}
        </ul>
      </section>

      <section class="detail-block">
        <h3>Description</h3>
        <p class="detail-description">${esc(t.description)}</p>
      </section>

      <form id="ticket-update-form" data-testid="ticket-update-form" novalidate>
        <h3>Update ticket</h3>
        ${errors
          ? `<div class="form-errors" role="alert">
               <p>The update was not saved:</p>
               <ul>${Object.entries(errors)
                 .map(([field, msg]) => `<li><a href="#field-${field}">${esc(msg)}</a></li>`)
                 .join('')}</ul>
             </div>`
          : ''}
        <div class="form-grid">
          <div class="field">
            <label for="field-owner">Owner</label>
            <select id="field-owner" name="owner">
              ${OWNERS.map(
                (o) => `<option value="${o}"${o === t.owner ? ' selected' : ''}>${o}</option>`,
              ).join('')}
            </select>
          </div>
          <div class="field">
            <label for="field-status">Status</label>
            <select id="field-status" name="status">
              ${STATUSES.map(
                (s) => `<option value="${s}"${s === t.status ? ' selected' : ''}>${s}</option>`,
              ).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="field-note">Handoff note</label>
          <textarea
            id="field-note"
            name="note"
            rows="3"
            placeholder="What should the next shift know? (at least 10 characters)"
            ${noteError ? 'aria-invalid="true" aria-describedby="note-error"' : ''}
          ></textarea>
          ${noteError ? `<p class="field-error" id="note-error">${esc(noteError)}</p>` : ''}
        </div>
        <div class="form-actions">
          <button type="submit" class="primary-action">Save update</button>
          <button type="button" class="ghost-action" data-action="close-drawer">Discard and close</button>
        </div>
      </form>

      <section class="detail-block" aria-label="Activity">
        <h3>Activity</h3>
        <ol class="activity-list" tabindex="0" aria-label="Ticket activity, newest first">
          ${[...t.activity]
            .reverse()
            .map(
              (a) => `
              <li>
                <span class="activity-time mono">${esc(a.time)}</span>
                <span class="activity-text">${esc(a.text)}</span>
              </li>`,
            )
            .join('')}
        </ol>
      </section>
    </div>
  `
  el.drawer.hidden = false
  el.overlay.hidden = false
  document.body.classList.add('drawer-open')
}

function openDrawer(id, { focusNote = false, returnFocusId = null } = {}) {
  state.drawerId = id
  state.drawerSuccess = false
  state.drawerErrors = null
  state.returnFocusId = returnFocusId
  renderDrawer()
  renderQueue() // reflect selected-row styling
  const target = focusNote
    ? el.drawer.querySelector('#field-note')
    : el.drawer.querySelector('.drawer-close')
  target?.focus()
}

function closeDrawer({ restoreFocus = true } = {}) {
  if (!state.drawerId) return
  const focusId = state.returnFocusId
  state.drawerId = null
  state.drawerSuccess = false
  state.drawerErrors = null
  state.returnFocusId = null
  renderDrawer()
  renderQueue()
  if (restoreFocus && focusId) {
    document.querySelector(`[data-ticket="${focusId}"]`)?.focus()
  }
}

function saveDrawerForm(form) {
  const t = getTicket(state.drawerId)
  if (!t) return
  const owner = form.elements.owner.value
  const status = form.elements.status.value
  const note = form.elements.note.value.trim()

  const errors = {}
  if (!OWNERS.includes(owner)) errors.owner = 'Choose a valid owner.'
  if (!STATUSES.includes(status)) errors.status = 'Choose a valid status.'
  if (note.length < 10) errors.note = 'Add a handoff note of at least 10 characters.'

  if (Object.keys(errors).length) {
    state.drawerErrors = errors
    state.drawerSuccess = false
    renderDrawer()
    // Preserve the draft the user typed so they can fix it.
    el.drawer.querySelector('#field-owner').value = owner
    el.drawer.querySelector('#field-status').value = status
    el.drawer.querySelector('#field-note').value = form.elements.note.value ?? ''
    el.drawer.querySelector('.form-errors a')?.focus()
    return
  }

  // Deterministic in-memory mutation. The frozen fixture is never touched.
  state.saves += 1
  t.owner = owner
  t.status = status
  t.activity = [
    ...t.activity,
    {
      time: benchmarkTimestamp(),
      text: `Benchmark update — owner set to ${owner}, status set to ${status}. Handoff note: “${note}”`,
    },
  ]
  state.drawerErrors = null
  state.drawerSuccess = true
  renderDrawer()
  renderQueue()
  renderMetrics()
  renderTabs()
  el.drawer.querySelector('[data-testid="ticket-update-success"]')?.focus?.()
  el.drawer.scrollTop = 0
}

/* Focus trap for the dialog drawer. */
function trapFocus(event) {
  if (event.key === 'Escape' && !el.drawer.hidden) {
    event.preventDefault()
    closeDrawer()
    return
  }
  if (event.key !== 'Tab' || el.drawer.hidden) return
  const focusables = [...el.drawer.querySelectorAll(
    'a[href], button:not([disabled]), select, textarea, input, [tabindex]:not([tabindex="-1"])',
  )].filter((node) => node.offsetParent !== null || node === document.activeElement)
  if (!focusables.length) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  } else if (!el.drawer.contains(document.activeElement)) {
    event.preventDefault()
    first.focus()
  }
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

el.menuToggle.addEventListener('click', () => {
  const open = el.menuToggle.getAttribute('aria-expanded') === 'true'
  el.menuToggle.setAttribute('aria-expanded', String(!open))
  el.nav.classList.toggle('nav-open', !open)
})

el.nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    el.menuToggle.setAttribute('aria-expanded', 'false')
    el.nav.classList.remove('nav-open')
  }
})

el.tabs.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-view]')
  if (!link) return
  event.preventDefault()
  navigate({ view: link.dataset.view })
})

let searchTimer = null
el.searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer)
  const value = el.searchInput.value
  searchTimer = setTimeout(() => {
    if (value !== params.q) navigate({ q: value })
  }, 250)
})
el.searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(searchTimer)
  if (el.searchInput.value !== params.q) navigate({ q: el.searchInput.value })
})

el.sortSelect.addEventListener('change', () => {
  navigate({ sort: el.sortSelect.value })
})

el.queueBody.addEventListener('click', (event) => {
  const clear = event.target.closest('[data-action="clear-filters"]')
  if (clear) {
    el.searchInput.value = ''
    navigate({ view: 'all', q: '', fixture: null })
    return
  }
  const row = event.target.closest('button[data-ticket]')
  if (row) openDrawer(row.dataset.ticket, { returnFocusId: row.dataset.ticket })
})

el.stageState.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry"]')) {
    navigate({ fixture: null })
  }
})

el.createNote.addEventListener('click', () => {
  const source = activeTickets()
  const visible = sortTickets(filterTickets(source, params.view, params.q), params.sort)
  const target = visible[0] ?? source[0]
  if (!target) return
  openDrawer(target.id, { focusNote: true, returnFocusId: null })
})

el.overlay.addEventListener('click', () => closeDrawer())

el.drawer.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="close-drawer"]')) {
    closeDrawer()
    return
  }
  // Error-summary links focus their field without touching the URL hash.
  const errorLink = event.target.closest('.form-errors a[href^="#"]')
  if (errorLink) {
    event.preventDefault()
    el.drawer.querySelector(errorLink.getAttribute('href'))?.focus()
  }
})

el.drawer.addEventListener('submit', (event) => {
  if (event.target.id === 'ticket-update-form') {
    event.preventDefault()
    saveDrawerForm(event.target)
  }
})

document.addEventListener('keydown', trapFocus)

/* ------------------------------------------------------------------ */
/* Update cycle                                                        */
/* ------------------------------------------------------------------ */

function update() {
  renderStage()
  if (!params.fixture || params.fixture === 'empty') {
    renderMetrics()
    renderTabs()
    if (document.activeElement !== el.searchInput) {
      el.searchInput.value = params.q
    }
    el.sortSelect.value = params.sort
    renderQueue()
  }
}

params = readParams()
// Normalise invalid direct-load combinations to a canonical URL.
history.replaceState(null, '', buildUrl(params))
renderChart()
update()
