import {
  fixtureTickets,
  fixtureChartHours,
  fixtureChartBuckets,
  owners,
  statuses,
  priorityRank,
} from './data.js'

const ROOT = document.getElementById('app')
if (!ROOT) throw new Error('Missing #app root')

const SEARCH_DEBOUNCE_MS = 220
const INITIAL_LOADING_MS = 520

let state = {
  tickets: structuredClone(fixtureTickets),
  fixture: null, // 'loading' | 'empty' | 'error'
  view: 'all',
  q: '',
  sort: 'sla',
  selectedId: null,
  isLoading: true,
  successId: null,
  searchInputValue: '',
}

let searchTimeout = null
let loadingTimeout = null

function readStateFromURL() {
  const params = new URLSearchParams(window.location.search)
  const fixture = params.get('fixture')
  const view = params.get('view')
  const q = params.get('q') || ''
  const sort = params.get('sort')
  const selectedId = params.get('ticket') || null

  return {
    fixture:
      fixture === 'loading' || fixture === 'empty' || fixture === 'error'
        ? fixture
        : null,
    view:
      view === 'all' || view === 'unassigned' || view === 'risk' || view === 'waiting'
        ? view
        : 'all',
    q,
    sort:
      sort === 'sla' || sort === 'newest' || sort === 'priority' ? sort : 'sla',
    selectedId,
    searchInputValue: q,
  }
}

function pushURL(next) {
  const params = new URLSearchParams()
  if (next.fixture) params.set('fixture', next.fixture)
  if (next.view && next.view !== 'all') params.set('view', next.view)
  if (next.q) params.set('q', next.q)
  if (next.sort && next.sort !== 'sla') params.set('sort', next.sort)
  if (next.selectedId) params.set('ticket', next.selectedId)
  const url = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`
  if (url !== window.location.href.replace(window.location.origin, '')) {
    try {
      window.history.pushState(next, '', url)
    } catch {
      // Ignore file:// security errors; app still works.
    }
  }
}

function isUnresolved(t) {
  return t.status !== 'Resolved'
}

function isAtRisk(t) {
  return isUnresolved(t) && t.slaHours !== null && t.slaHours <= 2.5
}

function isUnassigned(t) {
  return isUnresolved(t) && t.owner === 'Unassigned'
}

function isWaiting(t) {
  return t.status === 'Waiting'
}

function filteredTickets() {
  let list = state.tickets
  switch (state.view) {
    case 'unassigned':
      list = list.filter(isUnassigned)
      break
    case 'risk':
      list = list.filter(isAtRisk)
      break
    case 'waiting':
      list = list.filter(isWaiting)
      break
  }
  if (state.q.trim()) {
    const needle = state.q.toLowerCase()
    list = list.filter(
      (t) =>
        t.id.toLowerCase().includes(needle) ||
        t.subject.toLowerCase().includes(needle) ||
        t.tags.some((tag) => tag.toLowerCase().includes(needle))
    )
  }
  return list
}

function sortedTickets(list) {
  const next = [...list]
  switch (state.sort) {
    case 'newest':
      next.sort((a, b) => Number(b.id.split('-')[1]) - Number(a.id.split('-')[1]))
      break
    case 'priority':
      next.sort((a, b) => {
        const diff = priorityRank[a.priority] - priorityRank[b.priority]
        return diff || Number(b.id.split('-')[1]) - Number(a.id.split('-')[1])
      })
      break
    case 'sla':
    default:
      next.sort((a, b) => {
        const aVal = a.slaHours ?? Infinity
        const bVal = b.slaHours ?? Infinity
        return aVal - bVal || Number(b.id.split('-')[1]) - Number(a.id.split('-')[1])
      })
  }
  return next
}

function median(values) {
  if (!values.length) return 0
  const arr = [...values].sort((a, b) => a - b)
  const mid = Math.floor(arr.length / 2)
  return arr.length % 2 !== 0
    ? arr[mid]
    : Number(((arr[mid - 1] + arr[mid]) / 2).toFixed(1))
}

function deriveMetrics() {
  const open = state.tickets.filter(isUnresolved)
  return {
    openTickets: open.length,
    atRisk: open.filter((t) => t.slaHours !== null && t.slaHours <= 2.5).length,
    unassigned: open.filter((t) => t.owner === 'Unassigned').length,
    medianFirstResponse: median(open.map((t) => t.slaHours ?? 0)),
  }
}

function deriveChartData() {
  const counts = fixtureChartHours.map(() => 0)
  state.tickets.forEach((t) => {
    if (!isUnresolved(t)) return
    const key = t.expiresHour
    const idx = fixtureChartHours.indexOf(key)
    if (idx >= 0) counts[idx] += 1
  })
  return counts
}

function formatDate(d = new Date()) {
  return d.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'className') node.className = v
    else if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'dataset')
      Object.entries(v).forEach(([dk, dv]) => (node.dataset[dk] = dv))
    else node.setAttribute(k, v)
  })
  children.forEach((c) => {
    if (c == null) return
    if (typeof c === 'string' || typeof c === 'number')
      node.appendChild(document.createTextNode(String(c)))
    else node.appendChild(c)
  })
  return node
}

function srOnly(text) {
  return el('span', { className: 'sr-only' }, [text])
}

function renderHeader() {
  const nav = el('nav', { className: 'app-nav', 'aria-label': 'Patchbay primary' }, [
    el('button', {
      className: 'menu-toggle',
      'aria-expanded': 'false',
      'aria-controls': 'primary-menu',
      onClick(e) {
        const btn = e.currentTarget
        const menu = document.getElementById('primary-menu')
        const open = btn.getAttribute('aria-expanded') === 'true'
        btn.setAttribute('aria-expanded', String(!open))
        menu.classList.toggle('is-open', !open)
      },
    }, [
      srOnly('Menu'),
      el('span', { className: 'menu-burger' }, [el('span'), el('span'), el('span')]),
    ]),
    el('div', { className: 'brand' }, [
      el('div', { className: 'logo', 'aria-hidden': 'true' }, ['PB']),
      el('div', { className: 'brand-text' }, [
        el('strong', {}, ['Patchbay']),
        el('span', {}, ['Northstar Cloud']),
      ]),
    ]),
    el('ul', { id: 'primary-menu', className: 'primary-menu', role: 'menubar' }, [
      el('li', {}, [el('a', { href: '?view=all', role: 'menuitem', className: 'is-active' }, ['Queue'])]),
      el('li', {}, [el('a', { href: '#', role: 'menuitem', 'aria-disabled': 'true' }, ['Schedule'])]),
      el('li', {}, [el('a', { href: '#', role: 'menuitem', 'aria-disabled': 'true' }, ['Reports'])]),
    ]),
    el('div', { className: 'user-menu' }, [
      el('span', { className: 'user-avatar', 'aria-hidden': 'true' }, ['OP']),
      srOnly('Operator'),
    ]),
  ])
  return el('header', { className: 'app-header' }, [
    el('div', { className: 'container header-inner' }, [nav]),
  ])
}

function renderMetrics() {
  const metrics = deriveMetrics()
  const items = [
    { label: 'Open tickets', value: metrics.openTickets },
    { label: 'At risk', value: metrics.atRisk, variant: 'risk' },
    { label: 'Unassigned', value: metrics.unassigned },
    { label: 'Median first response', value: `${metrics.medianFirstResponse}h` },
  ]
  return el('section', { className: 'queue-metrics', 'data-testid': 'queue-metrics', 'aria-label': 'Queue summary' },
    items.map((m) =>
      el('div', { className: `metric metric--${m.variant || 'default'}` }, [
        el('span', { className: 'metric-value' }, [m.value]),
        el('span', { className: 'metric-label' }, [m.label]),
      ])
    )
  )
}

function renderTabs() {
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'unassigned', label: 'Needs owner' },
    { key: 'risk', label: 'At risk' },
    { key: 'waiting', label: 'Waiting' },
  ]
  return el('div', { className: 'queue-tabs', role: 'tablist', 'aria-label': 'Queue views' },
    tabs.map((t) =>
      el('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(state.view === t.key),
        'aria-controls': 'ticket-list-panel',
        className: `queue-tab ${state.view === t.key ? 'is-active' : ''}`,
        onClick() {
          setState({ view: t.key })
        },
      }, [t.label])
    )
  )
}

function renderFilters() {
  const searchId = 'queue-search-input'
  const sortId = 'queue-sort-select'
  return el('div', { className: 'queue-filters', 'data-testid': 'queue-filters' }, [
    renderTabs(),
    el('div', { className: 'filter-tools' }, [
      el('div', { className: 'field field--search' }, [
        el('label', { htmlFor: searchId, className: 'field-label' }, ['Search tickets']),
        el('input', {
          id: searchId,
          type: 'search',
          className: 'input input--search',
          placeholder: 'ID, subject or tag',
          value: state.searchInputValue,
          'data-testid': 'queue-search',
          'aria-autocomplete': 'none',
          onInput(e) {
            const value = e.currentTarget.value
            state.searchInputValue = value
            if (searchTimeout) clearTimeout(searchTimeout)
            searchTimeout = setTimeout(() => {
              setState({ q: value })
            }, SEARCH_DEBOUNCE_MS)
          },
        }),
      ]),
      el('div', { className: 'field field--sort' }, [
        el('label', { htmlFor: sortId, className: 'field-label' }, ['Sort queue']),
        el('select', {
          id: sortId,
          className: 'input input--select',
          'data-testid': 'queue-sort',
          onChange(e) {
            setState({ sort: e.currentTarget.value })
          },
        }, [
          el('option', { value: 'sla', selected: state.sort === 'sla' }, ['SLA first']),
          el('option', { value: 'newest', selected: state.sort === 'newest' }, ['Newest']),
          el('option', { value: 'priority', selected: state.sort === 'priority' }, ['Priority']),
        ]),
      ]),
    ]),
  ])
}

function priorityBadge(t) {
  const map = {
    Urgent: { short: 'U', class: 'priority--urgent' },
    High: { short: 'H', class: 'priority--high' },
    Medium: { short: 'M', class: 'priority--medium' },
    Low: { short: 'L', class: 'priority--low' },
  }
  const info = map[t.priority] || map.Low
  return el('span', { className: `priority-badge ${info.class}` }, [
    el('span', { className: 'priority-vis', 'aria-hidden': 'true' }, [info.short]),
    el('span', {}, [t.priority]),
  ])
}

function statusBadge(t) {
  const map = {
    Open: 'status--open',
    Investigating: 'status--investigating',
    Waiting: 'status--waiting',
    Resolved: 'status--resolved',
  }
  return el('span', { className: `status-badge ${map[t.status] || ''}` }, [t.status])
}

function slaCell(t) {
  const atRisk = isAtRisk(t)
  return el('span', { className: `sla-cell ${atRisk ? 'sla-cell--risk' : ''}` }, [
    atRisk ? el('span', { className: 'sla-dot', 'aria-hidden': 'true' }, ['●']) : null,
    `${t.slaHours}h`,
  ])
}

function renderQueueTable(list) {
  const table = el('table', { className: 'ticket-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { scope: 'col' }, ['ID']),
        el('th', { scope: 'col' }, ['Subject']),
        el('th', { scope: 'col' }, ['Priority']),
        el('th', { scope: 'col' }, ['Status']),
        el('th', { scope: 'col' }, ['Owner']),
        el('th', { scope: 'col' }, ['SLA']),
      ]),
    ]),
    el('tbody', {},
      list.map((t) =>
        el('tr', { className: state.selectedId === t.id ? 'is-selected' : '' }, [
          el('td', {}, [
            el('button', {
              type: 'button',
              className: 'row-button',
              'data-testid': `ticket-${t.id}`,
              'aria-label': `Open ticket ${t.id} ${t.subject}`,
              onClick() { openDetail(t.id) },
              onKeyDown(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(t.id) } },
            }, [t.id]),
          ]),
          el('td', {}, [t.subject]),
          el('td', {}, [priorityBadge(t)]),
          el('td', {}, [statusBadge(t)]),
          el('td', {}, [t.owner]),
          el('td', {}, [slaCell(t)]),
        ])
      )
    ),
  ])
  return el('div', { className: 'ticket-table-wrap', role: 'region', 'aria-label': 'Ticket queue', tabindex: '0' }, [table])
}

function renderQueueCards(list) {
  return el('div', { className: 'ticket-cards' },
    list.map((t) =>
      el('article', { className: `ticket-card ${state.selectedId === t.id ? 'is-selected' : ''}` }, [
        el('div', { className: 'card-header' }, [
          el('button', {
            type: 'button',
            className: 'card-id',
            'data-testid': `ticket-${t.id}`,
            'aria-label': `Open ticket ${t.id}`,
            onClick() { openDetail(t.id) },
          }, [t.id]),
          priorityBadge(t),
        ]),
        el('h3', { className: 'card-subject' }, [t.subject]),
        el('dl', { className: 'card-meta' }, [
          el('div', {}, [el('dt', {}, ['Status']), el('dd', {}, [statusBadge(t)])]),
          el('div', {}, [el('dt', {}, ['Owner']), el('dd', {}, [t.owner])]),
          el('div', {}, [el('dt', {}, ['SLA']), el('dd', {}, [slaCell(t)])]),
        ]),
      ])
    )
  )
}

function renderTicketList() {
  const list = sortedTickets(filteredTickets())
  const panel = el('section', {
    id: 'ticket-list-panel',
    className: 'ticket-list',
    'data-testid': 'ticket-list',
    'aria-label': 'Tickets',
  })

  if (list.length === 0) {
    panel.classList.add('ticket-list--empty')
    panel.append(
      el('div', { className: 'empty-state' }, [
        el('h2', {}, ['No tickets match this view.']),
        el('p', {}, ['Clear one or more filters to return to the morning queue.']),
        el('button', {
          type: 'button',
          className: 'button button--primary',
          onClick() { setState({ view: 'all', q: '' }) },
        }, ['Clear filters']),
      ])
    )
    return panel
  }

  panel.append(
    el('div', { className: 'ticket-list-table' }, [renderQueueTable(list)]),
    el('div', { className: 'ticket-list-cards' }, [renderQueueCards(list)])
  )
  return panel
}

function renderChart() {
  const data = deriveChartData()
  const max = Math.max(1, ...data)
  const total = data.reduce((a, b) => a + b, 0)
  const altText = `SLA exposure by hour: ${fixtureChartHours
    .map((h, i) => `${h}:00 — ${data[i]} ticket${data[i] === 1 ? '' : 's'}`)
    .join(', ')}. Total ${total} tickets.`

  const bars = fixtureChartHours.map((hour, i) => {
    const value = data[i]
    const heightPct = (value / max) * 100
    return el('div', { className: 'chart-bar' }, [
      el('div', { className: 'bar-track' }, [
        el('div', {
          className: 'bar-fill',
          style: `height:${heightPct}%`,
          role: 'img',
          'aria-label': `${hour}:00 — ${value} ticket${value === 1 ? '' : 's'}`,
        }),
      ]),
      el('span', { className: 'bar-label' }, [hour]),
    ])
  })

  return el('section', { className: 'sla-chart', 'data-testid': 'sla-chart', 'aria-labelledby': 'sla-chart-title' }, [
    el('div', { className: 'chart-header' }, [
      el('h2', { id: 'sla-chart-title' }, ['SLA exposure by hour']),
      el('p', {}, ['Tickets whose first-response window expires in each of the next six hours.']),
    ]),
    el('div', { className: 'chart-plot', role: 'group', 'aria-label': altText }, bars),
    el('p', { className: 'sr-only' }, [altText]),
  ])
}

function renderLoading() {
  return el('div', { className: 'state state--loading', 'data-testid': 'loading-state' }, [
    el('div', { className: 'spinner', 'aria-hidden': 'true' }),
    el('p', {}, ['Preparing the morning queue…']),
    srOnly('Loading queue'),
  ])
}

function renderError() {
  return el('div', { className: 'state state--error', 'data-testid': 'error-state' }, [
    el('h2', {}, ['The queue could not be prepared.']),
    el('p', {}, ['No ticket data was changed. Retry to restore the frozen morning queue.']),
    el('button', {
      type: 'button',
      className: 'button button--primary',
      onClick() { setState({ fixture: null }) },
    }, ['Retry queue']),
  ])
}

function renderEmptyFixture() {
  return el('div', { className: 'state state--empty', 'data-testid': 'empty-state' }, [
    el('h2', {}, ['No tickets match this view.']),
    el('p', {}, ['Clear one or more filters to return to the morning queue.']),
    el('button', {
      type: 'button',
      className: 'button button--primary',
      onClick() { setState({ view: 'all', q: '', fixture: null }) },
    }, ['Clear filters']),
  ])
}

function renderMain() {
  if (state.isLoading || state.fixture === 'loading') {
    return renderLoading()
  }
  if (state.fixture === 'error') {
    return renderError()
  }
  if (state.fixture === 'empty') {
    return renderEmptyFixture()
  }

  return el('div', { className: 'main-grid' }, [
    el('div', { className: 'overview-col' }, [
      renderMetrics(),
      renderChart(),
    ]),
    el('div', { className: 'queue-col' }, [
      renderFilters(),
      renderTicketList(),
    ]),
  ])
}

function selectedTicket() {
  return state.tickets.find((t) => t.id === state.selectedId) || null
}

function renderActivityEntries(entries) {
  return el('ul', { className: 'activity-list' },
    entries.map((entry) =>
      el('li', { className: 'activity-entry' }, [
        el('time', { dateTime: entry.iso }, [entry.timestamp]),
        el('p', {}, [entry.text]),
      ])
    )
  )
}

function trapFocus(drawer) {
  const focusables = Array.from(
    drawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.disabled && el.offsetParent !== null)
  if (!focusables.length) return
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  first.focus()
  drawer.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  })
}

function closeDetail() {
  setState({ selectedId: null, successId: null })
}

function saveTicket(id, owner, status, note) {
  const ticket = state.tickets.find((t) => t.id === id)
  if (!ticket) return
  const changed = ticket.owner !== owner || ticket.status !== status || note.trim()
  ticket.owner = owner
  ticket.status = status
  if (note.trim()) {
    ticket.activity.unshift({
      iso: new Date().toISOString(),
      timestamp: formatDate(new Date()),
      text: `Handoff note added: ${note.trim()}`,
    })
  }
  if (changed) {
    ticket.activity.unshift({
      iso: new Date().toISOString(),
      timestamp: formatDate(new Date()),
      text: `Ticket updated — owner set to ${owner}, status set to ${status}.`,
    })
  }
  setState({ successId: id })
}

function renderDetail() {
  const ticket = selectedTicket()
  if (!ticket) return null

  const drawer = el('div', {
    className: 'detail-drawer',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'detail-title',
    'data-testid': 'ticket-detail',
  })

  const backdrop = el('div', { className: 'detail-backdrop', onClick: closeDetail })

  let ownerValue = ticket.owner
  let statusValue = ticket.status
  let noteValue = ''
  let submitted = false
  let successLive = state.successId === ticket.id

  const title = el('h2', { id: 'detail-title', className: 'detail-title' }, [
    el('span', { className: 'detail-id' }, [ticket.id]),
    ticket.subject,
  ])
  const closeBtn = el('button', {
    type: 'button',
    className: 'button button--ghost detail-close',
    'aria-label': 'Close ticket detail',
    onClick: closeDetail,
  }, ['Close'])

  const impactSection = el('section', { className: 'detail-section', 'aria-labelledby': 'impact-label' }, [
    el('h3', { id: 'impact-label' }, ['Customer impact']),
    el('p', {}, [ticket.impact]),
  ])

  const metaGrid = el('dl', { className: 'detail-meta' }, [
    el('div', {}, [el('dt', {}, ['Reported']), el('dd', {}, [ticket.reported])]),
    el('div', {}, [el('dt', {}, ['First-response target']), el('dd', {}, [`${ticket.slaHours}h`])]),
  ])

  const descriptionSection = el('section', { className: 'detail-section' }, [
    el('h3', {}, ['Description']),
    el('p', {}, [ticket.description]),
  ])

  const tagsSection = el('section', { className: 'detail-section', 'aria-labelledby': 'tags-label' }, [
    el('h3', { id: 'tags-label' }, ['Tags']),
    el('ul', { className: 'tag-list' }, ticket.tags.map((tag) => el('li', {}, [tag]))),
  ])

  const ownerSelect = el('select', {
    id: 'detail-owner',
    className: 'input',
    onChange(e) { ownerValue = e.currentTarget.value },
  }, owners.map((o) => el('option', { value: o, selected: o === ticket.owner }, [o])))

  const statusSelect = el('select', {
    id: 'detail-status',
    className: 'input',
    onChange(e) { statusValue = e.currentTarget.value },
  }, statuses.map((s) => el('option', { value: s, selected: s === ticket.status }, [s])))

  const noteField = el('textarea', {
    id: 'detail-note',
    className: 'input input--textarea',
    rows: 4,
    'aria-describedby': 'note-help note-error',
    onInput(e) { noteValue = e.currentTarget.value },
  })

  const noteError = el('p', { id: 'note-error', className: 'field-error' }, [
    'Enter a note of at least 10 characters.',
  ])
  const successRegion = el('div', {
    className: 'success-banner',
    'data-testid': 'ticket-update-success',
    role: 'status',
    'aria-live': 'polite',
  }, [
    'Ticket updated. The queue and activity record now reflect this local benchmark change.',
  ])
  successRegion.hidden = !successLive

  const form = el('form', {
    className: 'ticket-update-form',
    'data-testid': 'ticket-update-form',
    onSubmit(e) {
      e.preventDefault()
      submitted = true
      const valid = noteValue.trim().length >= 10
      noteError.hidden = valid
      noteField.setAttribute('aria-invalid', String(!valid))
      if (!valid) {
        noteField.focus()
        return
      }
      saveTicket(ticket.id, ownerValue, statusValue, noteValue)
      noteValue = ''
      noteField.value = ''
      successRegion.hidden = false
      successLive = true
    },
  }, [
    el('h3', {}, ['Create internal note']),
    el('div', { className: 'form-grid' }, [
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'detail-owner', className: 'field-label' }, ['Owner']),
        ownerSelect,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'detail-status', className: 'field-label' }, ['Status']),
        statusSelect,
      ]),
    ]),
    el('div', { className: 'field' }, [
      el('label', { htmlFor: 'detail-note', className: 'field-label' }, ['Handoff note']),
      noteField,
      el('p', { id: 'note-help', className: 'field-hint' }, ['Required. At least 10 characters.']),
      noteError,
    ]),
    el('div', { className: 'form-actions' }, [
      el('button', { type: 'button', className: 'button button--secondary', onClick: closeDetail }, ['Cancel']),
      el('button', { type: 'submit', className: 'button button--primary' }, ['Save change']),
    ]),
    successRegion,
  ])

  noteError.hidden = true

  const activitySection = el('section', { className: 'detail-section activity-section', 'aria-labelledby': 'activity-label' }, [
    el('h3', { id: 'activity-label' }, ['Activity']),
    renderActivityEntries(ticket.activity),
  ])

  drawer.append(
    el('div', { className: 'detail-header' }, [title, closeBtn]),
    el('div', { className: 'detail-body' }, [
      el('div', { className: 'detail-summary' }, [
        impactSection,
        metaGrid,
        descriptionSection,
        tagsSection,
      ]),
      form,
      activitySection,
    ])
  )

  return el('div', {
    className: 'detail-shell',
    onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeDetail()
      }
    },
  }, [backdrop, drawer])
}

function openDetail(id) {
  setState({ selectedId: id })
}

function setState(patch) {
  state = { ...state, ...patch }
  if (!state.selectedId) state.successId = null
  pushURL(state)
  render()
}

function render() {
  ROOT.innerHTML = ''
  const shell = el('div', { className: 'ops-shell', 'data-testid': 'ops-shell' })
  shell.append(
    renderHeader(),
    el('main', { className: 'app-main' }, [
      el('div', { className: 'container' }, [
        el('div', { className: 'page-header' }, [
          el('span', { className: 'eyebrow' }, ['Tuesday · Morning queue']),
          el('h1', {}, ['Support operations']),
          el('p', { className: 'lede' }, [
            'Prioritise customer impact, protect response windows and leave the next shift a legible queue.',
          ]),
        ]),
        renderMain(),
      ]),
    ])
  )
  const detail = renderDetail()
  if (detail) shell.appendChild(detail)
  ROOT.appendChild(shell)

  if (detail) {
    const drawer = detail.querySelector('.detail-drawer')
    if (drawer) trapFocus(drawer)
    document.body.classList.add('detail-open')
  } else {
    document.body.classList.remove('detail-open')
    const previouslySelected = document.querySelector(`[data-testid="ticket-${state.selectedId || ''}"]`)
    // no selected row
  }
}

function init() {
  const fromURL = readStateFromURL()
  state = {
    ...state,
    ...fromURL,
    successId: null,
    isLoading: !fromURL.fixture, // show loading only on normal init
  }

  window.addEventListener('popstate', (e) => {
    const next = readStateFromURL()
    state = { ...state, ...next, successId: null }
    render()
  })

  if (state.fixture === 'loading') {
    render()
    return
  }

  if (state.isLoading) {
    render()
    loadingTimeout = setTimeout(() => {
      state.isLoading = false
      render()
    }, INITIAL_LOADING_MS)
  } else {
    render()
  }
}

init()
