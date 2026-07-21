import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const root=path.resolve(import.meta.dirname,'..')
const read=relative=>readFile(path.join(root,relative),'utf8')
const errors=[]
const dataText=await read('site/r1/data/round1-results.json')
const data=JSON.parse(dataText)
const digest=createHash('sha256').update(dataText).digest('hex')

if(digest!=='6cafc4c2730eb401ad9a8e712dd00cd069a729968742d89f1ff29a8ca8e2ae02')errors.push('Frozen Round 1 data changed')
if(data.round!=='round1'||data.validRuns!==24||data.runs.length!==24)errors.push('Unexpected Round 1 cohort')

const html=await read('site/r1/index.html')
const script=await read('site/r1/dashboard.js')
for(const required of ['Raw score','Qualification','Recorded official','R1_GATE_AUDIT.md','model-cards','brief-table','runs-table']){
  if(!html.includes(required)&&!script.includes(required))errors.push(`Missing results-standard element: ${required}`)
}
if(html.includes('No qualified winner'))errors.push('Disputed qualification headline is still primary')

const routes={'openai-gpt-5-6-sol':'gpt-56-sol','xai-grok-4-5':'grok-45','anthropic-claude-fable-5':'claude-fable-5','moonshot-kimi-k2-7-code':'kimi-k27-code'}
for(const run of data.runs){
  const file=path.join(root,'site','r1',run.briefId,routes[run.modelSlug],`rep-${run.repetition}`,'index.html')
  if(!await stat(file).catch(()=>null))errors.push(`Missing published build: ${run.runId}`)
}

for(const required of ['site/r0/index.html','site/r1/R1_GATE_AUDIT.md','site/r1/ROUND1_RESULTS.md','site/r1/ROUND1_METHODOLOGY.md']){
  if(!await stat(path.join(root,required)).catch(()=>null))errors.push(`Missing public artifact: ${required}`)
}

console.log(JSON.stringify({passed:errors.length===0,canonicalRound1Sha256:digest,validRuns:data.validRuns,errors},null,2))
if(errors.length)process.exitCode=1
