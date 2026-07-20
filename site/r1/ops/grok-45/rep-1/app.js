/**
 * Patchbay — Support operations (Morning queue)
 * Deterministic local benchmark application. No network, no persistence.
 */

const OWNERS = Object.freeze(['Unassigned', 'Imani', 'Theo', 'Marta'])
const STATUSES = Object.freeze(['Open', 'Investigating', 'Waiting', 'Resolved'])
const VIEWS = Object.freeze(['all', 'unassigned', 'risk', 'waiting'])
const SORTS = Object.freeze(['sla', 'newest', 'priority'])
const FIXTURES = Object.freeze(['loading', 'empty', 'error'])
const PRIORITY_RANK = Object.freeze({ Urgent: 0, High: 1, Medium: 2, Low: 3 })
const SLA_CHART = Object.freeze({
  labels: ['09', '10', '11', '12', '13', '14'],
  values: [3, 2, 1, 1, 0, 1],
})
const SEARCH_DEBOUNCE_MS = 250
const NOTE_MIN = 10
const SUCCESS_MESSAGE =
  'Ticket updated. The queue and activity record now reflect this local benchmark change.'

function cloneTickets(source) {
  return source.map((t) => ({
    ...t,
    tags: [...t.tags],
    activity: t.activity.map((a) => ({ ...a })),
  }))
}

/** Frozen morning-queue dataset. Source of truth is never mutated. */
const SOURCE_TICKETS = Object.freeze(
  cloneTickets([
    {
      id: 'PB-1048',
      subject: 'Exports stall at 92% for large workspaces',
      priority: 'Urgent',
      status: 'Open',
      owner: 'Unassigned',
      slaHours: 0.7,
      tags: ['exports', 'enterprise'],
      customer: 'Helio Analytics',
      customerMark: 'HA',
      impact:
        'Enterprise workspaces above 50k rows cannot complete scheduled exports. Finance and compliance teams blocked on end-of-day reporting.',
      reported: '14 Jul 2026 · 07:12',
      firstResponseTarget: '14 Jul 2026 · 08:12',
      description:
        'Multiple enterprise tenants report that CSV and XLSX export jobs reach approximately 92% completion and then hang indefinitely. The progress UI freezes, worker heartbeats continue, and no error is written to the job log. Reproducing tenants share workspace size above roughly forty thousand objects and concurrent export schedules. Temporary mitigation of splitting exports into smaller date ranges recovers partial throughput but does not restore the overnight batch window. Customer success has already opened a wartime thread with three design partners, and Slack mentions are accelerating. This description is intentionally long for adversarial layout testing of the detail surface, scroll regions, and handoff note placement when dense metadata, multi-paragraph impact narrative, and long activity entries must coexist without clipping primary actions or form controls. Operators need to read the full narrative because the failure mode is intermittent and depends on space remaining on the object-store prefix used for staging large binary buffers, which only appears after the export pipeline has already claimed most of its heap budget for row serialisation.',
      activity: [
        {
          at: '14 Jul 2026 · 07:15',
          text: 'Ticket opened from customer war-room escalation. SLA clock started.',
        },
        {
          at: '14 Jul 2026 · 07:28',
          text: 'Support reproduced hang on staging workspace sized to 52k objects with concurrent schedule.',
        },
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
      customer: 'Northline Legal',
      customerMark: 'NL',
      impact: 'Admins for a multi-domain org cannot sign in after updating the primary verified domain.',
      reported: '14 Jul 2026 · 06:40',
      firstResponseTarget: '14 Jul 2026 · 08:40',
      description:
        'After changing the verified login domain, the OIDC redirect returns users to the authorize endpoint with a stale state cookie. Browser shows three redirect hops then lands on an empty shell. Incognito still fails for accounts that previously authenticated under the old domain.',
      activity: [
        {
          at: '14 Jul 2026 · 06:45',
          text: 'Imani claimed ownership and captured HAR from customer screen-share.',
        },
        {
          at: '14 Jul 2026 · 07:05',
          text: 'Confirmed redirect URI allow-list still includes previous domain only.',
        },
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
      customer: 'Parcelwright Logistics',
      customerMark: 'PL',
      impact: 'Quarterly invoices sent to accounting still print the prior street address after a billing-profile update.',
      reported: '13 Jul 2026 · 16:20',
      firstResponseTarget: '14 Jul 2026 · 09:20',
      description:
        'PDF renderer caches billing address snapshots for 24 hours. Customer updated address yesterday morning; generated invoices overnight still render the prior snapshot. Waiting on billing team to confirm cache invalidation behaviour on profile publish.',
      activity: [
        {
          at: '13 Jul 2026 · 16:35',
          text: 'Theo sent internal note to billing with sample invoice IDs.',
        },
        {
          at: '14 Jul 2026 · 07:00',
          text: 'Status set to Waiting on billing cache own.',
        },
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
      customer: 'Signalstack',
      customerMark: 'SS',
      impact: 'Downstream automations in APAC lag by 8–12 minutes during peak.',
      reported: '14 Jul 2026 · 05:10',
      firstResponseTarget: '14 Jul 2026 · 11:10',
      description:
        'Delivery latency for signed webhooks in ap-southeast-2 climbed above SLO overnight. Retries eventually succeed but order of delivery is disrupted for sequential consumer pipelines.',
      activity: [
        {
          at: '14 Jul 2026 · 05:22',
          text: 'Marta opened regional telemetry dashboard and marked ticket Open.',
        },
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
      customer: 'Cobalt Fleet',
      customerMark: 'CF',
      impact: 'Viewers report confusion when export is visible but permanently disabled.',
      reported: '13 Jul 2026 · 14:05',
      firstResponseTarget: '14 Jul 2026 · 10:05',
      description:
        'Permissions matrix hides export API for Viewer, but the button remains in the overflow menu with a tooltip that only says Disabled. Product wants progressive disclosure instead of a dead control.',
      activity: [
        {
          at: '13 Jul 2026 · 14:30',
          text: 'Reproduced on current desktop workspace shell.',
        },
        {
          at: '14 Jul 2026 · 06:50',
          text: 'Imani attached screenshot and started investigating role matrix source.',
        },
      ],
    },
    {
      id: 'PB-1043',
      subject: 'CSV import rejects valid UTF-8 headers',
      priority: 'Medium',
      status: 'Waiting',
      owner: 'Unassigned',
      slaHours: 5.1,
      tags: ['import', 'csv', 'international-character-encoding-edge'],
      customer: 'Lisboa Marketplaces',
      customerMark: 'LM',
      impact: 'European catalog uploads with accented header names fail validation prematurely.',
      reported: '13 Jul 2026 · 11:40',
      firstResponseTarget: '14 Jul 2026 · 11:40',
      description:
        'Importer normalises headers with a Latin-1 fallthrough before UTF-8 detection. Legitimate UTF-8 BOM-less files with accented columns are rejected as invalid schema. Customer provided sample file; waiting for importer owner assignment.',
      activity: [
        {
          at: '13 Jul 2026 · 12:05',
          text: 'Ticket created from partner success form.',
        },
        {
          at: '14 Jul 2026 · 07:10',
          text: 'Escalated to morning queue — still Unassigned after overnight backlog.',
        },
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
      customer: 'Daypaper Studio',
      customerMark: 'DS',
      impact: 'Small-phone users cannot open help without rotating the device.',
      reported: '13 Jul 2026 · 09:15',
      firstResponseTarget: '14 Jul 2026 · 13:15',
      description:
        'Bottom navigation bar on viewports under 380px overlaps the floating help launcher hit target. Safe-area insets do not reserve both layers correctly on iOS Safari.',
      activity: [
        {
          at: '13 Jul 2026 · 09:40',
          text: 'Theo confirmed on Pixel 6 and iPhone SE simulators.',
        },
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
      customer: 'Quietline Education',
      customerMark: 'QE',
      impact: 'Admins misread retention as deletion rather than archival; content fix already shipped.',
      reported: '12 Jul 2026 · 15:00',
      firstResponseTarget: '13 Jul 2026 · 15:00',
      description:
        'Settings copy implied daily deletion. Copy now clarifies soft-archive with 30-day recovery. Keeping in queue as Resolved reference for morning stand-up only.',
      activity: [
        {
          at: '12 Jul 2026 · 15:20',
          text: 'Marta drafted revised copy with legal.',
        },
        {
          at: '13 Jul 2026 · 10:05',
          text: 'Change merged and status set to Resolved.',
        },
        {
          at: '13 Jul 2026 · 18:40',
          text: 'Long activity entry for scroll testing: after the copy change landed, Quietline Education confirmed that admins no longer escalate retention questions through the partner channel. Product asked operations to leave the resolved ticket visible in the frozen morning queue so the next shift can see the pattern of in-product wording issues that do not block customers but still inflate secondary support volume. This entry is intentionally lengthy so the activity panel must scroll while owner, status, and handoff note controls remain reachable without clipping on constrained viewport heights.',
        },
      ],
    },
  ]),
)

// ——— State ———

const state = {
  tickets: cloneTickets(SOURCE_TICKETS),
  view: 'all',
  q: '',
  sort: 'sla',
  fixture: null, // null | loading | empty | error
  selectedId: null,
  menuOpen: false,
  draft: null,
  formErrors: {},
  successId: null,
  searchInput: '',
  searchTimer: null,
  returnFocusId: null,
}

// ——— URL helpers ———

function parseUrl() {
  const params = new URLSearchParams(window.location.search)
  let view = params.get('view') || 'all'
  if (!VIEWS.includes(view)) view = 'all'
  let sort = params.get('sort') || 'sla'
  if (!SORTS.includes(sort)) sort = 'sla'
  const q = params.get('q') || ''
  let fixture = params.get('fixture')
  if (fixture && !FIXTURES.includes(fixture)) fixture = null
  const ticket = params.get('ticket')
  return { view, sort, q, fixture, ticket }
}

function buildSearchParams({ view, sort, q, fixture, ticket }) {
  const params = new URLSearchParams()
  if (view && view !== 'all') params.set('view', view)
  if (sort && sort !== 'sla') params.set('sort', sort)
  if (q) params.set('q', q)
  if (fixture) params.set('fixture', fixture)
  if (ticket) params.set('ticket', ticket)
  return params
}

function writeUrl({ push } = { push: false }) {
  const params = buildSearchParams({
    view: state.view,
    sort: state.sort,
    q: state.q,
    fixture: state.fixture,
    ticket: state.selectedId,
  })
  const qs = params.toString()
  const next = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
  const method = push ? 'pushState' : 'replaceState'
  window.history[method]({ ...historyState() }, '', next)
}

function historyState() {
  return {
    view: state.view,
    sort: state.sort,
    q: state.q,
    fixture: state.fixture,
    selectedId: state.selectedId,
  }
}

function applyParsed(parsed, { syncSearchInput = true } = {}) {
  state.view = parsed.view
  state.sort = parsed.sort
  state.q = parsed.q
  state.fixture = parsed.fixture
  if (syncSearchInput) state.searchInput = parsed.q
  if (parsed.ticket && state.tickets.some((t) => t.id === parsed.ticket)) {
    state.selectedId = parsed.ticket
    openDraftFor(parsed.ticket)
  } else {
    state.selectedId = null
    state.draft = null
  }
  state.formErrors = {}
  state.successId = null
}

// ——— Domain helpers ———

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

function median(nums) {
  if (!nums.length) return null
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid]
}

function formatSla(hours) {
  if (hours < 1) return `${Math.round(hours * 60)}m`
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return m ? `${h}h ${m}m` : `${h}h`
}

function formatMedian(hours) {
  if (hours == null) return '—'
  return formatSla(hours)
}

function deriveMetrics(tickets) {
  const unresolved = tickets.filter(isUnresolved)
  return {
    open: unresolved.length,
    atRisk: unresolved.filter(isAtRisk).length,
    unassigned: unresolved.filter(needsOwner).length,
    medianFirstResponse: median(unresolved.map((t) => t.slaHours)),
  }
}

function matchesSearch(t, q) {
  if (!q) return true
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  const hay = [t.id, t.subject, ...t.tags].join(' ').toLowerCase()
  return hay.includes(needle)
}

function matchesView(t, view) {
  switch (view) {
    case 'unassigned':
      return needsOwner(t)
    case 'risk':
      return isAtRisk(t)
    case 'waiting':
      return isWaiting(t)
    default:
      return true
  }
}

function sortTickets(list, sort) {
  const copy = [...list]
  copy.sort((a, b) => {
    if (sort === 'newest') {
      // Higher id number is newer
      return b.id.localeCompare(a.id)
    }
    if (sort === 'priority') {
      const pr = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      if (pr !== 0) return pr
      return a.slaHours - b.slaHours
    }
    // sla first
    const sla = a.slaHours - b.slaHours
    if (sla !== 0) return sla
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  })
  return copy
}

function getVisibleTickets() {
  if (state.fixture === 'empty') return []
  const filtered = state.tickets.filter(
    (t) => matchesView(t, state.view) && matchesSearch(t, state.q),
  )
  return sortTickets(filtered, state.sort)
}

function openDraftFor(id) {
  const t = state.tickets.find((x) => x.id === id)
  if (!t) {
    state.draft = null
    return
  }
  state.draft = {
    owner: t.owner,
    status: t.status,
    note: '',
  }
  state.formErrors = {}
  state.successId = null
}

function nowLabel() {
  // Deterministic local benchmark timestamp from frozen morning queue day
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(d.getDate())} Jul 2026 · ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// ——— Rendering ———

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  let deferredValue
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'className') node.className = v
    else if (k === 'textContent') node.textContent = v
    else if (k === 'innerHTML') node.innerHTML = v
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v)
    } else if (k === 'dataset') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = dv
    } else if (k === 'checked' || k === 'selected' || k === 'disabled' || k === 'open') {
      node[k] = v
    } else if (k === 'value') {
      deferredValue = v
    } else if (k === 'for') {
      node.htmlFor = v
    } else node.setAttribute(k, v === true ? '' : String(v))
  }
  const list = Array.isArray(children) ? children : [children]
  for (const child of list) {
    if (child == null || child === false) continue
    node.append(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  if (deferredValue !== undefined) node.value = deferredValue
  return node
}

function priorityClass(p) {
  return `priority priority--${p.toLowerCase()}`
}

function statusClass(s) {
  return `status status--${s.toLowerCase()}`
}

function renderHeader() {
  const navId = 'primary-nav'
  return el('header', { className: 'app-header', role: 'banner' }, [
    el('div', { className: 'brand-block' }, [
      el('div', { className: 'brand-mark', 'aria-hidden': 'true' }, 'Pb'),
      el('div', { className: 'brand-text' }, [
        el('strong', { className: 'product-name' }, 'Patchbay'),
        el('span', { className: 'workspace-name' }, 'Northstar Cloud'),
      ]),
    ]),
    el(
      'button',
      {
        className: 'nav-toggle',
        type: 'button',
        'aria-expanded': state.menuOpen ? 'true' : 'false',
        'aria-controls': navId,
        onClick: () => {
          state.menuOpen = !state.menuOpen
          render()
        },
      },
      state.menuOpen ? 'Close menu' : 'Menu',
    ),
    el(
      'nav',
      {
        id: navId,
        className: `primary-nav${state.menuOpen ? ' is-open' : ''}`,
        'aria-label': 'Workspace',
      },
      [
        el('a', { href: '#queue', className: 'nav-link is-active' }, 'Morning queue'),
        el('a', { href: '#metrics', className: 'nav-link' }, 'Queue health'),
        el('span', { className: 'nav-meta' }, 'Local benchmark · no sign-in'),
      ],
    ),
  ])
}

function renderMetrics() {
  const source = state.fixture === 'empty' ? [] : state.tickets
  const metrics = deriveMetrics(source)
  const items = [
    { label: 'Open tickets', value: String(metrics.open), key: 'open' },
    { label: 'At risk', value: String(metrics.atRisk), key: 'risk' },
    { label: 'Unassigned', value: String(metrics.unassigned), key: 'unassigned' },
    {
      label: 'Median first response',
      value: formatMedian(metrics.medianFirstResponse),
      key: 'median',
    },
  ]
  return el('section', { className: 'metrics', 'data-testid': 'queue-metrics', id: 'metrics' }, [
    el('h2', { className: 'visually-hidden' }, 'Queue health'),
    el(
      'ul',
      { className: 'metrics-grid' },
      items.map((item) =>
        el('li', { className: `metric metric--${item.key}` }, [
          el('span', { className: 'metric-label' }, item.label),
          el('span', { className: 'metric-value' }, item.value),
        ]),
      ),
    ),
  ])
}

function renderChart() {
  const max = Math.max(...SLA_CHART.values, 1)
  const bars = SLA_CHART.labels.map((label, i) => {
    const v = SLA_CHART.values[i]
    const h = Math.round((v / max) * 100)
    return el('div', { className: 'chart-col', style: `--bar-h:${h}%` }, [
      el('div', {
        className: 'chart-bar',
        role: 'img',
        'aria-label': `${v} ticket${v === 1 ? '' : 's'} expiring around ${label}:00`,
        title: `${v} at ${label}:00`,
      }, [
        el('span', { className: 'chart-bar-fill' }),
        el('span', { className: 'chart-bar-value' }, String(v)),
      ]),
      el('span', { className: 'chart-label' }, label),
    ])
  })

  const altText = `SLA exposure by hour: ${SLA_CHART.labels
    .map((l, i) => `${l}:00 — ${SLA_CHART.values[i]} ticket${SLA_CHART.values[i] === 1 ? '' : 's'}`)
    .join('; ')}.`

  return el('section', { className: 'chart-panel', 'data-testid': 'sla-chart', 'aria-labelledby': 'chart-title' }, [
    el('div', { className: 'chart-head' }, [
      el('h2', { id: 'chart-title', className: 'panel-title' }, 'SLA exposure by hour'),
      el(
        'p',
        { className: 'panel-desc' },
        'Tickets whose first-response window expires in each of the next six hours.',
      ),
    ]),
    el('div', { className: 'chart-body' }, bars),
    el('p', { className: 'chart-alt' }, altText),
    el(
      'table',
      { className: 'chart-data-table visually-hidden', 'aria-label': 'SLA exposure by hour data' },
      [
        el('thead', {}, el('tr', {}, [el('th', {}, 'Hour'), el('th', {}, 'Tickets')])),
        el(
          'tbody',
          {},
          SLA_CHART.labels.map((label, i) =>
            el('tr', {}, [el('td', {}, `${label}:00`), el('td', {}, String(SLA_CHART.values[i]))]),
          ),
        ),
      ],
    ),
  ])
}

function viewLabel(v) {
  return { all: 'All', unassigned: 'Needs owner', risk: 'At risk', waiting: 'Waiting' }[v] || v
}

function renderFilters() {
  const tabs = VIEWS.map((v) =>
    el(
      'button',
      {
        type: 'button',
        role: 'tab',
        className: `tab${state.view === v ? ' is-active' : ''}`,
        'aria-selected': state.view === v ? 'true' : 'false',
        id: `tab-${v}`,
        onClick: () => setView(v),
      },
      viewLabel(v),
    ),
  )

  return el('div', { className: 'filters', 'data-testid': 'queue-filters' }, [
    el('div', { className: 'tabs', role: 'tablist', 'aria-label': 'Queue views' }, tabs),
    el('div', { className: 'filter-controls' }, [
      el('label', { className: 'field field--search' }, [
        el('span', { className: 'field-label' }, 'Search tickets'),
        el('input', {
          type: 'search',
          name: 'q',
          className: 'field-input',
          'data-testid': 'queue-search',
          placeholder: 'ID, subject, or tag',
          value: state.searchInput,
          autocomplete: 'off',
          onInput: (e) => onSearchInput(e.target.value),
          onKeydown: (e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commitSearch(e.target.value, { push: true })
            }
          },
        }),
      ]),
      el('label', { className: 'field field--sort' }, [
        el('span', { className: 'field-label' }, 'Sort queue'),
        el(
          'select',
          {
            className: 'field-input',
            'data-testid': 'queue-sort',
            value: state.sort,
            onChange: (e) => setSort(e.target.value),
          },
          [
            el('option', { value: 'sla', selected: state.sort === 'sla' }, 'SLA first'),
            el('option', { value: 'newest', selected: state.sort === 'newest' }, 'Newest'),
            el('option', { value: 'priority', selected: state.sort === 'priority' }, 'Priority'),
          ],
        ),
      ]),
    ]),
  ])
}

function renderTicketRow(t, selected) {
  const open = () => openTicket(t.id, { push: true })
  return el(
    'tr',
    {
      className: `ticket-row${selected ? ' is-selected' : ''}${isAtRisk(t) ? ' is-risk' : ''}`,
      'data-testid': `ticket-${t.id}`,
    },
    [
      el('td', { className: 'col-id' }, [
        el(
          'button',
          {
            type: 'button',
            className: 'ticket-open',
            'aria-label': `Open ticket ${t.id}: ${t.subject}`,
            onClick: open,
          },
          t.id,
        ),
      ]),
      el('td', { className: 'col-subject' }, [
        el('button', { type: 'button', className: 'ticket-open ticket-open--subject', onClick: open }, [
          el('span', { className: 'subject-text' }, t.subject),
          el('span', { className: 'tag-row' }, t.tags.map((tag) => el('span', { className: 'tag' }, tag))),
        ]),
      ]),
      el('td', { className: 'col-priority' }, el('span', { className: priorityClass(t.priority) }, t.priority)),
      el('td', { className: 'col-status' }, el('span', { className: statusClass(t.status) }, t.status)),
      el('td', { className: 'col-owner' }, t.owner),
      el('td', { className: 'col-sla' }, [
        el('span', { className: `sla${isAtRisk(t) ? ' sla--risk' : ''}` }, formatSla(t.slaHours)),
      ]),
    ],
  )
}

function renderTicketCard(t, selected) {
  const open = () => openTicket(t.id, { push: true })
  return el(
    'article',
    {
      className: `ticket-card${selected ? ' is-selected' : ''}${isAtRisk(t) ? ' is-risk' : ''}`,
      'data-testid': `ticket-${t.id}`,
    },
    [
      el('header', { className: 'ticket-card-head' }, [
        el(
          'button',
          {
            type: 'button',
            className: 'ticket-open',
            'aria-label': `Open ticket ${t.id}: ${t.subject}`,
            onClick: open,
          },
          t.id,
        ),
        el('span', { className: priorityClass(t.priority) }, t.priority),
      ]),
      el(
        'button',
        { type: 'button', className: 'ticket-open ticket-open--subject', onClick: open },
        t.subject,
      ),
      el('dl', { className: 'ticket-card-meta' }, [
        el('div', {}, [el('dt', {}, 'Status'), el('dd', {}, t.status)]),
        el('div', {}, [el('dt', {}, 'Owner'), el('dd', {}, t.owner)]),
        el('div', {}, [
          el('dt', {}, 'SLA'),
          el('dd', { className: isAtRisk(t) ? 'sla--risk' : '' }, formatSla(t.slaHours)),
        ]),
      ]),
      el('div', { className: 'tag-row' }, t.tags.map((tag) => el('span', { className: 'tag' }, tag))),
    ],
  )
}

function renderQueue() {
  if (state.fixture === 'loading') {
    return el(
      'div',
      {
        className: 'state-panel state-panel--loading',
        'data-testid': 'loading-state',
        role: 'status',
        'aria-live': 'polite',
      },
      [
        el('div', { className: 'state-spinner', 'aria-hidden': 'true' }),
        el('p', { className: 'state-heading' }, 'Preparing morning queue…'),
        el('p', { className: 'state-body' }, 'Loading the frozen Tuesday ticket set.'),
      ],
    )
  }

  if (state.fixture === 'error') {
    return el(
      'div',
      {
        className: 'state-panel state-panel--error',
        'data-testid': 'error-state',
        role: 'alert',
      },
      [
        el('h2', { className: 'state-heading' }, 'The queue could not be prepared.'),
        el(
          'p',
          { className: 'state-body' },
          'No ticket data was changed. Retry to restore the frozen morning queue.',
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn--primary',
            onClick: retryQueue,
          },
          'Retry queue',
        ),
      ],
    )
  }

  const visible = getVisibleTickets()

  if (!visible.length) {
    return el(
      'div',
      {
        className: 'state-panel state-panel--empty',
        'data-testid': 'empty-state',
      },
      [
        el('h2', { className: 'state-heading' }, 'No tickets match this view.'),
        el(
          'p',
          { className: 'state-body' },
          'Clear one or more filters to return to the morning queue.',
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn--primary',
            onClick: clearFilters,
          },
          'Clear filters',
        ),
      ],
    )
  }

  const useCards = window.matchMedia('(max-width: 767px)').matches

  if (useCards) {
    return el('div', { className: 'queue-list', 'data-testid': 'ticket-list' }, [
      el(
        'div',
        { className: 'ticket-cards', 'aria-label': 'Support tickets' },
        visible.map((t) => renderTicketCard(t, t.id === state.selectedId)),
      ),
    ])
  }

  return el('div', { className: 'queue-list', 'data-testid': 'ticket-list' }, [
    el('div', { className: 'table-wrap', role: 'region', 'aria-label': 'Support tickets' }, [
      el('table', { className: 'ticket-table' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { scope: 'col' }, 'ID'),
            el('th', { scope: 'col' }, 'Subject'),
            el('th', { scope: 'col' }, 'Priority'),
            el('th', { scope: 'col' }, 'Status'),
            el('th', { scope: 'col' }, 'Owner'),
            el('th', { scope: 'col' }, 'SLA'),
          ]),
        ]),
        el(
          'tbody',
          {},
          visible.map((t) => renderTicketRow(t, t.id === state.selectedId)),
        ),
      ]),
    ]),
  ])
}

function renderDetail() {
  const t = state.tickets.find((x) => x.id === state.selectedId)
  if (!t || !state.draft) return null

  const d = state.draft
  const errors = state.formErrors
  const showSuccess = state.successId === t.id

  const customerMark = el('div', { className: 'customer-mark', 'aria-label': `Customer ${t.customer}` }, [
    // Absent optional logo — monogram fallback
    el('span', { className: 'customer-monogram' }, t.customerMark),
    el('span', { className: 'customer-name' }, t.customer),
  ])

  const meta = el('dl', { className: 'detail-meta' }, [
    el('div', {}, [el('dt', {}, 'Customer impact'), el('dd', {}, t.impact)]),
    el('div', {}, [el('dt', {}, 'Reported'), el('dd', {}, t.reported)]),
    el('div', {}, [el('dt', {}, 'First-response target'), el('dd', {}, t.firstResponseTarget)]),
    el('div', {}, [el('dt', {}, 'Owner'), el('dd', {}, t.owner)]),
    el('div', {}, [el('dt', {}, 'Status'), el('dd', {}, t.status)]),
    el('div', {}, [
      el('dt', {}, 'Tags'),
      el(
        'dd',
        { className: 'tag-row' },
        t.tags.map((tag) => el('span', { className: 'tag' }, tag)),
      ),
    ]),
  ])

  const activity = el('section', { className: 'activity', 'aria-labelledby': 'activity-heading' }, [
    el('h3', { id: 'activity-heading', className: 'detail-section-title' }, 'Activity'),
    el(
      'ol',
      { className: 'activity-list' },
      [...t.activity].reverse().map((a) =>
        el('li', { className: 'activity-item' }, [
          el('time', { className: 'activity-time' }, a.at),
          el('p', { className: 'activity-text' }, a.text),
        ]),
      ),
    ),
  ])

  const noteErrorId = 'note-error'
  const ownerErrorId = 'owner-error'
  const statusErrorId = 'status-error'

  const form = el(
    'form',
    {
      className: 'update-form',
      'data-testid': 'ticket-update-form',
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault()
        submitUpdate(t.id)
      },
    },
    [
      el('h3', { className: 'detail-section-title' }, 'Handoff note'),
      el('div', { className: 'form-row' }, [
        el('label', { className: 'field', for: 'field-owner' }, [
          el('span', { className: 'field-label' }, 'Owner'),
          el(
            'select',
            {
              id: 'field-owner',
              className: `field-input${errors.owner ? ' is-invalid' : ''}`,
              name: 'owner',
              value: d.owner,
              'aria-invalid': errors.owner ? 'true' : 'false',
              'aria-describedby': errors.owner ? ownerErrorId : undefined,
              onChange: (e) => {
                state.draft.owner = e.target.value
                if (state.formErrors.owner) {
                  delete state.formErrors.owner
                  render()
                }
              },
            },
            OWNERS.map((o) => el('option', { value: o, selected: d.owner === o }, o)),
          ),
          errors.owner
            ? el('p', { id: ownerErrorId, className: 'field-error', role: 'alert' }, errors.owner)
            : null,
        ]),
        el('label', { className: 'field', for: 'field-status' }, [
          el('span', { className: 'field-label' }, 'Status'),
          el(
            'select',
            {
              id: 'field-status',
              className: `field-input${errors.status ? ' is-invalid' : ''}`,
              name: 'status',
              value: d.status,
              'aria-invalid': errors.status ? 'true' : 'false',
              'aria-describedby': errors.status ? statusErrorId : undefined,
              onChange: (e) => {
                state.draft.status = e.target.value
                if (state.formErrors.status) {
                  delete state.formErrors.status
                  render()
                }
              },
            },
            STATUSES.map((s) => el('option', { value: s, selected: d.status === s }, s)),
          ),
          errors.status
            ? el('p', { id: statusErrorId, className: 'field-error', role: 'alert' }, errors.status)
            : null,
        ]),
      ]),
      el('label', { className: 'field', for: 'field-note' }, [
        el('span', { className: 'field-label' }, 'Handoff note'),
        el('textarea', {
          id: 'field-note',
          className: `field-input field-textarea${errors.note ? ' is-invalid' : ''}`,
          name: 'note',
          rows: 4,
          value: d.note,
          'aria-invalid': errors.note ? 'true' : 'false',
          'aria-describedby': errors.note ? noteErrorId : 'note-hint',
          onInput: (e) => {
            state.draft.note = e.target.value
            if (state.formErrors.note && e.target.value.trim().length >= NOTE_MIN) {
              delete state.formErrors.note
              // Update error UI without full re-render killing focus — selective
              const err = document.getElementById(noteErrorId)
              if (err) err.remove()
              e.target.classList.remove('is-invalid')
              e.target.setAttribute('aria-invalid', 'false')
              e.target.setAttribute('aria-describedby', 'note-hint')
            }
          },
        }),
        el(
          'span',
          { id: 'note-hint', className: 'field-hint' },
          `At least ${NOTE_MIN} characters for a legible handoff.`,
        ),
        errors.note
          ? el('p', { id: noteErrorId, className: 'field-error', role: 'alert' }, errors.note)
          : null,
      ]),
      el('div', { className: 'form-actions' }, [
        el('button', { type: 'submit', className: 'btn btn--primary' }, 'Create internal note'),
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn--ghost',
            onClick: () => closeTicket({ push: true }),
          },
          'Close',
        ),
      ]),
      showSuccess
        ? el(
            'p',
            {
              className: 'success-banner',
              'data-testid': 'ticket-update-success',
              role: 'status',
              'aria-live': 'polite',
            },
            SUCCESS_MESSAGE,
          )
        : null,
    ],
  )

  const dialog = el(
    'div',
    {
      className: 'detail-panel',
      'data-testid': 'ticket-detail',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'detail-title',
    },
    [
      el('div', { className: 'detail-panel-inner' }, [
        el('header', { className: 'detail-header' }, [
          el('div', { className: 'detail-header-text' }, [
            el('p', { className: 'detail-id' }, t.id),
            el('h2', { id: 'detail-title', className: 'detail-title' }, t.subject),
          ]),
          el(
            'button',
            {
              type: 'button',
              className: 'icon-close',
              'aria-label': 'Close ticket detail',
              onClick: () => closeTicket({ push: true }),
            },
            '×',
          ),
        ]),
        customerMark,
        el('div', { className: 'detail-badges' }, [
          el('span', { className: priorityClass(t.priority) }, t.priority),
          el('span', { className: statusClass(t.status) }, t.status),
          el('span', { className: `sla${isAtRisk(t) ? ' sla--risk' : ''}` }, `SLA ${formatSla(t.slaHours)}`),
        ]),
        el('section', { className: 'detail-description' }, [
          el('h3', { className: 'detail-section-title' }, 'Description'),
          el('p', {}, t.description),
        ]),
        meta,
        activity,
        form,
      ]),
    ],
  )

  return el('div', { className: 'detail-backdrop', onClick: (e) => {
    if (e.target === e.currentTarget) closeTicket({ push: true })
  } }, [dialog])
}

function renderPageHead() {
  return el('div', { className: 'page-head' }, [
    el('p', { className: 'eyebrow' }, 'Tuesday · Morning queue'),
    el('div', { className: 'page-head-row' }, [
      el('div', {}, [
        el('h1', { className: 'page-title' }, 'Support operations'),
        el(
          'p',
          { className: 'page-support' },
          'Prioritise customer impact, protect response windows and leave the next shift a legible queue.',
        ),
      ]),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn--primary btn--create',
          onClick: () => {
            // Focus search as lightweight internal-note entry ramp when nothing selected
            const first = document.querySelector('.ticket-open')
            if (state.selectedId) {
              const ta = document.getElementById('field-note')
              if (ta) ta.focus()
            } else if (first) first.focus()
          },
        },
        'Create internal note',
      ),
    ]),
  ])
}

function render() {
  const root = document.getElementById('app')
  if (!root) return

  const shell = el('div', { className: 'ops-shell', 'data-testid': 'ops-shell' }, [
    renderHeader(),
    el('main', { className: 'ops-main', id: 'queue' }, [
      renderPageHead(),
      state.fixture === 'loading' || state.fixture === 'error'
        ? null
        : el('div', { className: 'overview-row' }, [renderMetrics(), renderChart()]),
      state.fixture === 'loading' || state.fixture === 'error' ? null : renderFilters(),
      renderQueue(),
    ]),
    renderDetail(),
  ])

  root.replaceChildren(shell)

  // Focus management for dialog
  if (state.selectedId && state.draft) {
    const panel = root.querySelector('[data-testid="ticket-detail"]')
    if (panel && !panel.contains(document.activeElement)) {
      const closeBtn = panel.querySelector('.icon-close')
      if (closeBtn) closeBtn.focus()
    }
    document.body.classList.add('detail-open')
  } else {
    document.body.classList.remove('detail-open')
  }
}

// ——— Actions ———

function setView(view) {
  if (!VIEWS.includes(view)) return
  state.view = view
  writeUrl({ push: true })
  render()
}

function setSort(sort) {
  if (!SORTS.includes(sort)) return
  state.sort = sort
  writeUrl({ push: true })
  render()
}

function onSearchInput(value) {
  state.searchInput = value
  if (state.searchTimer) clearTimeout(state.searchTimer)
  state.searchTimer = setTimeout(() => {
    commitSearch(value, { push: true })
  }, SEARCH_DEBOUNCE_MS)
}

function commitSearch(value, { push }) {
  if (state.searchTimer) {
    clearTimeout(state.searchTimer)
    state.searchTimer = null
  }
  const next = value.trim()
  state.searchInput = value
  if (state.q === next) {
    // still re-sync URL if they pressed enter with same q
    return
  }
  state.q = next
  writeUrl({ push })
  render()
}

function openTicket(id, { push }) {
  state.returnFocusId = id
  state.selectedId = id
  openDraftFor(id)
  writeUrl({ push })
  render()
}

function closeTicket({ push }) {
  const returnId = state.returnFocusId || state.selectedId
  state.selectedId = null
  state.draft = null
  state.formErrors = {}
  state.successId = null
  writeUrl({ push })
  render()
  if (returnId) {
    const btn = document.querySelector(
      `[data-testid="ticket-${returnId}"] .ticket-open`,
    )
    if (btn) btn.focus()
  }
  state.returnFocusId = null
}

function submitUpdate(id) {
  const t = state.tickets.find((x) => x.id === id)
  if (!t || !state.draft) return

  const errors = {}
  const note = state.draft.note.trim()
  if (!OWNERS.includes(state.draft.owner)) {
    errors.owner = 'Select a valid owner.'
  }
  if (!STATUSES.includes(state.draft.status)) {
    errors.status = 'Select a valid status.'
  }
  if (note.length < NOTE_MIN) {
    errors.note = `Add a handoff note of at least ${NOTE_MIN} characters.`
  }

  if (Object.keys(errors).length) {
    state.formErrors = errors
    state.successId = null
    render()
    const firstErr = document.querySelector('.field-error')
    if (firstErr) {
      const field = firstErr.previousElementSibling || firstErr
      if (field && typeof field.focus === 'function') field.focus()
      else firstErr.focus()
    }
    // Focus invalid control
    if (errors.note) document.getElementById('field-note')?.focus()
    else if (errors.owner) document.getElementById('field-owner')?.focus()
    else if (errors.status) document.getElementById('field-status')?.focus()
    return
  }

  t.owner = state.draft.owner
  t.status = state.draft.status
  const stamp = nowLabel()
  t.activity.push({
    at: stamp,
    text: `Benchmark update — owner ${t.owner}, status ${t.status}. Handoff: ${note}`,
  })

  state.formErrors = {}
  state.successId = id
  state.draft = {
    owner: t.owner,
    status: t.status,
    note: '',
  }
  render()
}

function retryQueue() {
  state.fixture = null
  state.tickets = cloneTickets(SOURCE_TICKETS)
  writeUrl({ push: true })
  render()
}

function clearFilters() {
  state.view = 'all'
  state.q = ''
  state.searchInput = ''
  state.sort = 'sla'
  state.fixture = null
  writeUrl({ push: true })
  render()
}

// ——— Keyboard ———

function onKeydown(e) {
  if (e.key === 'Escape' && state.selectedId) {
    e.preventDefault()
    closeTicket({ push: true })
    return
  }
}

// ——— Boot ———

function boot() {
  document.title = 'Patchbay · Support operations'
  document.documentElement.dataset.siteosStarter = 'neutral-web-v1'
  document.documentElement.dataset.app = 'patchbay-ops'

  const parsed = parseUrl()
  applyParsed(parsed)

  // Loading fixture: simulate brief deterministic present — still interactive chrome
  if (state.fixture === 'loading') {
    // stay in loading until user changes URL (or we could auto-clear — brief says present loading state)
  }

  writeUrl({ push: false })
  render()

  window.addEventListener('popstate', () => {
    const p = parseUrl()
    applyParsed(p)
    render()
  })

  document.addEventListener('keydown', onKeydown)

  const mq = window.matchMedia('(max-width: 767px)')
  const onViewport = () => render()
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onViewport)
  else mq.addListener(onViewport)
}

boot()
