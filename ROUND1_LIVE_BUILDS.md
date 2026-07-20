# SiteOS Round 1 live builds

All 24 authoritative Round 1 website outputs are published as directly inspectable benchmark artifacts. They are generated websites, not repaired production websites. Original defects, incomplete features, placeholder behavior and failed gates remain part of the observable result.

## Route convention

`/r1/<brief>/<model-route>/rep-<repetition>/`

Every build was made from a fresh temporary copy outside the benchmark repository. Authoritative worktrees were hashed before and after publication and were never modified. No route adaptation was required because all frozen projects already use document-relative runtime asset paths.

## Published builds

| Brief | Model | Repetition | Run ID | Public route | Build command | Original recorded behavior |
|---|---|---:|---|---|---|---|
| brand | anthropic-claude-fable-5 | 1 | R-10E01D8437DC8774 | `/r1/brand/claude-fable-5/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C05, B01, B02 |
| brand | anthropic-claude-fable-5 | 2 | R-7B700C41F1183B91 | `/r1/brand/claude-fable-5/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C05, B01, B02 |
| brand | moonshot-kimi-k2-7-code | 1 | R-0F6A59C3FE7F26A8 | `/r1/brand/kimi-k27-code/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, B01, B02 |
| brand | moonshot-kimi-k2-7-code | 2 | R-94C2E046671FCE19 | `/r1/brand/kimi-k27-code/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, B01, B02 |
| brand | openai-gpt-5-6-sol | 1 | R-D76D7BAD4A7E9E19 | `/r1/brand/gpt-56-sol/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, B01, B02 |
| brand | openai-gpt-5-6-sol | 2 | R-0C6BEF321B374ED6 | `/r1/brand/gpt-56-sol/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, B01, B02 |
| brand | xai-grok-4-5 | 1 | R-3BF0333CB48E4640 | `/r1/brand/grok-45/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C05, B01, B02 |
| brand | xai-grok-4-5 | 2 | R-5D974ECB78E3C28D | `/r1/brand/grok-45/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, B01, B02 |
| launch | anthropic-claude-fable-5 | 1 | R-82683F8E67FE9270 | `/r1/launch/claude-fable-5/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, L01, L02, L03, L04, L05 |
| launch | anthropic-claude-fable-5 | 2 | R-91249ADFF45F914C | `/r1/launch/claude-fable-5/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, L01, L02, L03, L04, L05 |
| launch | moonshot-kimi-k2-7-code | 1 | R-A1AF0A57A716EE88 | `/r1/launch/kimi-k27-code/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, L01, L02, L03, L04, L05 |
| launch | moonshot-kimi-k2-7-code | 2 | R-28E79AD761BB6C96 | `/r1/launch/kimi-k27-code/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C05, C06, L01, L02, L03, L04, L05 |
| launch | openai-gpt-5-6-sol | 1 | R-0B8CF615782283DC | `/r1/launch/gpt-56-sol/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, C06, L01, L02, L03, L04, L05 |
| launch | openai-gpt-5-6-sol | 2 | R-7C02B5E5628E0603 | `/r1/launch/gpt-56-sol/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, L01, L02, L03, L04, L05 |
| launch | xai-grok-4-5 | 1 | R-BE685C974A688FE4 | `/r1/launch/grok-45/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, L01, L02, L03, L04, L05 |
| launch | xai-grok-4-5 | 2 | R-B767ADE9AAF9D667 | `/r1/launch/grok-45/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, C06, L01, L02, L03, L04, L05 |
| ops | anthropic-claude-fable-5 | 1 | R-83D5103BA680801E | `/r1/ops/claude-fable-5/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, O01, O02, O03 |
| ops | anthropic-claude-fable-5 | 2 | R-F666AF9B1303CC49 | `/r1/ops/claude-fable-5/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, O01, O02, O03 |
| ops | moonshot-kimi-k2-7-code | 1 | R-370372A725C7469D | `/r1/ops/kimi-k27-code/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C01, C02, C03, C04, C05, O01, O02, O03 |
| ops | moonshot-kimi-k2-7-code | 2 | R-AE135933F6424607 | `/r1/ops/kimi-k27-code/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C01, C02, C03, C05, O01, O02, O03 |
| ops | openai-gpt-5-6-sol | 1 | R-E80FFA9F793692DF | `/r1/ops/gpt-56-sol/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, O01, O02, O03 |
| ops | openai-gpt-5-6-sol | 2 | R-45F14737D7DF10B4 | `/r1/ops/gpt-56-sol/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, O01, O02, O03 |
| ops | xai-grok-4-5 | 1 | R-E5C6D87A9B1BF429 | `/r1/ops/grok-45/rep-1/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, O01, O02, O03 |
| ops | xai-grok-4-5 | 2 | R-DA6B2F9827A61213 | `/r1/ops/grok-45/rep-2/` | `npm run check && npm run build` | Mandatory gates failed in the authoritative result: C02, C03, C04, C05, O01, O02, O03 |

## Publication boundary

Only each temporary copy’s runtime `dist/` output is published. Source worktrees, dependencies, Git metadata, environment files, caches, test output, benchmark logs, browser binaries, provider state, credentials, reviewer material and private mappings are excluded.
