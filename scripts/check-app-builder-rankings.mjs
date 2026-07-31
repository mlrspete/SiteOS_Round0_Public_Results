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
  const CATEGORY_MAX = { functional: 20, requirements: 15, dataState: 15, ux: 15, visual: 15, responsive: 10, accessibility: 5, robustness: 5 }

  if (!Array.isArray(platforms) || platforms.length !== 13) errors.push(`Expected 13 platforms, found ${Array.isArray(platforms) ? platforms.length : 'not an array'}`)

  for (const p of platforms ?? []) {
    const label = p.name ?? '(unnamed)'
    for (const key of ['name', 'publishedUrl', 'accessStatus', 'gates', 'qualified', 'strongestEvidence', 'mainLimitation']) {
      if (!(key in p)) errors.push(`${label}: missing field ${key}`)
    }
    if (!['Reviewed', 'Unreviewable'].includes(p.accessStatus)) errors.push(`${label}: invalid accessStatus ${p.accessStatus}`)

    if (typeof p.publishedUrl === 'string' && !/^https:\/\//.test(p.publishedUrl)) errors.push(`${label}: publishedUrl must be an https URL`)

    if (p.accessStatus === 'Unreviewable') {
      if (p.scores !== null) errors.push(`${label}: Unreviewable platform must have scores: null`)
      if (p.rawScore !== null) errors.push(`${label}: Unreviewable platform must have rawScore: null`)
    } else {
      for (const key of CATEGORY_KEYS) {
        if (typeof p.scores?.[key] !== 'number') errors.push(`${label}: scores.${key} must be a number`)
        else if (p.scores[key] < 0 || p.scores[key] > CATEGORY_MAX[key]) errors.push(`${label}: scores.${key} (${p.scores[key]}) out of range 0-${CATEGORY_MAX[key]}`)
      }
      if (typeof p.rawScore !== 'number') errors.push(`${label}: rawScore must be a number`)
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

  const byScore = [...(platforms ?? [])].filter(p => p.qualified).sort((a, b) => b.rawScore - a.rawScore)
  let expectedRank = 1
  byScore.forEach((p, index) => {
    if (index > 0 && p.rawScore !== byScore[index - 1].rawScore) expectedRank = index + 1
    if (p.rank !== expectedRank) errors.push(`${p.name}: expected rank ${expectedRank} for rawScore ${p.rawScore}, found ${p.rank}`)
  })

  console.log(JSON.stringify({ passed: errors.length === 0, platformCount: platforms?.length, qualifiedCount, errors }, null, 2))
  if (errors.length) process.exitCode = 1
}
