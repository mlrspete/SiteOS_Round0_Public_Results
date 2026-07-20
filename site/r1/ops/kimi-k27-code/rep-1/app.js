(() => {
  "use strict";

  const APP_ID = "app";
  const STORAGE_NS = "patchbay-ops-v1";
  const REPORTED_BASE = new Date("2025-07-14T08:00:00.000Z").getTime();

  const OWNERS = ["Unassigned", "Imani", "Theo", "Marta"];
  const STATUSES = ["Open", "Investigating", "Waiting", "Resolved"];
  const PRIORITIES = ["Urgent", "High", "Medium", "Low"];
  const PRIORITY_ORDER = { Urgent: 0, High: 1, Medium: 2, Low: 3 };

  const CHART_DATA = [3, 2, 1, 1, 0, 1];
  const CHART_LABELS = ["09", "10", "11", "12", "13", "14"];

  const VIEWS = [
    { key: "all", label: "All" },
    { key: "unassigned", label: "Needs owner" },
    { key: "risk", label: "At risk" },
    { key: "waiting", label: "Waiting" },
  ];

  const SORTS = [
    { key: "sla", label: "SLA first" },
    { key: "newest", label: "Newest" },
    { key: "priority", label: "Priority" },
  ];

  const longDescription =
    "Large workspace exports consistently stall at 92% completion " +
    "across the Reports & Analytics module. The behaviour reproduces on " +
    "workspaces exceeding five thousand records, and the stall does not " +
    "recover without a manual job restart. Engineering triage indicates " +
    "the worker pool saturates its memory allowance when serialising the " +
    "final result set, and the current retry policy only retries the last " +
    "chunk, which leaves the export in a permanently incomplete state. " +
    "Customers have reported that smaller exports complete normally and " +
    "that incremental exports are unaffected, so the issue appears tied " +
    "to full historical exports. The support team has already collected " +
    "server-side memory profiles and has requested an escalation to the " +
    "platform engineering squad. A temporary workaround is to split the " +
    "export into date-bounded segments of no more than one thousand " +
    "records each, which is operationally expensive for the affected " +
    "enterprise accounts. This ticket blocks a scheduled billing close " +
    "for at least two large customers and must be resolved before the " +
    "end of the morning queue. Please preserve the attached heap snapshot " +
    "and memory graph when routing ownership to the next shift.";

  const customers = {
    northstar: { name: "Northstar Cloud", monogram: "NC", logo: "./assets/northstar-logo.svg" },
    acme: { name: "Acme Corp", monogram: "AC", logo: "./assets/acme-logo.svg" },
    wayfarer: { name: "Wayfarer Industries", monogram: "WI", logo: "./assets/wayfarer-logo.svg" },
    horizon: { name: "Horizon Labs", monogram: "HL", logo: "./assets/horizon-labs-logo.svg" },
    stellar: { name: "Stellar Inc", monogram: "SI", logo: "./assets/stellar-logo.svg" },
    boulder: { name: "Boulder Co", monogram: "BC", logo: "./assets/boulder-logo.svg" },
    coastal: { name: "Coastal Tech", monogram: "CT", logo: "./assets/coastal-logo.svg" },
    petal: { name: "Petal Project", monogram: "PP", logo: "./assets/petal-logo.svg" },
  };

  function baseActivity(id, action) {
    return [
      { timestamp: REPORTED_BASE - 3600 * 1000, text: `Automation opened ${id} from customer channel.` },
      { timestamp: REPORTED_BASE - 1800 * 1000, text: "Initial triage completed and priority assigned based on SLA exposure." },
      { timestamp: REPORTED_BASE - 600 * 1000, text: action },
    ];
  }

  const sourceTickets = [
    {
      id: "PB-1048",
      subject: "Exports stall at 92% for large workspaces",
      priority: "Urgent",
      status: "Open",
      owner: "Unassigned",
      slaHours: 0.7,
      tags: ["exports", "enterprise"],
      customer: customers.northstar,
      description: longDescription,
      impact: "Large workspace exports are blocked entirely until the last chunk is retried manually.",
      reported: new Date(REPORTED_BASE).toISOString(),
      activity: baseActivity("PB-1048", "Escalated to platform engineering with memory profile attached."),
    },
    {
      id: "PB-1047",
      subject: "SSO redirect loops after domain update",
      priority: "High",
      status: "Investigating",
      owner: "Imani",
      slaHours: 1.4,
      tags: ["auth", "sso"],
      customer: customers.acme,
      description:
        "After updating the SAML metadata and primary domain name, existing users are redirected back to the login page in a loop. New sessions appear unaffected for roughly fifteen minutes before the same behaviour begins.",
      impact: "Users on the updated domain cannot authenticate and must fall back to password login.",
      reported: new Date(REPORTED_BASE - 25 * 60000).toISOString(),
      activity: baseActivity("PB-1047", "Imani confirmed reproduction on the staging tenant."),
    },
    {
      id: "PB-1046",
      subject: "Invoice PDF shows previous billing address",
      priority: "High",
      status: "Waiting",
      owner: "Theo",
      slaHours: 2.2,
      tags: ["billing", "pdf"],
      customer: customers.wayfarer,
      description:
        "Regenerated invoices for the current billing period render the previous address even though the account settings page displays the new address correctly. The issue persists after clearing the PDF cache.",
      impact: "Customers receive invoices with outdated tax address, delaying accounts-payable processing.",
      reported: new Date(REPORTED_BASE - 55 * 60000).toISOString(),
      activity: baseActivity("PB-1046", "Theo requested a regenerated PDF sample for comparison."),
    },
    {
      id: "PB-1045",
      subject: "Webhook deliveries delayed in ap-southeast",
      priority: "Medium",
      status: "Open",
      owner: "Marta",
      slaHours: 3.8,
      tags: ["webhooks", "region", "ap-southeast-regional-outage-response"],
      customer: customers.horizon,
      description:
        "Webhook delivery latency in the ap-southeast region has climbed above the normal threshold. Retries are succeeding eventually, but customers relying on near-real-time events are seeing downstream automation lag.",
      impact: "Downstream automations trigger late, causing order-fulfilment delays for regional customers.",
      reported: new Date(REPORTED_BASE - 90 * 60000).toISOString(),
      activity: baseActivity("PB-1045", "Marta checked regional delivery dashboard for incident correlation."),
    },
    {
      id: "PB-1044",
      subject: "Viewer role can see disabled export action",
      priority: "Medium",
      status: "Investigating",
      owner: "Imani",
      slaHours: 4.5,
      tags: ["permissions", "ui"],
      customer: customers.stellar,
      description:
        "Users assigned the read-only Viewer role can still open the export action menu in the workspace toolbar. The backend rejects any export request, but the UI should not surface the action at all.",
      impact: "UI exposes a feature that the role cannot use, creating support confusion and a minor trust issue.",
      reported: new Date(REPORTED_BASE - 130 * 60000).toISOString(),
      activity: baseActivity("PB-1044", "Imani captured screenshots from a Viewer test account."),
    },
    {
      id: "PB-1043",
      subject: "CSV import rejects valid UTF-8 headers",
      priority: "Medium",
      status: "Waiting",
      owner: "Unassigned",
      slaHours: 5.1,
      tags: ["import", "csv"],
      customer: customers.boulder,
      description:
        "CSV files exported from common spreadsheet tools are rejected during upload when headers contain characters that encode to multi-byte UTF-8 sequences. ASCII headers import as expected.",
      impact: "International customers cannot import translated column headers without pre-processing.",
      reported: new Date(REPORTED_BASE - 180 * 60000).toISOString(),
      activity: baseActivity("PB-1043", "Sample CSV files with UTF-8 headers attached to ticket."),
    },
    {
      id: "PB-1042",
      subject: "Mobile navigation overlaps help launcher",
      priority: "Low",
      status: "Open",
      owner: "Theo",
      slaHours: 7.0,
      tags: ["mobile", "ui"],
      customer: customers.coastal,
      description:
        "On viewports below 375px the bottom navigation bar partially covers the help launcher button. The chat launcher is still tappable but leaves only a few pixels of hit area.",
      impact: "Users on small devices have difficulty opening the help launcher.",
      reported: new Date(REPORTED_BASE - 250 * 60000).toISOString(),
      activity: baseActivity("PB-1042", "Theo verified the overlap on a physical device."),
    },
    {
      id: "PB-1041",
      subject: "Clarify retention wording in settings",
      priority: "Low",
      status: "Resolved",
      owner: "Marta",
      slaHours: 12.0,
      tags: ["content", "settings"],
      customer: customers.petal,
      description:
        "The data retention settings screen uses wording that several customers interpreted as immediate deletion. Copy was revised and released in the latest patch.",
      impact: "Reduced support questions about data retention timing.",
      reported: new Date(REPORTED_BASE - 400 * 60000).toISOString(),
      activity: baseActivity("PB-1041", "Marta confirmed the updated copy is live on production."),
    },
  ];

  const state = {
    view: "all",
    q: "",
    sort: "sla",
    fixture: "",
    detailId: null,
    successId: null,
    mobileMenuOpen: false,
  };

  let tickets = deepClone(sourceTickets);
  let draft = { owner: "", status: "", note: "" };
  let lastActiveRowId = null;
  let searchDebounceTimer = null;

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return iso;
    }
  }

  function formatDateTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  function firstResponseTarget(hours) {
    const ms = REPORTED_BASE + hours * 3600 * 1000;
    return formatTime(new Date(ms).toISOString());
  }

  function formatSla(hours) {
    if (hours < 1) {
      return `${Math.round(hours * 60)}m`;
    }
    return `${hours.toFixed(1)}h`;
  }

  function isResolved(ticket) {
    return ticket.status === "Resolved";
  }

  function isAtRisk(ticket) {
    return !isResolved(ticket) && ticket.slaHours <= 2.5;
  }

  function isUnassigned(ticket) {
    return !isResolved(ticket) && ticket.owner === "Unassigned";
  }

  function priorityClass(priority) {
    return `badge--${priority.toLowerCase()}`;
  }

  function statusClass(status) {
    return `badge--status-${status.toLowerCase()}`;
  }

  function median(values) {
    if (!values.length) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2) return sorted[mid];
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function computeMetrics(list) {
    const open = list.filter((t) => !isResolved(t)).length;
    const atRisk = list.filter(isAtRisk).length;
    const unassigned = list.filter(isUnassigned).length;
    const slaValues = list
      .filter((t) => !isResolved(t))
      .map((t) => t.slaHours);
    const medianFirst = slaValues.length ? median(slaValues) : 0;
    return {
      open,
      atRisk,
      unassigned,
      medianFirst,
      total: list.length,
    };
  }

  function filterTickets(list, view, q) {
    let result = list;
    if (view === "unassigned") result = result.filter(isUnassigned);
    else if (view === "risk") result = result.filter(isAtRisk);
    else if (view === "waiting") result = result.filter((t) => t.status === "Waiting");

    const term = q.trim().toLowerCase();
    if (term) {
      result = result.filter(
        (t) =>
          t.id.toLowerCase().includes(term) ||
          t.subject.toLowerCase().includes(term) ||
          t.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    }
    return result;
  }

  function sortTickets(list, sortKey) {
    const copy = [...list];
    copy.sort((a, b) => {
      if (sortKey === "sla") return a.slaHours - b.slaHours;
      if (sortKey === "newest") return Number(b.id.replace(/\D/g, "")) - Number(a.id.replace(/\D/g, ""));
      if (sortKey === "priority") {
        const pa = PRIORITY_ORDER[a.priority];
        const pb = PRIORITY_ORDER[b.priority];
        if (pa !== pb) return pa - pb;
        return a.slaHours - b.slaHours;
      }
      return 0;
    });
    return copy;
  }

  /* ===== URL state ===== */
  function readUrlState() {
    const params = new URLSearchParams(window.location.search);
    state.view = VIEWS.some((v) => v.key === params.get("view")) ? params.get("view") : "all";
    state.sort = SORTS.some((s) => s.key === params.get("sort")) ? params.get("sort") : "sla";
    state.q = params.has("q") ? params.get("q") : "";
    state.fixture = ["loading", "empty", "error"].includes(params.get("fixture"))
      ? params.get("fixture")
      : "";
  }

  function writeUrlState() {
    const params = new URLSearchParams();
    if (state.view && state.view !== "all") params.set("view", state.view);
    if (state.q) params.set("q", state.q);
    if (state.sort && state.sort !== "sla") params.set("sort", state.sort);
    if (state.fixture) params.set("fixture", state.fixture);

    const url = params.toString() ? `?${params.toString()}` : window.location.pathname;
    if (window.location.search !== `?${params.toString()}` && !(window.location.href.endsWith("?") && !params.toString())) {
      // avoid pushing duplicate states
      window.history.pushState({}, "", url);
    }
  }

  /* ===== Shell ===== */
  function buildShell() {
    const app = document.getElementById(APP_ID);
    if (!app) return;

    app.innerHTML = `
      <div data-testid="ops-shell" class="ops-shell">
        <header class="ops-header">
          <div class="ops-header__bar">
            <div class="ops-header__brand">
              <span class="ops-header__logo" aria-hidden="true">PB</span>
              <div>
                <h1 class="ops-header__title">Patchbay</h1>
                <span class="ops-header__workspace">Northstar Cloud</span>
              </div>
            </div>
            <nav class="ops-header__nav" aria-label="Main navigation">
              <ul>
                <li><button class="ops-header__nav-button" aria-current="page">Queue</button></li>
                <li><button class="ops-header__nav-button">History</button></li>
                <li><button class="ops-header__nav-button">Settings</button></li>
              </ul>
            </nav>
            <button class="ops-header__menu-button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
            </button>
          </div>
          <div id="mobile-nav" class="ops-header__drawer">
            <nav aria-label="Mobile navigation">
              <ul>
                <li><button class="ops-header__nav-button" aria-current="page">Queue</button></li>
                <li><button class="ops-header__nav-button">History</button></li>
                <li><button class="ops-header__nav-button">Settings</button></li>
              </ul>
            </nav>
          </div>
        </header>

        <main class="ops-main" id="ops-main">
          <header class="ops-page-title">
            <span class="ops-eyebrow">Tuesday · Morning queue</span>
            <h2 class="ops-heading">Support operations</h2>
            <p class="ops-lede">Prioritise customer impact, protect response windows and leave the next shift a legible queue.</p>
          </header>

          <section data-testid="queue-metrics" class="queue-metrics" aria-label="Queue summary metrics"></section>

          <section data-testid="queue-filters" class="queue-filters" aria-label="Queue filters">
            <ul class="queue-tabs" role="tablist" aria-label="Queue view"></ul>
            <div class="queue-search-sort">
              <div class="field">
                <label class="field__label" for="queue-search">Search tickets</label>
                <input id="queue-search" data-testid="queue-search" class="field__input field__input--search" type="search" autocomplete="off" />
              </div>
              <div class="field">
                <label class="field__label" for="queue-sort">Sort queue</label>
                <select id="queue-sort" class="field__select" data-testid="queue-sort"></select>
              </div>
            </div>
          </section>

          <section data-testid="ticket-list" class="ticket-list" id="ticket-list" aria-labelledby="queue-heading">
            <h3 id="queue-heading" class="sr-only">Ticket queue</h3>
            <div class="queue-content" id="queue-content"></div>
          </section>

          <section data-testid="sla-chart" class="sla-chart" aria-labelledby="sla-chart-title">
            <div class="sla-chart__header">
              <h3 id="sla-chart-title" class="sla-chart__title">SLA exposure by hour</h3>
              <p class="sla-chart__description">Tickets whose first-response window expires in each of the next six hours.</p>
            </div>
            <div class="chart-container" id="chart-container"></div>
          </section>
        </main>

        <dialog data-testid="ticket-detail" class="detail-drawer" id="detail-drawer" aria-labelledby="detail-title" aria-modal="true">
          <div class="detail-drawer__content">
            <div class="detail-drawer__header">
              <div class="detail-drawer__title-block">
                <span class="detail-drawer__eyebrow">Ticket detail</span>
                <h2 id="detail-title" class="detail-drawer__title"></h2>
              </div>
              <button class="detail-drawer__close" id="detail-close" aria-label="Close ticket detail">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div class="detail-drawer__body" id="detail-body"></div>
            <div class="detail-drawer__footer" id="detail-footer"></div>
          </div>
        </dialog>
      </div>
    `;

    bindGlobalEvents();
  }

  function buildTabs() {
    const container = document.querySelector(".queue-tabs");
    if (!container || container.children.length) return;
    container.innerHTML = VIEWS.map(
      (v) => `
        <li role="presentation">
          <button
            role="tab"
            class="queue-tab"
            data-action="set-view"
            data-view="${v.key}"
            id="tab-${v.key}"
            aria-selected="false"
            aria-controls="ticket-list"
          >${v.label}</button>
        </li>`
    ).join("");
  }

  function buildSort() {
    const select = document.getElementById("queue-sort");
    if (!select || select.children.length) return;
    select.innerHTML = SORTS.map((s) => `<option value="${s.key}">${s.label}</option>`).join("");
  }

  /* ===== Rendering ===== */
  function renderTabs() {
    const buttons = document.querySelectorAll('[data-action="set-view"]');
    buttons.forEach((btn) => {
      const selected = btn.dataset.view === state.view;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
      btn.setAttribute("tabindex", selected ? "0" : "-1");
    });
  }

  function renderControlsFromState() {
    const search = document.getElementById("queue-search");
    const sort = document.getElementById("queue-sort");
    if (search && document.activeElement !== search) search.value = state.q;
    if (sort) sort.value = state.sort;
    renderTabs();
  }

  function renderMetrics() {
    const container = document.querySelector('[data-testid="queue-metrics"]');
    if (!container) return;

    if (state.fixture === "loading") {
      container.innerHTML = "";
      return;
    }

    let base = tickets;
    if (state.fixture === "empty") base = [];
    const metrics = computeMetrics(base);

    container.innerHTML = `
      <article class="metric">
        <span class="metric__label">Open tickets</span>
        <span class="metric__value">${metrics.open}</span>
      </article>
      <article class="metric">
        <span class="metric__label">At risk</span>
        <span class="metric__value ${metrics.atRisk ? "metric__value--accent" : ""}">${metrics.atRisk}</span>
      </article>
      <article class="metric">
        <span class="metric__label">Unassigned</span>
        <span class="metric__value">${metrics.unassigned}</span>
      </article>
      <article class="metric">
        <span class="metric__label">Median first response</span>
        <span class="metric__value">${metrics.medianFirst ? formatSla(metrics.medianFirst) : "—"}</span>
      </article>
    `;
  }

  function renderList() {
    const content = document.getElementById("queue-content");
    if (!content) return;

    if (state.fixture === "loading") {
      content.innerHTML = `
        <div data-testid="loading-state" class="state-message">
          <div class="loader">
            <div class="spinner" aria-hidden="true"></div>
            <p>Loading the morning queue…</p>
          </div>
        </div>`;
      return;
    }

    if (state.fixture === "error") {
      content.innerHTML = `
        <div data-testid="error-state" class="state-message">
          <h2>The queue could not be prepared.</h2>
          <p>No ticket data was changed. Retry to restore the frozen morning queue.</p>
          <button class="button button--primary" data-action="retry">Retry queue</button>
        </div>`;
      return;
    }

    let shown = filterTickets(tickets, state.view, state.q);

    if (state.fixture === "empty") {
      shown = [];
    }

    if (!shown.length) {
      content.innerHTML = `
        <div data-testid="empty-state" class="state-message">
          <h2>No tickets match this view.</h2>
          <p>Clear one or more filters to return to the morning queue.</p>
          <button class="button button--primary" data-action="clear-filters">Clear filters</button>
        </div>`;
      return;
    }

    const sorted = sortTickets(shown, state.sort);
    const rows = sorted.map((t) => renderTableRow(t)).join("");
    const cards = sorted.map((t) => renderCard(t)).join("");

    content.innerHTML = `
      <table class="ticket-table desktop-only" aria-label="Ticket queue list">
        <caption class="sr-only">Tickets (${shown.length})</caption>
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
          ${rows}
        </tbody>
      </table>
      <ul class="ticket-cards mobile-only" role="list" aria-label="Ticket queue cards">
        ${cards}
      </ul>
    `;
  }

  function renderTableRow(t) {
    const priority = escapeHtml(t.priority);
    const status = escapeHtml(t.status);
    const ownerClass = t.owner === "Unassigned" ? "badge--unassigned" : "";
    const label = `Open ${t.id}: ${t.subject}`;
    return `
      <tr
        class="ticket-table__row"
        role="button"
        tabindex="0"
        aria-label="${escapeHtml(label)}"
        data-ticket-id="${t.id}"
        data-testid="ticket-${t.id}"
      >
        <td class="ticket-table__id">${escapeHtml(t.id)}</td>
        <td class="ticket-table__subject">${escapeHtml(t.subject)}</td>
        <td><span class="badge ${priorityClass(priority)}">${priority}</span></td>
        <td><span class="badge badge--status ${statusClass(status)}">${status}</span></td>
        <td><span class="badge ${ownerClass}">${escapeHtml(t.owner)}</span></td>
        <td><span class="badge badge--low">${escapeHtml(formatSla(t.slaHours))}</span></td>
      </tr>`;
  }

  function renderCard(t) {
    const priority = escapeHtml(t.priority);
    const status = escapeHtml(t.status);
    const ownerClass = t.owner === "Unassigned" ? "badge--unassigned" : "";
    return `
      <li>
        <button
          class="ticket-card"
          data-ticket-id="${t.id}"
          data-testid="ticket-${t.id}"
          aria-label="Open ${escapeHtml(t.id)}: ${escapeHtml(t.subject)}"
        >
          <div class="ticket-card__primary">
            <span class="ticket-card__id">${escapeHtml(t.id)}</span>
            <span class="ticket-card__subject">${escapeHtml(t.subject)}</span>
          </div>
          <div class="ticket-card__meta">
            <div class="ticket-card__metric">
              <span class="ticket-card__metric-label">Priority</span>
              <span class="ticket-card__metric-value"><span class="badge ${priorityClass(priority)}">${priority}</span></span>
            </div>
            <div class="ticket-card__metric">
              <span class="ticket-card__metric-label">Status</span>
              <span class="ticket-card__metric-value"><span class="badge badge--status ${statusClass(status)}">${status}</span></span>
            </div>
            <div class="ticket-card__metric">
              <span class="ticket-card__metric-label">Owner</span>
              <span class="ticket-card__metric-value"><span class="badge ${ownerClass}">${escapeHtml(t.owner)}</span></span>
            </div>
            <div class="ticket-card__metric">
              <span class="ticket-card__metric-label">SLA</span>
              <span class="ticket-card__metric-value"><span class="badge badge--low">${escapeHtml(formatSla(t.slaHours))}</span></span>
            </div>
          </div>
          <div class="ticket-card__tags">${t.tags.map((tag) => `<span class="badge badge--low">${escapeHtml(tag)}</span>`).join("")}</div>
        </button>
      </li>`;
  }

  function renderChart() {
    const container = document.getElementById("chart-container");
    if (!container) return;

    if (state.fixture === "loading") {
      container.innerHTML = "";
      return;
    }

    const max = Math.max(1, ...CHART_DATA);
    const chartHeight = 220;
    const barGap = 12;
    const barWidth = 40;
    const chartWidth = CHART_DATA.length * (barWidth + barGap) + barGap;
    const yAxisWidth = 28;
    const drawWidth = chartWidth + yAxisWidth;
    const scale = (chartHeight - 36) / max;

    const bars = CHART_DATA.map((value, i) => {
      const x = yAxisWidth + barGap / 2 + i * (barWidth + barGap);
      const barHeight = value * scale;
      const y = chartHeight - 28 - barHeight;
      const patternId = `pattern-${i}`;
      return `
        <g>
          <defs>
            <pattern id="${patternId}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--color-accent-subtle)" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-accent)" stroke-width="2" />
            </pattern>
          </defs>
          <rect
            class="chart__bar"
            x="${x}"
            y="${y}"
            width="${barWidth}"
            height="${barHeight}"
            fill="url(#${patternId})"
            role="img"
            aria-label="${value} ticket${value === 1 ? "" : "s"} expiring during hour ${CHART_LABELS[i]}"
          />
          <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-text)">${value}</text>
          <text x="${x + barWidth / 2}" y="${chartHeight - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-text-muted)">${CHART_LABELS[i]}</text>
        </g>
      `;
    }).join("");

    const altText = CHART_LABELS.map((label, i) => `${CHART_DATA[i]} at ${label}`).join("; ");

    container.innerHTML = `
      <svg class="chart__svg" viewBox="0 0 ${drawWidth} ${chartHeight}" role="img" aria-labelledby="sla-chart-title sla-chart-alt">
        <title id="sla-chart-alt">Hour-by-hour SLA exposure: ${altText}.</title>
        <line x1="${yAxisWidth}" y1="${chartHeight - 28}" x2="${drawWidth}" y2="${chartHeight - 28}" stroke="var(--color-border-subtle)" stroke-width="1" />
        ${bars}
      </svg>
    `;
  }

  /* ===== Detail ===== */
  function openDetail(id) {
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) return;

    lastActiveRowId = id;
    state.detailId = id;
    state.successId = null;
    draft = { owner: ticket.owner, status: ticket.status, note: "" };

    const drawer = document.getElementById("detail-drawer");
    const title = document.getElementById("detail-title");
    const body = document.getElementById("detail-body");
    const footer = document.getElementById("detail-footer");

    title.textContent = `${ticket.id}: ${ticket.subject}`;

    const targetTime = firstResponseTarget(ticket.slaHours);
    const customerHtml = renderCustomerMark(ticket.customer);

    body.innerHTML = `
      <section class="detail-section">
        <h4 class="detail-section__title">Description</h4>
        <p class="detail-section__body">${escapeHtml(ticket.description)}</p>
      </section>

      <section class="detail-section">
        <h4 class="detail-section__title">Customer impact</h4>
        <p class="detail-section__body">${escapeHtml(ticket.impact)}</p>
      </section>

      <section class="detail-section">
        <h4 class="detail-section__title">Customer</h4>
        ${customerHtml}
      </section>

      <div class="detail-meta detail-section">
        <div class="detail-meta__item">
          <span class="detail-meta__label">Reported</span>
          <span class="detail-meta__value">${formatDateTime(ticket.reported)}</span>
        </div>
        <div class="detail-meta__item">
          <span class="detail-meta__label">First-response target</span>
          <span class="detail-meta__value">${targetTime}</span>
        </div>
        <div class="detail-meta__item">
          <span class="detail-meta__label">Owner</span>
          <span class="detail-meta__value">${escapeHtml(ticket.owner)}</span>
        </div>
        <div class="detail-meta__item">
          <span class="detail-meta__label">Status</span>
          <span class="detail-meta__value"><span class="badge badge--status ${statusClass(ticket.status)}">${escapeHtml(ticket.status)}</span></span>
        </div>
      </div>

      <section class="detail-section">
        <h4 class="detail-section__title">Tags</h4>
        <div class="detail-tags">
          ${ticket.tags.map((tag) => `<span class="badge badge--low">${escapeHtml(tag)}</span>`).join("")}
        </div>
      </section>

      <section class="detail-section">
        <h4 class="detail-section__title">Activity</h4>
        <ul class="activity-list" id="detail-activity">
          ${renderActivity(ticket.activity)}
        </ul>
      </section>
    `;

    const successBanner =
      state.successId === ticket.id
        ? `<div data-testid="ticket-update-success" class="ticket-update-success" role="status">Ticket updated. The queue and activity record now reflect this local benchmark change.</div>`
        : "";

    footer.innerHTML = `
      ${successBanner}
      <form data-testid="ticket-update-form" class="ticket-update-form" id="ticket-update-form">
        <div class="form-row">
          <div class="field">
            <label class="field__label" for="detail-owner">Owner</label>
            <select id="detail-owner" class="field__select" name="owner">
              ${OWNERS.map((o) => `<option value="${o}" ${o === draft.owner ? "selected" : ""}>${o}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="detail-status">Status</label>
            <select id="detail-status" class="field__select" name="status">
              ${STATUSES.map((s) => `<option value="${s}" ${s === draft.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field" id="note-field">
          <label class="field__label" for="detail-note">Handoff note</label>
          <textarea id="detail-note" class="field__textarea" name="note" rows="3" placeholder="Add a handoff note of at least 10 characters…">${escapeHtml(draft.note)}</textarea>
          <span id="note-error" class="error-message" aria-live="polite"></span>
        </div>
        <button class="button button--primary" type="submit">Create internal note</button>
      </form>
    `;

    bindDetailEvents();

    if (!drawer.open) {
      drawer.showModal();
    }

    const closeBtn = document.getElementById("detail-close");
    if (closeBtn) closeBtn.focus();
  }

  function renderCustomerMark(customer) {
    return `
      <div class="customer-mark">
        <img
          class="customer-mark__logo"
          src="${escapeHtml(customer.logo)}"
          alt=""
          onerror="this.style.display='none'; this.parentElement.querySelector('.customer-mark__fallback').style.display='grid';"
        />
        <span class="customer-mark__fallback customer-mark__monogram" style="display:none" aria-hidden="true">${escapeHtml(customer.monogram)}</span>
        <span>${escapeHtml(customer.name)}</span>
      </div>`;
  }

  function renderActivity(entries) {
    if (!entries.length) return `<li class="activity-list__item"><span class="activity-list__text">No activity recorded.</span></li>`;
    return entries
      .map((entry) => {
        const iso = typeof entry.timestamp === "number" ? new Date(entry.timestamp).toISOString() : entry.timestamp;
        const time = formatDateTime(iso);
        return `
          <li class="activity-list__item">
            <span class="activity-list__marker" aria-hidden="true"></span>
            <div>
              <span class="activity-list__time">${escapeHtml(time)}</span>
              <p class="activity-list__text">${escapeHtml(entry.text)}</p>
            </div>
          </li>`;
      })
      .join("");
  }

  function closeDetail() {
    const drawer = document.getElementById("detail-drawer");
    if (!drawer) return;

    draft = { owner: "", status: "", note: "" };
    state.detailId = null;

    if (drawer.open) {
      drawer.close();
    }

    if (lastActiveRowId) {
      const row = document.querySelector(`[data-ticket-id="${lastActiveRowId}"]`);
      if (row) row.focus();
    }
  }

  function saveDetail() {
    const ticket = tickets.find((t) => t.id === state.detailId);
    if (!ticket) return;

    const note = draft.note.trim();
    const errors = [];

    if (note.length < 10) {
      errors.push({ field: "note", message: "Handoff note must be at least 10 characters long." });
    }

    const noteField = document.getElementById("note-field");
    const noteError = document.getElementById("note-error");
    const noteInput = document.getElementById("detail-note");

    if (errors.length) {
      noteField?.classList.add("field--error");
      if (noteError) noteError.textContent = errors[0].message;
      if (noteInput) {
        noteInput.setAttribute("aria-invalid", "true");
        noteInput.setAttribute("aria-describedby", "note-error");
      }
      return;
    }

    noteField?.classList.remove("field--error");
    if (noteError) noteError.textContent = "";
    if (noteInput) {
      noteInput.setAttribute("aria-invalid", "false");
      noteInput.removeAttribute("aria-describedby");
    }

    const ownerChanged = ticket.owner !== draft.owner;
    const statusChanged = ticket.status !== draft.status;

    if (ownerChanged) ticket.owner = draft.owner;
    if (statusChanged) ticket.status = draft.status;

    const changes = [];
    if (ownerChanged) changes.push(`owner updated to ${draft.owner}`);
    if (statusChanged) changes.push(`status updated to ${draft.status}`);
    if (!changes.length) changes.push("internal note added");

    const now = new Date();
    ticket.activity.unshift({
      timestamp: now.toISOString(),
      text: `Ticket ${changes.join(", ")}. Note: "${note}"`,
    });

    state.successId = ticket.id;
    draft.note = "";

    renderMetrics();
    renderList();
    openDetail(ticket.id);
  }

  /* ===== Events ===== */
  function bindGlobalEvents() {
    const menuButton = document.querySelector(".ops-header__menu-button");
    const mobileNav = document.getElementById("mobile-nav");
    menuButton?.addEventListener("click", () => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      mobileNav?.classList.toggle("is-open", state.mobileMenuOpen);
      menuButton.setAttribute("aria-expanded", String(state.mobileMenuOpen));
      menuButton.setAttribute("aria-label", state.mobileMenuOpen ? "Close menu" : "Open menu");
    });

    const drawer = document.getElementById("detail-drawer");
    const closeBtn = document.getElementById("detail-close");
    closeBtn?.addEventListener("click", closeDetail);
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer) closeDetail();
    });
    drawer?.addEventListener("close", () => {
      state.detailId = null;
      draft = { owner: "", status: "", note: "" };
      if (lastActiveRowId) {
        const row = document.querySelector(`[data-ticket-id="${lastActiveRowId}"]`);
        if (row) row.focus();
      }
    });

    document.addEventListener("click", (e) => {
      const tab = e.target.closest('[data-action="set-view"]');
      if (tab) {
        e.preventDefault();
        state.view = tab.dataset.view;
        writeUrlState();
        renderControlsFromState();
        renderMetrics();
        renderList();
        return;
      }

      const row = e.target.closest('[data-ticket-id].ticket-table__row, [data-ticket-id].ticket-card');
      if (row && !state.fixture) {
        openDetail(row.dataset.ticketId);
        return;
      }

      const clearBtn = e.target.closest('[data-action="clear-filters"]');
      if (clearBtn) {
        state.view = "all";
        state.q = "";
        state.fixture = "";
        writeUrlState();
        renderControlsFromState();
        renderMetrics();
        renderList();
        return;
      }

      const retryBtn = e.target.closest('[data-action="retry"]');
      if (retryBtn) {
        state.fixture = "";
        writeUrlState();
        renderControlsFromState();
        renderMetrics();
        renderList();
        renderChart();
        return;
      }
    });

    document.addEventListener("keydown", (e) => {
      const row = e.target.closest('[data-ticket-id].ticket-table__row');
      if (row && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openDetail(row.dataset.ticketId);
      }
    });

    const sortSelect = document.getElementById("queue-sort");
    sortSelect?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      writeUrlState();
      renderList();
    });

    const searchInput = document.getElementById("queue-search");
    searchInput?.addEventListener("input", (e) => {
      state.q = e.target.value;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        writeUrlState();
        renderMetrics();
        renderList();
      }, 300);
    });

    searchInput?.addEventListener("search", () => {
      state.q = searchInput.value;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      writeUrlState();
      renderMetrics();
      renderList();
    });

    window.addEventListener("popstate", () => {
      readUrlState();
      renderControlsFromState();
      renderMetrics();
      renderList();
      renderChart();
      if (state.detailId) openDetail(state.detailId);
      else closeDetail();
    });
  }

  function bindDetailEvents() {
    const form = document.getElementById("ticket-update-form");
    const ownerSelect = document.getElementById("detail-owner");
    const statusSelect = document.getElementById("detail-status");
    const noteInput = document.getElementById("detail-note");

    ownerSelect?.addEventListener("change", (e) => {
      draft.owner = e.target.value;
    });

    statusSelect?.addEventListener("change", (e) => {
      draft.status = e.target.value;
    });

    noteInput?.addEventListener("input", (e) => {
      draft.note = e.target.value;
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      saveDetail();
    });
  }

  /* ===== Boot ===== */
  function init() {
    readUrlState();
    buildShell();
    buildTabs();
    buildSort();
    renderControlsFromState();
    renderMetrics();
    renderList();
    renderChart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
