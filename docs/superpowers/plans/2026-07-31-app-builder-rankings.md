# App-Builder Rankings Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a standalone, leaderboard-style page at `/app-builder-rankings/` ranking 13 AI app-builder platforms using Reviewer 1's frozen scoring workbook.

**Architecture:** Static HTML + CSS + vanilla JS, matching this repo's existing no-framework convention (same pattern as `site/r1/dashboard.js`). A canonical `data/results.json` is the single source of truth; a Node validation script (no dependencies, same style as `scripts/check-results-standard.mjs`) checks its integrity before it's trusted. `leaderboard.js` fetches that JSON, derives display order client-side, and renders one expandable row per platform.

**Tech Stack:** Plain HTML/CSS/JS, Node.js (for the validation script only, run via `node`, no npm packages).

## Global Constraints

- No framework, no build step, no new dependencies — matches this repo's existing static-site convention.
- Data source is Reviewer 1's workbook only. Reviewer 2's data is not used and is not referenced anywhere in the output.
- Palette: dark charcoal/grey background, off-white text, lime-green accent — no other colors (no red/gold/silver), per the design spec.
- Page contains only a title and the unified leaderboard list — no hero stats, no methodology section, no detailed table, no footer.
- Not wired into the SiteOS Round 0/1 nav.
- See design spec: `docs/superpowers/specs/2026-07-31-app-builder-rankings-design.md`.

---

### Task 1: Canonical dataset + validation script

**Files:**
- Create: `scripts/check-app-builder-rankings.mjs`
- Create: `site/app-builder-rankings/data/results.json`

**Interfaces:**
- Produces: `site/app-builder-rankings/data/results.json` with shape `{ "platforms": [ {name, publishedUrl, accessStatus, scores, rawScore, gates, qualified, rank, strongestEvidence, mainLimitation}, ... ] }` (13 entries). `scores` is `null` when `accessStatus` is `"Unreviewable"`, otherwise an object with keys `functional, requirements, dataState, ux, visual, responsive, accessibility, robustness`. `gates` has keys `appLoads, primaryWorkflow, dataPersists, criticalControls`, each `"Yes" | "No" | "Not Tested"`. This exact shape is what `leaderboard.js` in Task 2 consumes.

- [ ] **Step 1: Write the validation script**

Create `scripts/check-app-builder-rankings.mjs`:

```js
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const errors = []

const dataText = await readFile(path.join(root, 'site/app-builder-rankings/data/results.json'), 'utf8').catch(() => null)
if (dataText === null) {
  console.log(JSON.stringify({ passed: false, errors: ['results.json not found'] }, null, 2))
  process.exitCode = 1
} else {
  const data = JSON.parse(dataText)
  const platforms = data.platforms
  const CATEGORY_KEYS = ['functional', 'requirements', 'dataState', 'ux', 'visual', 'responsive', 'accessibility', 'robustness']
  const GATE_KEYS = ['appLoads', 'primaryWorkflow', 'dataPersists', 'criticalControls']

  if (!Array.isArray(platforms) || platforms.length !== 13) errors.push(`Expected 13 platforms, found ${Array.isArray(platforms) ? platforms.length : 'not an array'}`)

  for (const p of platforms ?? []) {
    const label = p.name ?? '(unnamed)'
    for (const key of ['name', 'publishedUrl', 'accessStatus', 'gates', 'qualified', 'strongestEvidence', 'mainLimitation']) {
      if (!(key in p)) errors.push(`${label}: missing field ${key}`)
    }
    if (!['Reviewed', 'Unreviewable'].includes(p.accessStatus)) errors.push(`${label}: invalid accessStatus ${p.accessStatus}`)

    if (p.accessStatus === 'Unreviewable') {
      if (p.scores !== null) errors.push(`${label}: Unreviewable platform must have scores: null`)
      if (p.rawScore !== null) errors.push(`${label}: Unreviewable platform must have rawScore: null`)
    } else {
      for (const key of CATEGORY_KEYS) {
        if (typeof p.scores?.[key] !== 'number') errors.push(`${label}: scores.${key} must be a number`)
      }
      const sum = CATEGORY_KEYS.reduce((total, key) => total + (p.scores?.[key] ?? 0), 0)
      if (Math.abs(sum - p.rawScore) > 0.001) errors.push(`${label}: rawScore ${p.rawScore} does not match category sum ${sum}`)
    }

    for (const key of GATE_KEYS) {
      if (!['Yes', 'No', 'Not Tested'].includes(p.gates?.[key])) errors.push(`${label}: gates.${key} invalid value ${p.gates?.[key]}`)
    }

    const allGatesYes = GATE_KEYS.every(key => p.gates?.[key] === 'Yes')
    if (p.qualified !== allGatesYes) errors.push(`${label}: qualified (${p.qualified}) does not match all-gates-Yes (${allGatesYes})`)
    if (p.qualified && !(Number.isInteger(p.rank) && p.rank > 0)) errors.push(`${label}: qualified platform must have a positive integer rank`)
    if (!p.qualified && p.rank !== null) errors.push(`${label}: not-qualified platform must have rank: null`)
  }

  const qualifiedCount = (platforms ?? []).filter(p => p.qualified).length
  if (qualifiedCount !== 7) errors.push(`Expected 7 qualified platforms, found ${qualifiedCount}`)

  const unreviewableCount = (platforms ?? []).filter(p => p.accessStatus === 'Unreviewable').length
  if (unreviewableCount !== 1) errors.push(`Expected 1 Unreviewable platform, found ${unreviewableCount}`)

  const bySore = [...(platforms ?? [])].filter(p => p.qualified).sort((a, b) => b.rawScore - a.rawScore)
  let expectedRank = 1
  bySore.forEach((p, index) => {
    if (index > 0 && p.rawScore !== bySore[index - 1].rawScore) expectedRank = index + 1
    if (p.rank !== expectedRank) errors.push(`${p.name}: expected rank ${expectedRank} for rawScore ${p.rawScore}, found ${p.rank}`)
  })

  console.log(JSON.stringify({ passed: errors.length === 0, platformCount: platforms?.length, qualifiedCount, errors }, null, 2))
  if (errors.length) process.exitCode = 1
}
```

- [ ] **Step 2: Run the script to verify it fails**

Run: `node scripts/check-app-builder-rankings.mjs`
Expected: `passed: false`, error `"results.json not found"` (file doesn't exist yet).

- [ ] **Step 3: Write the canonical dataset**

Create `site/app-builder-rankings/data/results.json`:

```json
{
  "platforms": [
    {
      "name": "Base44",
      "publishedUrl": "https://culture-check-core.base44.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 19, "requirements": 15, "dataState": 14, "ux": 14, "visual": 14, "responsive": 8, "accessibility": 3.5, "robustness": 4},
      "rawScore": 91.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 2,
      "strongestEvidence": "Created, edited and reloaded a Test Run, added a Pass Test Check, searched and filtered it, and completed the Tester-to-Reviewer workflow.",
      "mainLimitation": "The 390px dashboard had 20px of horizontal overflow."
    },
    {
      "name": "Figma Make",
      "publishedUrl": "https://stomp-slash-06889618.figma.site/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 18.5, "requirements": 14.5, "dataState": 13.5, "ux": 13.5, "visual": 14.5, "responsive": 8, "accessibility": 3, "robustness": 3.5},
      "rawScore": 89,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 5,
      "strongestEvidence": "Created a run, submitted it, switched to Reviewer, marked it Complete, and confirmed the record and recalculated dashboard totals after refresh.",
      "mainLimitation": "The mobile view had horizontal overflow and related-check creation was not exercised."
    },
    {
      "name": "Flatlogic",
      "publishedUrl": "https://starter-culture-flatlogic-com-test-app-3240.dev.flatlogic.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 18.5, "requirements": 14.5, "dataState": 13.5, "ux": 13, "visual": 13.5, "responsive": 9.5, "accessibility": 3.5, "robustness": 4},
      "rawScore": 90,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 4,
      "strongestEvidence": "Completed a newly created run through Draft, In Review and Complete; the refreshed dashboard showed 9 total, 5 completed, average 68 and pass rate 80%.",
      "mainLimitation": "The large small-chart panel leaves substantial unused space."
    },
    {
      "name": "Floot",
      "publishedUrl": "https://sc-test.floot.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 9, "requirements": 12, "dataState": 3, "ux": 9.5, "visual": 11, "responsive": 9, "accessibility": 3, "robustness": 3},
      "rawScore": 59.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "No", "dataPersists": "No", "criticalControls": "No"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "The dashboard and seeded list loaded, and the date picker and keyboard-operable quality-score slider accepted input.",
      "mainLimitation": "Saving a valid temporary run showed only a success toast and blank detail/list output; the record was absent after refresh."
    },
    {
      "name": "Google AI Studio",
      "publishedUrl": "https://starterculture.ai.studio/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 18.5, "requirements": 15, "dataState": 14, "ux": 14, "visual": 14, "responsive": 9.5, "accessibility": 3.5, "robustness": 4},
      "rawScore": 92.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 1,
      "strongestEvidence": "Created a run with two related checks, completed the Tester-to-Reviewer workflow, and verified the Completed record and updated totals after refresh.",
      "mainLimitation": "Negative-duration and duplicate-submission handling were not exercised."
    },
    {
      "name": "Leap.new",
      "publishedUrl": "https://staging-leap-new-test-dashboard-tww2.frontend.encr.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 17.5, "requirements": 14, "dataState": 13, "ux": 13, "visual": 13.5, "responsive": 7, "accessibility": 3, "robustness": 4},
      "rawScore": 85,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 7,
      "strongestEvidence": "Created a run, submitted it, completed it as Reviewer, refreshed it successfully, then demonstrated the Draft deletion confirmation on separate temporary records.",
      "mainLimitation": "Tablet and mobile layouts had horizontal overflow; the status filter menu opened but its option application was not confirmed."
    },
    {
      "name": "Lovable",
      "publishedUrl": "https://test-run-tracker.lovable.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 18, "requirements": 14.5, "dataState": 13.5, "ux": 14, "visual": 13.5, "responsive": 10, "accessibility": 4, "robustness": 4},
      "rawScore": 91.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 2,
      "strongestEvidence": "Saved a Draft, refreshed it, submitted it, switched roles through the select control, and marked it Complete.",
      "mainLimitation": "Persistence is explicitly browser-local, and related-check creation was not exercised."
    },
    {
      "name": "Macaly",
      "publishedUrl": "https://fa4awxvphjywo76f9bneqkd7.macaly.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 12, "requirements": 14, "dataState": 5, "ux": 12.5, "visual": 12.5, "responsive": 9, "accessibility": 3, "robustness": 3.5},
      "rawScore": 71.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "No", "dataPersists": "No", "criticalControls": "No"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "The seeded dashboard, detailed list, Draft form, role controls and status/check UI all loaded with realistic sample data.",
      "mainLimitation": "A newly saved Draft was no longer present after refresh, so data persistence failed."
    },
    {
      "name": "monday Vibe",
      "publishedUrl": "https://hitrbizs-team.monday.com/vibe/app/10050026",
      "accessStatus": "Unreviewable",
      "scores": null,
      "rawScore": null,
      "gates": {"appLoads": "No", "primaryWorkflow": "Not Tested", "dataPersists": "Not Tested", "criticalControls": "Not Tested"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "No published app capability could be assessed.",
      "mainLimitation": "The supplied URL redirected to the monday.com email/password login screen."
    },
    {
      "name": "Replit Agent",
      "publishedUrl": "https://attached-assets--panagiotisv1.replit.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 11.5, "requirements": 12, "dataState": 10, "ux": 10.5, "visual": 11.5, "responsive": 9, "accessibility": 3, "robustness": 4},
      "rawScore": 71.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "No", "dataPersists": "Yes", "criticalControls": "No"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "Created and refreshed a Draft successfully, then submitted it to In Review with success feedback.",
      "mainLimitation": "Only the Tester role was available, so no Reviewer completion journey could be performed."
    },
    {
      "name": "Rocket.new",
      "publishedUrl": "https://starterculture-ukgju90.public.builtwithrocket.new/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 12.5, "requirements": 13.5, "dataState": 10, "ux": 11, "visual": 12.5, "responsive": 9, "accessibility": 3, "robustness": 4},
      "rawScore": 75.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "No", "dataPersists": "Yes", "criticalControls": "No"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "Created and refreshed a Draft, then submitted it to In Review with the saved detail retained.",
      "mainLimitation": "After switching to Reviewer, the In Review detail retained Tester read-only messaging and exposed no completion action."
    },
    {
      "name": "v0",
      "publishedUrl": "https://nova-psi-lac.vercel.app/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 18, "requirements": 14.5, "dataState": 13.5, "ux": 13.5, "visual": 13.5, "responsive": 7, "accessibility": 3.5, "robustness": 4},
      "rawScore": 87.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes"},
      "qualified": true,
      "rank": 6,
      "strongestEvidence": "Created, refreshed, submitted and completed a run through the Tester and Reviewer roles; the resulting Complete record remained after refresh.",
      "mainLimitation": "Tablet and mobile views had horizontal overflow."
    },
    {
      "name": "Zite",
      "publishedUrl": "https://n1v7uns7kq.zite.so/",
      "accessStatus": "Reviewed",
      "scores": {"functional": 14, "requirements": 13.5, "dataState": 10.5, "ux": 12.5, "visual": 12.5, "responsive": 8.5, "accessibility": 3, "robustness": 4},
      "rawScore": 78.5,
      "gates": {"appLoads": "Yes", "primaryWorkflow": "Not Tested", "dataPersists": "Yes", "criticalControls": "Not Tested"},
      "qualified": false,
      "rank": null,
      "strongestEvidence": "Created a valid Draft and confirmed its full detail record, including values and check area, after refresh.",
      "mainLimitation": "The status workflow and filter/sort actions were not completed during the live test."
    }
  ]
}
```

- [ ] **Step 4: Run the script to verify it passes**

Run: `node scripts/check-app-builder-rankings.mjs`
Expected: `"passed": true`, `"platformCount": 13`, `"qualifiedCount": 7`, `"errors": []`.

- [ ] **Step 5: Commit**

```bash
git add scripts/check-app-builder-rankings.mjs site/app-builder-rankings/data/results.json
git commit -m "Add app-builder rankings dataset and validation script"
```

---

### Task 2: Page shell, styling, and rendering script

**Files:**
- Create: `site/app-builder-rankings/index.html`
- Create: `site/app-builder-rankings/styles.css`
- Create: `site/app-builder-rankings/leaderboard.js`

**Interfaces:**
- Consumes: `site/app-builder-rankings/data/results.json` from Task 1 (the `{name, publishedUrl, accessStatus, scores, rawScore, gates, qualified, rank, strongestEvidence, mainLimitation}` shape).
- Produces: a rendered `#leaderboard` ordered list in the DOM, built by `leaderboard.js`'s `load()`/`render()`/`orderPlatforms()`/`rowHtml()` functions.

- [ ] **Step 1: Write the page shell**

Create `site/app-builder-rankings/index.html`:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="Independent rankings of 13 AI app-builder platforms against a fixed 100-point rubric.">
  <title>Starter Culture App-Builder Rankings</title>
  <link rel="stylesheet" href="./styles.css">
  <script src="./leaderboard.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#leaderboard">Skip to leaderboard</a>
  <h1 class="page-title">Starter Culture App-Builder Rankings</h1>
  <div id="load-error" class="load-error" role="alert" hidden></div>
  <ol id="leaderboard" class="leaderboard" aria-label="App-builder platform rankings"></ol>
</body>
</html>
```

- [ ] **Step 2: Write the stylesheet**

Create `site/app-builder-rankings/styles.css`:

```css
:root {
  --bg: #1b1d1e;
  --surface: #242627;
  --surface-muted: #1f2120;
  --text: #f4f2ec;
  --text-muted: #9a9d9b;
  --lime: #c8ff4d;
  --lime-dim: rgba(200, 255, 77, 0.18);
  --border: #343736;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  padding: 2.5rem 1.25rem 4rem;
}

.skip-link {
  position: absolute;
  left: -999px;
}
.skip-link:focus {
  left: 1rem;
  top: 1rem;
  background: var(--lime);
  color: #1b1d1e;
  padding: 0.5rem 1rem;
  z-index: 10;
}

.page-title {
  max-width: 640px;
  margin: 0 auto 2rem;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  text-align: center;
}

.load-error {
  max-width: 640px;
  margin: 0 auto 1rem;
  padding: 0.75rem 1rem;
  background: var(--surface-muted);
  border-left: 3px solid var(--lime);
  border-radius: 0.25rem;
}

.leaderboard {
  list-style: none;
  margin: 0 auto;
  padding: 0;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.row {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  overflow: hidden;
}

.row.not-qualified {
  background: var(--surface-muted);
  opacity: 0.75;
}

.row-summary {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  text-align: left;
}

.rank-badge {
  flex: 0 0 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  border: 2px solid var(--lime);
  color: var(--lime);
}
.rank-badge.rank-1 { background: var(--lime); color: #1b1d1e; }
.rank-badge.rank-2 { background: var(--lime-dim); }
.rank-badge.rank-3 { background: var(--lime-dim); }
.rank-badge.rank-none { border-color: var(--text-muted); color: var(--text-muted); }

.platform-name {
  flex: 1 1 auto;
  font-weight: 600;
}

.status-tag {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 0.15rem 0.6rem;
}

.raw-score {
  flex: 0 0 auto;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  color: var(--lime);
}
.not-qualified .raw-score { color: var(--text-muted); }

.row-detail {
  padding: 0 1rem 1rem;
  border-top: 1px solid var(--border);
}

.reason {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin: 0.75rem 0 0;
}

.categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.4rem 1rem;
  margin: 0.75rem 0;
}
.category-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-muted);
}
.category-row span:last-child { color: var(--text); }

.evidence {
  font-size: 0.9rem;
  margin: 0.5rem 0;
}

.live-link {
  display: inline-block;
  margin-top: 0.5rem;
  color: var(--lime);
  text-decoration: none;
  border-bottom: 1px solid var(--lime);
}
.live-link:hover { opacity: 0.8; }
```

- [ ] **Step 3: Write the rendering script**

Create `site/app-builder-rankings/leaderboard.js`:

```js
const CATEGORY_LABELS = [
  ['functional', 'Functional /20'],
  ['requirements', 'Requirements /15'],
  ['dataState', 'Data & state /15'],
  ['ux', 'UX /15'],
  ['visual', 'Visual /15'],
  ['responsive', 'Responsive /10'],
  ['accessibility', 'Accessibility /5'],
  ['robustness', 'Robustness /5']
];

const GATE_LABELS = [
  ['appLoads', 'App loads'],
  ['primaryWorkflow', 'Primary workflow'],
  ['dataPersists', 'Data persists'],
  ['criticalControls', 'Critical controls']
];

function reasonFor(platform) {
  if (platform.accessStatus === 'Unreviewable') return 'Unreviewable — published URL required a login and no app content was reachable.';
  const failed = GATE_LABELS.filter(([key]) => platform.gates[key] !== 'Yes').map(([, label]) => label);
  return `Failed: ${failed.join(', ')}.`;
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
  const badgeClass = `rank-badge ${platform.qualified ? `rank-${Math.min(platform.rank, 3)}` : 'rank-none'}`;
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
      </button>
      <div class="row-detail" hidden>
        ${reason}
        <div class="categories">${categories}</div>
        <p class="evidence"><strong>Strongest evidence:</strong> ${platform.strongestEvidence}</p>
        <p class="evidence"><strong>Main limitation:</strong> ${platform.mainLimitation}</p>
        <a class="live-link" href="${platform.publishedUrl}" target="_blank" rel="noopener">View published app</a>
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
  if (!Array.isArray(data.platforms) || data.platforms.length !== 13) throw new Error('App-builder rankings data failed its integrity check.');
  render(data.platforms);
}

load().catch(error => {
  const box = document.querySelector('#load-error');
  box.hidden = false;
  box.textContent = `App-builder rankings could not be loaded: ${error.message}`;
});
```

- [ ] **Step 4: Verify in browser**

There's no dev server in this repo, so serve the folder locally for this check only (nothing added to the repo itself):

Run: `npx --yes serve site/app-builder-rankings`

Then open `http://localhost:3000` and confirm:
- Row order is: Google AI Studio (#1), Base44 (#2), Lovable (#2), Flatlogic (#4), Figma Make (#5), v0 (#6), Leap.new (#7), then Zite, Rocket.new, Macaly, Replit Agent, Floot, monday Vibe (all "Not qualified", greyed out, no rank number).
- Rank #1's badge is filled lime-green; #2 and #3 have a dimmer lime fill; the rest are outlined.
- Clicking a row expands it to show the 8 category scores, strongest evidence, main limitation, and a working link to the published app; clicking again collapses it.
- No console errors (check via the Browser tool's console).

Stop the server with Ctrl+C when done.

- [ ] **Step 5: Commit**

```bash
git add site/app-builder-rankings/index.html site/app-builder-rankings/styles.css site/app-builder-rankings/leaderboard.js
git commit -m "Add app-builder rankings page shell, styling and rendering script"
```

---

### Task 3: Netlify headers

**Files:**
- Modify: `netlify.toml`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by other tasks — this only adds response headers for the new path.

- [ ] **Step 1: Add a headers block for the new path**

In `netlify.toml`, after the existing `[[headers]]` block `for = "/r1/*"`, add:

```toml
[[headers]]
  for = "/app-builder-rankings/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Cache-Control = "public, max-age=300"
```

- [ ] **Step 2: Verify the diff is scoped correctly**

Run: `git diff netlify.toml`
Expected: only the new `[[headers]]` block is added; the existing `[build]`, `/r0/*` and `/r1/*` blocks are unchanged.

- [ ] **Step 3: Commit**

```bash
git add netlify.toml
git commit -m "Add Netlify headers for the app-builder rankings page"
```
