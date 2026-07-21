const modelNames={
  'openai-gpt-5-6-sol':'GPT-5.6 SOL',
  'xai-grok-4-5':'Grok 4.5',
  'anthropic-claude-fable-5':'Claude Fable 5',
  'moonshot-kimi-k2-7-code':'Kimi K2.7 Code'
};
const providers={
  'openai-gpt-5-6-sol':'OpenAI',
  'xai-grok-4-5':'xAI',
  'anthropic-claude-fable-5':'Anthropic',
  'moonshot-kimi-k2-7-code':'Moonshot AI'
};
const briefNames={brand:'Brand',ops:'Ops',launch:'Launch'};
const componentLabels={automated:'Automated',visual:'Visual',code:'Code',verification:'Verification',efficiency:'Efficiency',consistencyIndex:'Consistency',medianCostUsd:'Median cost'};
const modelRoutes={'openai-gpt-5-6-sol':'gpt-56-sol','xai-grok-4-5':'grok-45','anthropic-claude-fable-5':'claude-fable-5','moonshot-kimi-k2-7-code':'kimi-k27-code'};
const fmt=(value,digits=2)=>Number(value).toFixed(digits).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1');
const money=value=>`$${Number(value).toFixed(3)}`;
const minutes=value=>`${fmt(Number(value)/60000,1)} min`;
const name=slug=>modelNames[slug]||slug;
const cell=(tag,text,attrs='')=>`<${tag}${attrs}>${text}</${tag}>`;
const buildPath=run=>`/r1/${run.briefId}/${modelRoutes[run.modelSlug]}/rep-${run.repetition}/`;

async function load(){
  const response=await fetch('./data/round1-results.json',{cache:'no-store'});
  if(!response.ok)throw new Error(`Result data returned ${response.status}`);
  const data=await response.json();
  if(data.round!=='round1'||data.validRuns!==data.runs.length)throw new Error('Canonical Round 1 data failed its public integrity check.');
  render(data);
}

function render(data){
  const briefs=new Set(data.briefCells.map(row=>row.briefId)).size;
  const repetitions=Math.min(...data.briefCells.map(row=>row.runs));
  const totalCost=data.standings.reduce((sum,row)=>sum+row.totalCostUsd,0);
  document.querySelector('#hero-summary').innerHTML=[
    [`${data.validRuns}`,'valid builds'],
    [`${data.standings.length}`,'models'],
    [`${briefs}`,'briefs'],
    [`${repetitions}`,'runs per cell'],
    [money(totalCost),'captured inference cost']
  ].map(([value,label])=>`<span><b>${value}</b> ${label}</span>`).join('');
  renderLeaders(data.standings);
  renderModelCards(data.standings,data.briefCells,data.runs);
  renderBriefs(data.briefCells,data.standings,data.runs);
  renderComponents(data.standings);
  renderRuns(data.runs,data.standings);
  const counts=data.adjudications.reduce((result,row)=>({...result,[row.role]:(result[row.role]||0)+1}),{});
  document.querySelector('#adjudication-summary').innerHTML=Object.entries(counts).map(([role,count])=>`<span><strong>${count}</strong> ${role} adjudication${count===1?'':'s'}</span>`).join('');
}

function renderLeaders(rows){
  const by=(selector,direction='max')=>[...rows].sort((a,b)=>direction==='min'?selector(a)-selector(b):selector(b)-selector(a))[0];
  const leaders=[
    {label:'Raw score leader',className:'',row:by(row=>row.aggregateRaw),value:row=>`${fmt(row.aggregateRaw)}/100`,copy:'Highest aggregate before gate enforcement.'},
    {label:'Visual leader',className:'visual',row:by(row=>row.components.visual),value:row=>`${fmt(row.components.visual)}/20`,copy:'Highest blinded visual-review aggregate.'},
    {label:'Lowest median cost',className:'cost',row:by(row=>row.medianCostUsd,'min'),value:row=>money(row.medianCostUsd),copy:'Lowest median captured inference cost.'},
    {label:'Most consistent',className:'consistency',row:by(row=>row.consistencyIndex),value:row=>`${fmt(row.consistencyIndex)}/100`,copy:'Highest frozen consistency index.'}
  ];
  document.querySelector('#leader-strip').innerHTML=leaders.map(item=>`<article class="winner-card"><span class="award-badge ${item.className}">${item.label}</span><strong>${name(item.row.modelSlug)}</strong><p>${item.copy} <b>${item.value(item.row)}</b></p></article>`).join('');
}

function renderModelCards(rows,cells,runs){
  const ordered=[...rows].sort((a,b)=>b.aggregateRaw-a.aggregateRaw);
  document.querySelector('#model-cards').innerHTML=ordered.map((row,index)=>{
    const modelCells=cells.filter(cell=>cell.modelSlug===row.modelSlug).sort((a,b)=>['brand','ops','launch'].indexOf(a.briefId)-['brand','ops','launch'].indexOf(b.briefId));
    const buildGroups=['brand','ops','launch'].map(brief=>{
      const matches=runs.filter(run=>run.modelSlug===row.modelSlug&&run.briefId===brief).sort((a,b)=>a.repetition-b.repetition);
      return `<span><strong>${briefNames[brief]}</strong>${matches.map(run=>`<a href="${buildPath(run)}">Rep ${run.repetition}</a>`).join('')}</span>`;
    }).join('');
    return `<article class="result-card">
      <div class="card-top"><span>${providers[row.modelSlug]}</span><span class="status-pill">Qualification provisional</span></div>
      <h3>${name(row.modelSlug)}</h3>
      <div class="raw-score"><span>Aggregate raw score · ${index+1} of ${ordered.length}</span><div><strong>${fmt(row.aggregateRaw)}</strong><span>/100</span></div></div>
      <p class="official-score">Recorded official aggregate <strong>${fmt(row.aggregateOfficial)}/100</strong></p>
      <div class="metrics"><span>Automated <b>${fmt(row.components.automated)}/60</b></span><span>Visual <b>${fmt(row.components.visual)}/20</b></span><span>Code <b>${fmt(row.components.code)}/10</b></span><span>Verify + efficiency <b>${fmt(row.components.verification+row.components.efficiency)}/10</b></span></div>
      <div class="brief-scores">${modelCells.map(item=>`<span>${briefNames[item.briefId]} raw <b>${fmt(item.rawScore)}</b></span>`).join('')}</div>
      <div class="provisional-note"><strong>Recorded gate pass: 0%.</strong> This does not currently establish a model-quality failure; the evaluator contract is being corrected.</div>
      <div class="card-actions"><details class="build-menu"><summary class="button primary">View all six builds</summary><div class="build-link-groups">${buildGroups}</div></details></div>
    </article>`;
  }).join('');
}

function renderBriefs(cells,standings,runs){
  const tabs=document.querySelector('#brief-tabs');
  tabs.innerHTML=['brand','ops','launch'].map((brief,index)=>`<button type="button" role="tab" id="tab-${brief}" aria-controls="brief-table" aria-selected="${index===0}" data-brief="${brief}">${briefNames[brief]}</button>`).join('');
  const draw=brief=>{
    tabs.querySelectorAll('button').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.brief===brief)));
    const rows=cells.filter(row=>row.briefId===brief).sort((a,b)=>b.rawScore-a.rawScore);
    const head=['Model','Raw /100','Recorded official','Automated /60','Visual /20','Code /10','Verify /5','Efficiency /5','Spread','Cost range','Qualification','Builds'];
    const body=rows.map(row=>{
      const live=runs.filter(run=>run.modelSlug===row.modelSlug&&run.briefId===brief).sort((a,b)=>a.repetition-b.repetition).map(run=>`<a class="build-link compact" href="${buildPath(run)}">Rep ${run.repetition}</a>`).join('');
      return `<tr>${cell('td',name(row.modelSlug),' class="model-cell"')}${cell('td',fmt(row.rawScore))}${cell('td',fmt(row.officialScore))}${cell('td',fmt(row.automated))}${cell('td',fmt(row.visual))}${cell('td',fmt(row.code))}${cell('td',fmt(row.verification))}${cell('td',fmt(row.efficiency))}${cell('td',fmt(row.scoreSpread))}${cell('td',`${money(row.costRangeUsd[0])}–${money(row.costRangeUsd[1])}`)}${cell('td','Provisional',' class="provisional-cell"')}${cell('td',live)}</tr>`;
    }).join('');
    document.querySelector('#brief-table').innerHTML=`<caption id="brief-caption">${briefNames[brief]} scores by model</caption><thead><tr>${head.map(value=>cell('th',value,' scope="col"')).join('')}</tr></thead><tbody>${body}</tbody>`;
  };
  tabs.addEventListener('click',event=>{if(event.target.matches('[data-brief]'))draw(event.target.dataset.brief)});
  tabs.addEventListener('keydown',event=>{const buttons=[...tabs.querySelectorAll('button')];const current=buttons.indexOf(document.activeElement);if(!['ArrowLeft','ArrowRight'].includes(event.key)||current<0)return;event.preventDefault();const next=(current+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].focus();buttons[next].click()});
  draw('brand');
}

function renderComponents(rows){
  const specs=[['automated',60],['visual',20],['code',10],['verification',5],['efficiency',5],['consistencyIndex',100],['medianCostUsd',Math.max(...rows.map(row=>row.medianCostUsd))]];
  document.querySelector('#component-charts').innerHTML=specs.map(([key,max])=>`<article class="chart"><h3>${componentLabels[key]}</h3>${rows.map(row=>{const value=key in row.components?row.components[key]:row[key];return `<div class="chart-row"><span>${name(row.modelSlug)}</span><span class="bar-track" aria-hidden="true"><span class="bar" style="width:${max?Math.max(0,Math.min(100,value/max*100)):0}%"></span></span><strong>${key==='medianCostUsd'?money(value):fmt(value)}</strong></div>`}).join('')}<div class="axis" aria-hidden="true"><span>0</span><span>${key==='medianCostUsd'?money(max):max}</span></div></article>`).join('');
  const head=['Model',...specs.map(([key,max])=>`${componentLabels[key]}${key==='medianCostUsd'?'':` /${max}`}`)];
  const body=rows.map(row=>`<tr>${cell('td',name(row.modelSlug),' class="model-cell"')}${specs.map(([key])=>{const value=key in row.components?row.components[key]:row[key];return cell('td',key==='medianCostUsd'?money(value):fmt(value))}).join('')}</tr>`).join('');
  document.querySelector('#component-table').innerHTML=`<caption>Accessible text comparison of all model components</caption><thead><tr>${head.map(value=>cell('th',value,' scope="col"')).join('')}</tr></thead><tbody>${body}</tbody>`;
}

function renderRuns(runs,standings){
  const modelFilter=document.querySelector('#run-model-filter');
  const briefFilter=document.querySelector('#run-brief-filter');
  standings.forEach(row=>modelFilter.insertAdjacentHTML('beforeend',`<option value="${row.modelSlug}">${name(row.modelSlug)}</option>`));
  Object.entries(briefNames).forEach(([value,label])=>briefFilter.insertAdjacentHTML('beforeend',`<option value="${value}">${label}</option>`));
  const draw=()=>{
    const filtered=runs.filter(row=>(modelFilter.value==='all'||row.modelSlug===modelFilter.value)&&(briefFilter.value==='all'||row.briefId===briefFilter.value));
    document.querySelector('#run-count').textContent=`Showing ${filtered.length} of ${runs.length} runs`;
    const head=['Model','Brief','Rep','Build','Raw','Recorded official','Auto','Visual','Code','Verify','Efficiency','Original cap','Recorded failed gates','Cost','Elapsed','Evidence IDs'];
    const body=filtered.map(row=>`<tr>${cell('td',name(row.modelSlug),' class="model-cell"')}${cell('td',briefNames[row.briefId])}${cell('td',row.repetition)}${cell('td',`<a class="build-link" href="${buildPath(row)}">View build</a>`)}${cell('td',fmt(row.rawScore))}${cell('td',fmt(row.officialScore))}${cell('td',fmt(row.components.automated))}${cell('td',fmt(row.components.visual))}${cell('td',fmt(row.components.code))}${cell('td',fmt(row.components.verification))}${cell('td',fmt(row.components.efficiency))}${cell('td',row.hardGateCapped?'<span class="cap-badge">Applied</span>':'No')}${cell('td',`<ul class="gate-list">${row.failedGates.map(gate=>`<li>${gate}</li>`).join('')}</ul>`)}${cell('td',money(row.costUsd))}${cell('td',minutes(row.elapsedMs))}${cell('td',`<details class="run-evidence"><summary>Open IDs</summary><dl><dt>Candidate</dt><dd>${row.candidateCode}</dd><dt>Run</dt><dd>${row.runId}</dd><dt>Visual reviews</dt><dd>${row.reviewAggregates.visual.reviewCount}</dd><dt>Code reviews</dt><dd>${row.reviewAggregates.code.reviewCount}</dd></dl></details>`)}</tr>`).join('');
    document.querySelector('#runs-table').innerHTML=`<caption>Round 1 run-level scores and recorded gate outcomes</caption><thead><tr>${head.map(value=>cell('th',value,' scope="col"')).join('')}</tr></thead><tbody>${body}</tbody>`;
  };
  modelFilter.addEventListener('change',draw);
  briefFilter.addEventListener('change',draw);
  draw();
}

load().catch(error=>{const box=document.querySelector('#load-error');box.hidden=false;box.textContent=`Round 1 result data could not be loaded: ${error.message}`});
