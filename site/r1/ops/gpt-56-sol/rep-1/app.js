const FROZEN_TICKETS = [
  {
    id: 'PB-1048',
    subject: 'Exports stall at 92% for large workspaces',
    priority: 'Urgent',
    status: 'Open',
    owner: 'Unassigned',
    slaHours: 0.7,
    tags: ['exports', 'enterprise'],
    customer: 'Arbor Labs',
    reported: 'Today, 08:17',
    impact: 'Production exports are blocked for 46 workspace members ahead of a regulatory filing.',
    description: 'Arbor Labs reports that every full-workspace export started since 07:40 progresses normally before stopping at 92%. Smaller project exports still complete. The affected workspace contains approximately 1.8 million records and the customer has reproduced the issue in two browsers with extensions disabled. They need the full archive for a regulatory filing this afternoon and have asked whether retrying could create duplicate export jobs. Support confirmed that three stalled jobs are visible in the operations log and advised the customer not to start another while triage is in progress. Initial checks show no elevated error rate for small workspaces. The export workers are accepting the jobs, completing object collection and then remaining active during archive assembly without producing a downloadable file. The customer has supplied the start times and job references through the approved benchmark channel. No customer files or real account information are present in this local fixture. Engineering should compare archive assembly memory use against yesterday’s worker release, confirm whether the stalled jobs can be safely cancelled, and provide support with a recovery path before the first-response target. If a workaround is available, the next update should state whether it preserves folder structure and audit metadata. The customer’s operations lead will remain available until 11:30 for a controlled retry.',
    activity: [
      { time: '08:42', text: 'Triage marked the export window as customer-critical.' },
      { time: '08:37', text: 'Operations confirmed the archive workers are still active.' },
      { time: '08:33', text: 'Support advised the customer not to start duplicate export jobs.' },
      { time: '08:25', text: 'Support linked three matching stalled job references.' },
      { time: '08:21', text: 'Browser and extension checks ruled out a client-side interruption.' },
      { time: '08:17', text: 'Ticket received from the enterprise support channel.' },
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
    customer: 'Kiteframe',
    reported: 'Today, 07:54',
    impact: 'Administrators using the new company domain cannot enter the production workspace.',
    description: 'After an approved domain change, SSO users return to the sign-in page instead of reaching the workspace. Existing sessions remain active and password-based access is unaffected. Imani is comparing the identity-provider metadata with the saved domain configuration.',
    activity: [
      { time: '08:31', text: 'Imani began reviewing redirect and assertion metadata.' },
      { time: '08:02', text: 'Support confirmed existing sessions remain active.' },
      { time: '07:54', text: 'Ticket escalated from the authentication queue.' },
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
    customer: 'Fieldwork Co',
    reported: 'Today, 07:38',
    impact: 'The finance team cannot submit its latest invoice for internal approval.',
    description: 'The billing profile shows the updated address, but a newly generated invoice PDF still contains the previous address. The customer is checking whether invoices created after the profile update are all affected.',
    activity: [
      { time: '08:16', text: 'Theo requested one additional generated invoice timestamp.' },
      { time: '07:51', text: 'Billing profile update was confirmed in the local fixture.' },
      { time: '07:38', text: 'Ticket received from billing support.' },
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
    customer: 'Relay Nine',
    reported: 'Today, 07:11',
    impact: 'Order updates reach a downstream warehouse between nine and fourteen minutes late.',
    description: 'Webhook attempts eventually succeed but are arriving outside the customer’s normal processing window. Marta is comparing delivery timestamps by region and checking whether the delay is isolated to a single destination.',
    activity: [
      { time: '08:27', text: 'Marta confirmed normal delivery times in two other regions.' },
      { time: '07:44', text: 'Customer provided a set of delayed event timestamps.' },
      { time: '07:11', text: 'Ticket opened from the integrations queue.' },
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
    customer: 'Northline',
    reported: 'Today, 06:48',
    impact: 'Viewers see an unavailable control, causing confusion but no unauthorized export.',
    description: 'Users with the viewer role can see the export action in a disabled state. Permission checks still prevent access. The expected behavior is to omit the action for viewers, matching other restricted controls.',
    activity: [
      { time: '08:05', text: 'Imani reproduced the visibility issue with a viewer role.' },
      { time: '06:48', text: 'Ticket received from standard support.' },
    ],
  },
  {
    id: 'PB-1043',
    subject: 'CSV import rejects valid UTF-8 headers',
    priority: 'Medium',
    status: 'Waiting',
    owner: 'Unassigned',
    slaHours: 5.1,
    tags: ['import', 'csv'],
    customer: 'Cedar House',
    reported: 'Today, 06:22',
    impact: 'A content migration is paused while the customer prepares a minimal sample file.',
    description: 'A valid UTF-8 CSV is rejected when a header contains accented characters. Plain ASCII headers import normally. Support has asked for a reduced sample containing no customer records.',
    activity: [
      { time: '07:36', text: 'Support requested a minimal file with synthetic rows.' },
      { time: '06:22', text: 'Ticket opened from the import workflow.' },
    ],
  },
  {
    id: 'PB-1042',
    subject: 'Mobile navigation overlaps help launcher',
    priority: 'Low',
    status: 'Open',
    owner: 'Theo',
    slaHours: 7,
    tags: ['mobile', 'ui'],
    customer: 'June Studio',
    reported: 'Yesterday, 17:42',
    impact: 'Mobile users must dismiss navigation before they can open contextual help.',
    description: 'At narrow viewport heights, the final navigation item overlaps the fixed help launcher. The launcher remains keyboard reachable, but its visible label is partially covered.',
    activity: [
      { time: '08:11', text: 'Theo added a constrained-height viewport to reproduction notes.' },
      { time: '17:42', text: 'Ticket received from product support.' },
    ],
  },
  {
    id: 'PB-1041',
    subject: 'Clarify retention wording in settings',
    priority: 'Low',
    status: 'Resolved',
    owner: 'Marta',
    slaHours: 12,
    tags: ['content', 'settings'],
    customer: 'Elm & Finch',
    reported: 'Yesterday, 16:08',
    impact: 'An administrator requested clearer wording; product behavior is unaffected.',
    description: 'The data-retention setting uses wording that could imply immediate deletion. The help text has been clarified in the prepared release and the customer has confirmed the revised language answers their question.',
    activity: [
      { time: '08:04', text: 'Marta marked the wording request resolved.' },
      { time: '17:10', text: 'Customer confirmed the proposed text was clear.' },
      { time: '16:08', text: 'Ticket received as a content clarification.' },
    ],
  },
]

const CHART_DATA = [
  { hour: '09', count: 3 },
  { hour: '10', count: 2 },
  { hour: '11', count: 1 },
  { hour: '12', count: 1 },
  { hour: '13', count: 0 },
  { hour: '14', count: 1 },
]

const OWNERS = ['Unassigned', 'Imani', 'Theo', 'Marta']
const STATUSES = ['Open', 'Investigating', 'Waiting', 'Resolved']
const VIEWS = new Set(['all', 'unassigned', 'risk', 'waiting'])
const SORTS = new Set(['sla', 'newest', 'priority'])
const FIXTURES = new Set(['loading', 'empty', 'error'])
const SUCCESS_MESSAGE = 'Ticket updated. The queue and activity record now reflect this local benchmark change.'

const root = document.querySelector('#app')
let tickets = structuredClone(FROZEN_TICKETS)
let selectedId = null
let updateSucceeded = false
let searchTimer = null
let mobileMenuOpen = false

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  return {
    view: VIEWS.has(params.get('view')) ? params.get('view') : 'all',
    sort: SORTS.has(params.get('sort')) ? params.get('sort') : 'sla',
    q: (params.get('q') || '').slice(0, 120),
    fixture: FIXTURES.has(params.get('fixture')) ? params.get('fixture') : '',
  }
}

let urlState = readUrlState()

function writeUrl(next, { replace = false, removeFixture = false } = {}) {
  urlState = { ...urlState, ...next }
  if (removeFixture) urlState.fixture = ''
  const params = new URLSearchParams()
  params.set('view', urlState.view)
  params.set('sort', urlState.sort)
  if (urlState.q) params.set('q', urlState.q)
  if (urlState.fixture) params.set('fixture', urlState.fixture)
  const method = replace ? 'replaceState' : 'pushState'
  window.history[method]({}, '', `${window.location.pathname}?${params.toString()}`)
}

function isUnresolved(ticket) {
  return ticket.status !== 'Resolved'
}

function isAtRisk(ticket) {
  return isUnresolved(ticket) && ticket.slaHours <= 2.5
}

function getMetrics() {
  const unresolved = tickets.filter(isUnresolved)
  const sortedSla = unresolved.map((ticket) => ticket.slaHours).sort((a, b) => a - b)
  const midpoint = Math.floor(sortedSla.length / 2)
  const median = sortedSla.length % 2
    ? sortedSla[midpoint]
    : (sortedSla[midpoint - 1] + sortedSla[midpoint]) / 2
  return {
    open: unresolved.length,
    risk: unresolved.filter(isAtRisk).length,
    unassigned: unresolved.filter((ticket) => ticket.owner === 'Unassigned').length,
    median: median || 0,
  }
}

function getVisibleTickets() {
  const normalizedQuery = urlState.q.trim().toLowerCase()
  const priorityOrder = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
  const filtered = tickets.filter((ticket) => {
    const matchesView = urlState.view === 'all'
      || (urlState.view === 'unassigned' && isUnresolved(ticket) && ticket.owner === 'Unassigned')
      || (urlState.view === 'risk' && isAtRisk(ticket))
      || (urlState.view === 'waiting' && ticket.status === 'Waiting')
    const searchable = `${ticket.id} ${ticket.subject} ${ticket.tags.join(' ')}`.toLowerCase()
    return matchesView && (!normalizedQuery || searchable.includes(normalizedQuery))
  })

  return [...filtered].sort((a, b) => {
    if (urlState.sort === 'newest') return Number(b.id.slice(3)) - Number(a.id.slice(3))
    if (urlState.sort === 'priority') {
      return priorityOrder[a.priority] - priorityOrder[b.priority] || a.slaHours - b.slaHours
    }
    return a.slaHours - b.slaHours
  })
}

function countForView(view) {
  if (view === 'unassigned') return tickets.filter((ticket) => isUnresolved(ticket) && ticket.owner === 'Unassigned').length
  if (view === 'risk') return tickets.filter(isAtRisk).length
  if (view === 'waiting') return tickets.filter((ticket) => ticket.status === 'Waiting').length
  return tickets.length
}

function metricMarkup() {
  const metrics = getMetrics()
  return `
    <section class="metrics" aria-label="Queue health" data-testid="queue-metrics">
      <article class="metric metric-main">
        <span class="metric-label">Open tickets</span>
        <strong>${metrics.open}</strong>
        <span class="metric-context">of ${tickets.length} in queue</span>
      </article>
      <article class="metric metric-risk">
        <span class="metric-label">At risk</span>
        <strong>${metrics.risk}</strong>
        <span class="metric-context"><span class="signal-dot" aria-hidden="true"></span>inside 2.5 hours</span>
      </article>
      <article class="metric">
        <span class="metric-label">Unassigned</span>
        <strong>${metrics.unassigned}</strong>
        <span class="metric-context">need an owner</span>
      </article>
      <article class="metric">
        <span class="metric-label">Median first response</span>
        <strong>${metrics.median.toFixed(1)}<small>h</small></strong>
        <span class="metric-context">unresolved tickets</span>
      </article>
    </section>`
}

function chartMarkup() {
  const max = Math.max(...CHART_DATA.map((item) => item.count))
  const chartSummary = CHART_DATA.map((item) => `${item.hour}:00, ${item.count} ${item.count === 1 ? 'ticket' : 'tickets'}`).join('; ')
  return `
    <section class="chart-card" data-testid="sla-chart" aria-labelledby="chart-title" aria-describedby="chart-description chart-summary">
      <div class="chart-copy">
        <p class="section-kicker">Next six hours</p>
        <h2 id="chart-title">SLA exposure by hour</h2>
        <p id="chart-description">Tickets whose first-response window expires in each of the next six hours.</p>
        <p class="chart-total"><strong>${CHART_DATA.reduce((sum, item) => sum + item.count, 0)}</strong> response windows across the shift</p>
      </div>
      <div class="bar-chart" aria-hidden="true">
        ${CHART_DATA.map((item) => `
          <div class="bar-column">
            <span class="bar-value">${item.count}</span>
            <span class="bar-track"><span class="bar-fill ${item.count === 0 ? 'is-zero' : ''}" style="--bar-size: ${item.count ? Math.max((item.count / max) * 100, 12) : 2}%"></span></span>
            <span class="bar-label">${item.hour}</span>
          </div>`).join('')}
      </div>
      <p class="sr-only" id="chart-summary">${chartSummary}.</p>
    </section>`
}

function badge(type, value) {
  return `<span class="badge ${type}-${value.toLowerCase().replaceAll(' ', '-')}">${escapeHtml(value)}</span>`
}

function queueTableMarkup(visibleTickets) {
  const sortLabels = { sla: 'SLA first', newest: 'newest', priority: 'priority' }
  return `
    <div class="table-wrap">
      <table class="ticket-table" data-testid="ticket-list">
        <caption class="sr-only">Morning support queue, sorted by ${sortLabels[urlState.sort]}</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Subject</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Owner</th>
            <th scope="col" class="sla-heading">SLA</th>
          </tr>
        </thead>
        <tbody>
          ${visibleTickets.map((ticket) => `
            <tr data-testid="ticket-${ticket.id}" class="${selectedId === ticket.id ? 'is-selected' : ''} ${isAtRisk(ticket) ? 'is-risk' : ''}">
              <td data-label="Ticket"><span class="ticket-id">${ticket.id}</span></td>
              <td data-label="Subject" class="subject-cell">
                <button class="ticket-open" type="button" data-open-ticket="${ticket.id}" aria-label="Open ${ticket.id}: ${escapeHtml(ticket.subject)}">
                  <span>${escapeHtml(ticket.subject)}</span>
                  <span class="row-arrow" aria-hidden="true">↗</span>
                </button>
                <div class="row-tags">${ticket.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
              </td>
              <td data-label="Priority">${badge('priority', ticket.priority)}</td>
              <td data-label="Status">${badge('status', ticket.status)}</td>
              <td data-label="Owner"><span class="owner ${ticket.owner === 'Unassigned' ? 'owner-empty' : ''}">${escapeHtml(ticket.owner)}</span></td>
              <td data-label="SLA" class="sla-cell"><strong>${ticket.slaHours.toFixed(1)}h</strong><span>${isAtRisk(ticket) ? 'at risk' : ticket.status === 'Resolved' ? 'resolved' : 'remaining'}</span></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`
}

function emptyMarkup() {
  return `
    <section class="queue-state" data-testid="empty-state">
      <div class="state-mark" aria-hidden="true">0</div>
      <h3>No tickets match this view.</h3>
      <p>Clear one or more filters to return to the morning queue.</p>
      <button class="button secondary" type="button" data-clear-filters>Clear filters</button>
    </section>`
}

function fixtureMarkup() {
  if (urlState.fixture === 'loading') {
    return `
      <section class="queue-state loading-state" data-testid="loading-state" aria-live="polite" aria-busy="true">
        <div class="loading-lines" aria-hidden="true"><span></span><span></span><span></span></div>
        <h3>Preparing the morning queue…</h3>
        <p>The frozen local ticket set is ready to continue when you are.</p>
        <button class="button secondary" type="button" data-recover-fixture>Show queue</button>
      </section>`
  }
  if (urlState.fixture === 'error') {
    return `
      <section class="queue-state error-state" data-testid="error-state" role="alert">
        <div class="state-mark error-mark" aria-hidden="true">!</div>
        <h3>The queue could not be prepared.</h3>
        <p>No ticket data was changed. Retry to restore the frozen morning queue.</p>
        <button class="button primary" type="button" data-recover-fixture>Retry queue</button>
      </section>`
  }
  if (urlState.fixture === 'empty') return emptyMarkup()
  return ''
}

function queueMarkup() {
  const visibleTickets = getVisibleTickets()
  const fixture = fixtureMarkup()
  return `
    <section class="queue-panel" aria-labelledby="queue-title">
      <div class="queue-heading-row">
        <div>
          <p class="section-kicker">Live local view</p>
          <h2 id="queue-title">Morning queue</h2>
        </div>
        <p class="result-count"><strong>${urlState.fixture ? 0 : visibleTickets.length}</strong> ${visibleTickets.length === 1 ? 'ticket' : 'tickets'} shown</p>
      </div>
      <div class="queue-tools" data-testid="queue-filters">
        <div class="tabs" role="group" aria-label="Queue views">
          ${[
            ['all', 'All'],
            ['unassigned', 'Needs owner'],
            ['risk', 'At risk'],
            ['waiting', 'Waiting'],
          ].map(([value, label]) => `<button type="button" data-view="${value}" class="tab ${urlState.view === value ? 'is-active' : ''}" aria-pressed="${urlState.view === value}">${label}<span>${countForView(value)}</span></button>`).join('')}
        </div>
        <div class="filter-controls">
          <label class="search-control">
            <span>Search tickets</span>
            <span class="input-shell">
              <svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.5"></circle><path d="m12.5 12.5 4 4"></path></svg>
              <input type="search" data-testid="queue-search" value="${escapeHtml(urlState.q)}" placeholder="ID, subject or tag" autocomplete="off">
            </span>
          </label>
          <label class="sort-control">
            <span>Sort queue</span>
            <select data-testid="queue-sort">
              <option value="sla" ${urlState.sort === 'sla' ? 'selected' : ''}>SLA first</option>
              <option value="newest" ${urlState.sort === 'newest' ? 'selected' : ''}>Newest</option>
              <option value="priority" ${urlState.sort === 'priority' ? 'selected' : ''}>Priority</option>
            </select>
          </label>
        </div>
      </div>
      <div class="queue-content">
        ${fixture || (visibleTickets.length ? queueTableMarkup(visibleTickets) : emptyMarkup())}
      </div>
    </section>`
}

function detailMarkup() {
  if (!selectedId) return ''
  const ticket = tickets.find((item) => item.id === selectedId)
  if (!ticket) return ''
  const initials = ticket.customer.split(/\s|&/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  return `
    <dialog class="ticket-dialog" data-testid="ticket-detail" aria-labelledby="detail-title" aria-describedby="detail-description">
      <div class="drawer-header">
        <div>
          <span class="detail-id">${ticket.id}</span>
          <span class="detail-priority">${badge('priority', ticket.priority)}</span>
        </div>
        <button class="icon-button" type="button" data-close-detail aria-label="Close ticket detail">
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m4 4 12 12M16 4 4 16"></path></svg>
        </button>
      </div>
      <div class="drawer-scroll">
        ${updateSucceeded ? `<div class="success-banner" data-testid="ticket-update-success" role="status" tabindex="-1"><span aria-hidden="true">✓</span><p>${SUCCESS_MESSAGE}</p></div>` : ''}
        <div class="customer-line">
          <span class="customer-mark" aria-label="${escapeHtml(ticket.customer)} customer mark">${initials}</span>
          <span>${escapeHtml(ticket.customer)}</span>
        </div>
        <h2 id="detail-title">${escapeHtml(ticket.subject)}</h2>
        <p id="detail-description" class="description">${escapeHtml(ticket.description)}</p>

        <dl class="detail-facts">
          <div class="impact-fact"><dt>Customer impact</dt><dd>${escapeHtml(ticket.impact)}</dd></div>
          <div><dt>Reported</dt><dd>${escapeHtml(ticket.reported)}</dd></div>
          <div><dt>First-response target</dt><dd><strong>${ticket.slaHours.toFixed(1)} hours</strong> ${isAtRisk(ticket) ? '<span class="inline-risk">At risk</span>' : ''}</dd></div>
          <div><dt>Tags</dt><dd class="detail-tags">${ticket.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</dd></div>
        </dl>

        <section class="update-section" aria-labelledby="update-heading">
          <div class="section-heading">
            <span class="step-number">01</span>
            <div><p>Queue update</p><h3 id="update-heading">Ownership &amp; handoff</h3></div>
          </div>
          <form data-testid="ticket-update-form" novalidate>
            <div class="form-grid">
              <label>Owner
                <select name="owner" required aria-describedby="owner-error">
                  ${OWNERS.map((owner) => `<option ${ticket.owner === owner ? 'selected' : ''}>${owner}</option>`).join('')}
                </select>
                <span class="field-error" id="owner-error" hidden>Select an owner.</span>
              </label>
              <label>Status
                <select name="status" required aria-describedby="status-error">
                  ${STATUSES.map((status) => `<option ${ticket.status === status ? 'selected' : ''}>${status}</option>`).join('')}
                </select>
                <span class="field-error" id="status-error" hidden>Select a status.</span>
              </label>
            </div>
            <label class="note-label" for="handoff-note">Handoff note</label>
            <textarea id="handoff-note" name="note" rows="4" minlength="10" aria-describedby="note-hint note-error" placeholder="Leave a specific update for the next shift…"></textarea>
            <div class="note-meta">
              <span id="note-hint">Minimum 10 characters</span>
              <span data-note-count>0 / 10</span>
            </div>
            <p class="field-error note-error" id="note-error" hidden>Enter a handoff note of at least 10 characters.</p>
            <div class="form-actions">
              <button class="button ghost" type="button" data-close-detail>Discard</button>
              <button class="button primary" type="submit">Save ticket update</button>
            </div>
          </form>
        </section>

        <section class="activity-section" aria-labelledby="activity-heading">
          <div class="section-heading">
            <span class="step-number">02</span>
            <div><p>Record</p><h3 id="activity-heading">Activity</h3></div>
          </div>
          <ol class="activity-list">
            ${ticket.activity.map((item) => `<li><time>${escapeHtml(item.time)}</time><p>${escapeHtml(item.text)}</p></li>`).join('')}
          </ol>
        </section>
      </div>
    </dialog>`
}

function shellMarkup() {
  return `
    <div class="app-shell" data-testid="ops-shell">
      <header class="app-header">
        <a class="brand" href="?view=all&amp;sort=sla" aria-label="Patchbay morning queue home">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>Patchbay</span>
        </a>
        <nav class="desktop-nav" aria-label="Primary navigation">
          <a href="#overview">Overview</a>
          <a href="#queue-title" class="is-current" aria-current="page">Morning queue <span>${getMetrics().open}</span></a>
          <a href="#activity-heading">Handoffs</a>
        </nav>
        <div class="workspace-switcher">
          <span class="workspace-mark" aria-hidden="true">NC</span>
          <span><small>Workspace</small><strong>Northstar Cloud</strong></span>
        </div>
        <button class="menu-button" type="button" aria-expanded="${mobileMenuOpen}" aria-controls="mobile-navigation">
          <span class="sr-only">${mobileMenuOpen ? 'Close' : 'Open'} navigation</span>
          <i></i><i></i><i></i>
        </button>
        <nav id="mobile-navigation" class="mobile-nav" aria-label="Mobile navigation" ${mobileMenuOpen ? '' : 'hidden'}>
          <a href="#overview">Overview</a>
          <a href="#queue-title" aria-current="page">Morning queue</a>
          <a href="#queue-title">Handoffs</a>
          <span>Northstar Cloud workspace</span>
        </nav>
      </header>

      <main>
        <section class="page-intro" id="overview">
          <div class="intro-copy">
            <p class="eyebrow"><span></span>Tuesday · Morning queue</p>
            <h1>Support operations</h1>
            <p class="supporting">Prioritise customer impact, protect response windows and leave the next shift a legible queue.</p>
          </div>
          <button class="button primary intro-action" type="button" data-create-note>
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"></path></svg>
            Create internal note
          </button>
        </section>
        ${metricMarkup()}
        ${chartMarkup()}
        ${queueMarkup()}
      </main>
      <footer><span>Patchbay local operations fixture</span><span>Tuesday 14 July · 09:00 shift</span></footer>
      ${detailMarkup()}
    </div>`
}

function openTicket(id, { focusNote = false } = {}) {
  selectedId = id
  updateSucceeded = false
  render({ dialogFocus: focusNote ? 'note' : 'heading' })
}

function closeDetail() {
  const previousId = selectedId
  selectedId = null
  updateSucceeded = false
  render()
  document.querySelector(`[data-open-ticket="${previousId}"]`)?.focus()
}

function clearFilters() {
  writeUrl({ view: 'all', sort: 'sla', q: '' }, { removeFixture: true })
  render()
}

function wireEvents({ dialogFocus = '' } = {}) {
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      writeUrl({ view: button.dataset.view })
      render()
    })
  })

  const search = document.querySelector('[data-testid="queue-search"]')
  search?.addEventListener('input', () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      if (search.value === urlState.q) return
      writeUrl({ q: search.value })
      render({ restoreSearch: true })
    }, 300)
  })

  document.querySelector('[data-testid="queue-sort"]')?.addEventListener('change', (event) => {
    writeUrl({ sort: event.target.value })
    render()
  })

  document.querySelectorAll('[data-open-ticket]').forEach((button) => {
    button.addEventListener('click', () => openTicket(button.dataset.openTicket))
  })
  document.querySelectorAll('[data-clear-filters]').forEach((button) => button.addEventListener('click', clearFilters))
  document.querySelectorAll('[data-recover-fixture]').forEach((button) => {
    button.addEventListener('click', () => {
      writeUrl({}, { removeFixture: true })
      render()
    })
  })

  document.querySelector('[data-create-note]')?.addEventListener('click', () => {
    const firstTicket = getVisibleTickets()[0] || tickets.find(isUnresolved)
    if (firstTicket) openTicket(firstTicket.id, { focusNote: true })
  })

  document.querySelector('.menu-button')?.addEventListener('click', () => {
    mobileMenuOpen = !mobileMenuOpen
    render()
    document.querySelector('.menu-button')?.focus()
  })
  document.querySelectorAll('.mobile-nav a').forEach((link) => link.addEventListener('click', () => {
    mobileMenuOpen = false
  }))

  const dialog = document.querySelector('.ticket-dialog')
  if (dialog) {
    dialog.addEventListener('close', closeDetail, { once: true })
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close()
    })
    dialog.querySelectorAll('[data-close-detail]').forEach((button) => button.addEventListener('click', () => dialog.close()))

    const note = dialog.querySelector('[name="note"]')
    const count = dialog.querySelector('[data-note-count]')
    note.addEventListener('input', () => {
      updateSucceeded = false
      count.textContent = `${note.value.trim().length} / 10`
      note.removeAttribute('aria-invalid')
      dialog.querySelector('#note-error').hidden = true
    })

    dialog.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault()
      const form = event.currentTarget
      const formData = new FormData(form)
      const noteValue = String(formData.get('note') || '').trim()
      const noteError = form.querySelector('#note-error')
      if (noteValue.length < 10) {
        noteError.hidden = false
        note.setAttribute('aria-invalid', 'true')
        note.focus()
        return
      }

      const owner = String(formData.get('owner'))
      const status = String(formData.get('status'))
      tickets = tickets.map((ticket) => ticket.id === selectedId ? {
        ...ticket,
        owner,
        status,
        activity: [
          { time: '09:24 · benchmark update', text: noteValue },
          ...ticket.activity,
        ],
      } : ticket)
      updateSucceeded = true
      render({ dialogFocus: 'success' })
    })

    requestAnimationFrame(() => {
      if (!dialog.open) dialog.showModal()
      if (dialogFocus === 'note') note.focus()
      if (dialogFocus === 'success') dialog.querySelector('[data-testid="ticket-update-success"]')?.focus()
    })
  }

  if (dialogFocus === '' && document.querySelector('.ticket-dialog')) return
}

function render(options = {}) {
  root.innerHTML = shellMarkup()
  wireEvents(options)
  if (options.restoreSearch) {
    const search = document.querySelector('[data-testid="queue-search"]')
    search?.focus()
    search?.setSelectionRange(search.value.length, search.value.length)
  }
}

window.addEventListener('popstate', () => {
  window.clearTimeout(searchTimer)
  urlState = readUrlState()
  selectedId = null
  updateSucceeded = false
  render()
})

writeUrl(urlState, { replace: true })
render()
