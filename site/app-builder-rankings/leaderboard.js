const CATEGORY_LABELS = [
  ['functional', 'Functional correctness /20'],
  ['requirements', 'Requirement completion /15'],
  ['dataState', 'Data and state integrity /15'],
  ['ux', 'UX and interaction quality /15'],
  ['visual', 'Visual design quality /15'],
  ['responsive', 'Responsive quality /10'],
  ['accessibility', 'Accessibility /5'],
  ['robustness', 'Robustness and performance /5']
];

const GATE_LABELS = [
  ['appLoads', 'App loads'],
  ['primaryWorkflow', 'Primary workflow'],
  ['dataPersists', 'Data persists'],
  ['criticalControls', 'Critical controls']
];

function reasonFor(platform) {
  if (platform.accessStatus === 'Unreviewable') return `Unreviewable — ${platform.mainLimitation}`;
  const failed = GATE_LABELS.filter(([key]) => platform.gates[key] === 'No').map(([, label]) => label);
  const untested = GATE_LABELS.filter(([key]) => platform.gates[key] === 'Not Tested').map(([, label]) => label);
  return [
    failed.length ? `Failed: ${failed.join(', ')}.` : '',
    untested.length ? `Not tested: ${untested.join(', ')}.` : ''
  ].filter(Boolean).join(' ');
}

function orderPlatforms(platforms) {
  const qualified = [...platforms].filter(p => p.qualified).sort((a, b) => a.rank - b.rank);
  const notQualified = [...platforms].filter(p => !p.qualified).sort((a, b) => {
    if (a.rawScore === null && b.rawScore === null) return 0;
    if (a.rawScore === null) return 1;
    if (b.rawScore === null) return -1;
    return b.rawScore - a.rawScore;
  });
  return [...qualified, ...notQualified];
}

function fmtScore(value) {
  return value === null ? '—' : Number(value).toFixed(1).replace(/\.0$/, '');
}

function rowHtml(platform) {
  const badgeClass = `rank-badge ${platform.qualified && platform.rank <= 3 ? `rank-${platform.rank}` : platform.qualified ? '' : 'rank-none'}`.trim();
  const badgeContent = platform.qualified ? `#${platform.rank}` : '—';
  const statusTag = platform.qualified ? '' : '<span class="status-tag">Not qualified</span>';
  const categories = CATEGORY_LABELS.map(([key, label]) => {
    const value = platform.scores ? platform.scores[key] : null;
    return `<div class="category-row"><span>${label}</span><span>${fmtScore(value)}</span></div>`;
  }).join('');
  const reason = platform.qualified ? '' : `<p class="reason">${reasonFor(platform)}</p>`;
  return `
    <li class="row ${platform.qualified ? 'qualified' : 'not-qualified'}">
      <button type="button" class="row-summary" aria-expanded="false">
        <span class="${badgeClass}">${badgeContent}</span>
        <span class="platform-name">${platform.name}</span>
        ${statusTag}
        <span class="raw-score">${fmtScore(platform.rawScore)}</span>
        <span class="caret" aria-hidden="true">›</span>
      </button>
      <div class="row-detail" hidden>
        ${reason}
        <div class="categories">${categories}</div>
        <p class="evidence"><strong>Strongest evidence:</strong> ${platform.strongestEvidence}</p>
        <p class="evidence"><strong>Main limitation:</strong> ${platform.mainLimitation}</p>
        <a class="live-link" href="${platform.publishedUrl}" target="_blank" rel="noopener noreferrer">View published app</a>
      </div>
    </li>`;
}

function render(platforms) {
  const ordered = orderPlatforms(platforms);
  const list = document.querySelector('#leaderboard');
  list.innerHTML = ordered.map(rowHtml).join('');
  list.addEventListener('click', event => {
    const button = event.target.closest('.row-summary');
    if (!button) return;
    const row = button.closest('.row');
    const detail = row.querySelector('.row-detail');
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    detail.hidden = expanded;
  });
}

async function load() {
  const response = await fetch('./data/results.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Result data returned ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.platforms) || data.platforms.length === 0) throw new Error('App-builder rankings data failed its integrity check.');
  render(data.platforms);
}

load().catch(error => {
  const box = document.querySelector('#load-error');
  box.hidden = false;
  box.textContent = `App-builder rankings could not be loaded: ${error.message}`;
});
