# App-Builder Rankings Page — Design

## Purpose

A standalone page that presents an independent review's rankings of 13 AI app-builder platforms (Base44, Figma Make, Flatlogic, Floot, Google AI Studio, Leap.new, Lovable, Macaly, monday Vibe, Replit Agent, Rocket.new, v0, Zite). Each platform was given the same brief — build a "Starter Culture Test App" (a Test Run / Test Check tracker with Tester/Reviewer roles) — and its published output was scored against a frozen 100-point rubric (8 categories) plus 4 pass/fail qualification gates.

Source data: `app_builder_review_workbook.xlsx` and `REVIEW_AGENT_PROMPT.md`, currently at `Desktop/APP-BUILDER REVIEWS/app builder reviewer 1/`. A second independent reviewer's workbook exists but is **out of scope for this page** — only Reviewer 1's results are used, and the page does not reference a second review anywhere.

## Placement

New standalone folder in this repo: `site/app-builder-rankings/`. Deployed by Netlify the same way as `site/r0/` and `site/r1/` (publish dir is already `site`), but **not** linked into the SiteOS Round 0/Round 1 nav — it's a separate page with its own identity, reachable at `/app-builder-rankings/`.

## Tech approach

Static HTML + CSS + vanilla JS, matching this repo's existing no-framework convention (no `package.json`, no build step anywhere in the repo). A small script fetches a canonical JSON data file and renders the DOM — the same pattern `site/r1/dashboard.js` already uses, scaled down.

Files:
- `site/app-builder-rankings/index.html`
- `site/app-builder-rankings/leaderboard.js`
- `site/app-builder-rankings/styles.css`
- `site/app-builder-rankings/data/results.json` — canonical frozen dataset converted from the Reviewer 1 workbook; the page never recalculates scores, only renders them.

## Data model (`data/results.json`)

One object per platform:

```
{
  "name": "Google AI Studio",
  "publishedUrl": "https://starterculture.ai.studio/",
  "accessStatus": "Reviewed" | "Unreviewable",
  "scores": { "functional": 18, "requirements": 15, "dataState": 14.5, "ux": 14, "visual": 14.5, "responsive": 10, "accessibility": 4, "robustness": 4 },
  "rawScore": 99.5,        // null when accessStatus is "Unreviewable"
  "gates": { "appLoads": "Yes", "primaryWorkflow": "Yes", "dataPersists": "Yes", "criticalControls": "Yes" },
  "qualified": true,
  "rank": 1,                // absent/null for not-qualified rows
  "strongestEvidence": "…", // one sentence, from the workbook
  "mainLimitation": "…"     // one sentence, from the workbook
}
```

`evidenceSummary` and `reviewedAt` from the workbook are not needed on the page (only strongest evidence + main limitation are shown) and can be omitted from the JSON to keep it lean.

## Page structure

1. **Title** — a single heading sitting directly above the leaderboard (e.g. "Starter Culture App-Builder Rankings"). No separate hero block, no summary stats row.
2. **One unified leaderboard list** — all 13 platforms, one vertical ranked list, game-leaderboard style (structurally like a mobile game's leaderboard: rank, name, score — not a metadata-heavy card grid):
   - **Rows 1–7 (qualified)**, ordered by rank: rank badge on the left (top 3 get a distinct gold/silver/bronze-style accent), platform name, raw score right-aligned.
   - **Rows 8–13 (not qualified)**, directly below in the same list with no separate section header: no rank number, visually muted/greyed row treatment, a "Not Qualified" tag, and a short reason (which gate(s) failed, or "Unreviewable"). Ordered by raw score descending; the one platform with no score (Unreviewable) sits last.
3. **Expand on click** — each row expands in place (like tapping a player row for their profile) to reveal: the 8-category score breakdown, the strongest-evidence sentence, the main-limitation sentence, and a link to the platform's published app. Collapsed by default so the page reads as a clean, scannable list.

No methodology section, no detailed data table, no footer disclaimer section — the page is only the title and the leaderboard.

## Visual design

Dark charcoal/grey background, off-white text, lime-green as the accent color (rank badges, the qualified/not-qualified indicators, score highlights, expand affordance) — Starter Culture's real brand palette, the same direction the app-builder platforms themselves were asked to use.

## Content sourcing

Category labels come from the rubric's 8 category names in `REVIEW_AGENT_PROMPT.md` (Functional correctness /20, Requirement completion /15, Data and state integrity /15, UX and interaction quality /15, Visual design quality /15, Responsive quality /10, Accessibility /5, Robustness and performance /5). Gate names and the not-qualified reasons are derived directly from the workbook's gate columns per platform — no invented copy.

## Appendix — final row-by-row order (from Reviewer 1's workbook)

| # | Platform | Raw score | Status | Reason (if not qualified) |
|---|---|---:|---|---|
| 1 | Google AI Studio | 92.5 | Qualified | — |
| 2 | Base44 | 91.5 | Qualified (tie) | — |
| 2 | Lovable | 91.5 | Qualified (tie) | — |
| 4 | Flatlogic | 90 | Qualified | — |
| 5 | Figma Make | 89 | Qualified | — |
| 6 | v0 | 87.5 | Qualified | — |
| 7 | Leap.new | 85 | Qualified | — |
| — | Zite | 78.5 | Not qualified | Primary workflow and critical controls not fully verified |
| — | Rocket.new | 75.5 | Not qualified | Primary workflow and critical controls failed |
| — | Macaly | 71.5 | Not qualified | Primary workflow, data persistence and critical controls failed |
| — | Replit Agent | 71.5 | Not qualified | Primary workflow and critical controls failed |
| — | Floot | 59.5 | Not qualified | Primary workflow, data persistence and critical controls failed |
| — | monday Vibe | — | Unreviewable | Published URL required a login; no app content was reachable |
## Out of scope

- Reviewer 2's data (excluded per decision; not referenced anywhere on the page).
- Screenshot capture of the 13 live apps (text evidence + live link only).
- Methodology section, detailed score table, footer disclaimer.
- Wiring into the SiteOS Round 0/1 navigation.
