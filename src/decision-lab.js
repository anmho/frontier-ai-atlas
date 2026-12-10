import { careerDecisionCriteria, decisionGates, decisionProtocol } from './data/decision-lab.js';

const STORAGE_KEY = 'frontier-atlas-decision-lab-v1';
const confidenceLevels = ['Unassessed','Verified','Inference','Hypothesis','Forecast'];
const budgetStatuses = [
  'Not checked',
  'Recurring take-home covers budget and savings target',
  'Covers spending, misses savings target',
  'Depends on variable pay or equity',
  'Falls short of budget floor'
];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initialState = () => ({
  goal:'',horizon:'1–3 years',nonNegotiables:'',reviewTrigger:'',
  options:[{name:'Option A',budget:budgetStatuses[0],scores:{},confidence:{}},{name:'Option B',budget:budgetStatuses[0],scores:{},confidence:{}}],
  weights:Object.fromEntries(careerDecisionCriteria.map(c=>[c.id,3])),gates:decisionGates.map(()=>false)
});

function loadState(){
  const blank=initialState();
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
    if(!saved)return blank;
    return {...blank,...saved,options:blank.options.map((base,i)=>({...base,...(saved.options?.[i]||{}),scores:{...(saved.options?.[i]?.scores||{})},confidence:{...(saved.options?.[i]?.confidence||{})}})),weights:{...blank.weights,...(saved.weights||{})},gates:blank.gates.map((_,i)=>Boolean(saved.gates?.[i]))};
  }catch{return blank}
}

export function mountDecisionLab(root){
  let state=loadState();
  root.innerHTML=`<section class="career-decision-lab" aria-labelledby="decision-lab-title">
    <div class="decision-lab-heading"><div><span class="mini-kicker">DECISION LAB · GOALS × BUDGET</span><h3 id="decision-lab-title">Turn a career choice into an explicit decision</h3><p>Start with the professional outcome. Treat budget fit as a separate gate, then compare learning, ownership, and risk. The calculator summarizes your judgments; it cannot choose for you.</p></div><span class="local-only-badge">LOCAL ONLY · NO PERSONAL DEFAULTS</span></div>
    <div class="decision-protocol" aria-label="Five-step decision protocol">${decisionProtocol.map((x,i)=>`<article><span>${escapeHtml(x.step)}</span><b>${escapeHtml(x.title)}</b><p>${escapeHtml(x.text)}</p>${i<decisionProtocol.length-1?'<i aria-hidden="true">→</i>':''}</article>`).join('')}</div>
    <div class="decision-goal-fields"><label class="decision-field wide"><span>What professional outcome are you aiming for?</span><input data-field="goal" maxlength="180" placeholder="Write the capability, scope, or role you want to earn into"></label><label class="decision-field"><span>Time horizon</span><select data-field="horizon"><option>6–12 months</option><option>1–3 years</option><option>3–5 years</option><option>Longer term</option></select></label><label class="decision-field wide"><span>Hard constraints or non-negotiables</span><textarea data-field="nonNegotiables" rows="2" maxlength="700" placeholder="What must be true for an option to remain viable?"></textarea></label></div>
    <div class="decision-budget-panel"><div><span class="mini-kicker">BUDGET GATE · CHECK OUTSIDE THE SCORE</span><h4>Can recurring income support the plan?</h4><p>Use net pay, recurring spending, savings goals, and reserves. Distinguish base salary from total compensation; count private equity as uncertain upside, and public stock only by its actual vest and sale schedule. Keep private amounts in the Financial Configurator; enter only the qualitative result here.</p><a class="button secondary" href="https://anmho.github.io/financial-configurator/" target="_blank" rel="noreferrer">Open Financial Configurator ↗</a><small>The Atlas does not import or sync its values.</small></div><div class="decision-option-budget" id="decision-option-budget"></div></div>
    <div class="decision-score-heading"><div><span class="mini-kicker">PROFESSIONAL FIT · WEIGHTED JUDGMENTS</span><h4>Compare the options</h4></div><p>Ratings: 0–5 · Weights: 0–5<br>Keep evidence quality visible beside each score.</p></div>
    <div class="decision-table-wrap"><table class="decision-table"><thead><tr><th scope="col">Criterion</th><th scope="col">Priority weight</th><th scope="col"><label><span data-option-title="0">Option A</span><input data-option-name="0" maxlength="50" aria-label="Option A name"></label></th><th scope="col"><label><span data-option-title="1">Option B</span><input data-option-name="1" maxlength="50" aria-label="Option B name"></label></th></tr></thead><tbody id="decision-criteria-rows"></tbody></table></div>
    <div class="decision-result" id="decision-result" aria-live="polite"></div>
    <div class="decision-review-grid"><div><span class="mini-kicker">PRE-DECISION CHECKS</span><h4>Pressure-test the choice</h4><div class="decision-gates" id="decision-gates"></div></div><label class="decision-field"><span>What evidence would change your mind, and when will you review?</span><textarea data-field="reviewTrigger" rows="5" maxlength="900" placeholder="Write a trigger, an evidence source, and a review date"></textarea></label></div>
    <div class="decision-lab-footer"><p>Ratings and notes stay in this browser’s local storage. Nothing is sent to a server, shared with the Financial Configurator, or included in the public atlas build.</p><button type="button" class="small-button" data-decision-reset>Clear local decision</button></div>
  </section>`;
  root.querySelector('#decision-option-budget').innerHTML=state.options.map((o,i)=>`<label><span data-budget-label="${i}">${escapeHtml(o.name)}</span><select data-budget="${i}" aria-label="Budget fit for ${escapeHtml(o.name)}">${budgetStatuses.map(x=>`<option ${x===o.budget?'selected':''}>${escapeHtml(x)}</option>`).join('')}</select></label>`).join('');
  root.querySelector('#decision-criteria-rows').innerHTML=careerDecisionCriteria.map(c=>`<tr><th scope="row"><b>${escapeHtml(c.label)}</b><small>${escapeHtml(c.description)}</small></th><td><label class="weight-control"><input type="range" min="0" max="5" step="0.5" data-weight="${c.id}" aria-label="Priority weight for ${escapeHtml(c.label)}"><output data-weight-value="${c.id}"></output></label></td>${[0,1].map(i=>`<td><div class="score-control"><input type="number" min="0" max="5" step="0.5" data-score="${i}:${c.id}" aria-label="${escapeHtml(c.label)} rating for option ${i===0?'A':'B'}" placeholder="—"><select data-confidence="${i}:${c.id}" aria-label="Evidence quality for ${escapeHtml(c.label)} on option ${i===0?'A':'B'}">${confidenceLevels.map(x=>`<option>${x}</option>`).join('')}</select></div></td>`).join('')}</tr>`).join('');
  root.querySelector('#decision-gates').innerHTML=decisionGates.map((x,i)=>`<label class="decision-gate"><input type="checkbox" data-gate="${i}"><span class="custom-check"></span><span>${escapeHtml(x)}</span></label>`).join('');
  function updateResult(){
    const names=state.options.map((o,i)=>root.querySelector(`[data-option-name="${i}"]`).value.trim()||`Option ${i?'B':'A'}`);
    const scoreInputs=state.options.map((o,i)=>careerDecisionCriteria.map(c=>root.querySelector(`[data-score="${i}:${c.id}"]`)));
    const invalid=scoreInputs.flat().filter(el=>el.value!==''&&!el.checkValidity());
    scoreInputs.flat().forEach(el=>el.setAttribute('aria-invalid',String(el.value!==''&&!el.checkValidity())));
    const values=scoreInputs.map(row=>row.map(el=>el.value===''?null:Number(el.value)));
    const weights=careerDecisionCriteria.map(c=>Number(root.querySelector(`[data-weight="${c.id}"]`).value));
    const pending=values[0].filter(x=>x===null).length+values[1].filter(x=>x===null).length;
    const gateStatuses=[0,1].map(i=>root.querySelector(`[data-budget="${i}"]`).value);
    const budgetIssues=gateStatuses.map((status,i)=>({status,name:names[i]})).filter(x=>x.status!=='Not checked'&&x.status!=='Recurring take-home covers budget and savings target');
    const budgetNote=budgetIssues.length?`<p class="decision-hard-gate">Budget gate needs attention: ${budgetIssues.map(x=>`${escapeHtml(x.name)} — ${escapeHtml(x.status.toLowerCase())}`).join('; ')}. A high career score cannot compensate for a recurring cash-flow gap.</p>`:gateStatuses.some(x=>x==='Not checked')?'<p class="decision-budget-reminder">Budget gate remains unassessed for at least one option. Check recurring take-home, spending, savings goals, and reserves in the linked configurator.</p>':'';
    const openChecks=state.gates.filter(checked=>!checked).length;
    const action=(fitReady,leader='')=>{
      if(budgetIssues.length)return '<div class="decision-action decision-action-hold"><b>Decision status · Budget gate unresolved</b><span>Renegotiate recurring liquid compensation, change the spending plan, or document an affordable bridge before treating this option as viable.</span></div>';
      if(gateStatuses.some(x=>x==='Not checked'))return '<div class="decision-action"><b>Decision status · Budget not checked</b><span>Run the private budget scenario for both options, including savings and reserve targets, then record the qualitative result above.</span></div>';
      if(!fitReady)return '<div class="decision-action"><b>Decision status · Career comparison incomplete</b><span>Complete the ratings and give at least one criterion a non-zero weight. Budget fit remains a separate gate.</span></div>';
      if(openChecks)return `<div class="decision-action"><b>Decision status · Provisional lean: ${escapeHtml(leader||'tie')}</b><span>${openChecks} pre-decision check${openChecks===1?' remains':'s remain'} open. Close the evidence and role-scope gaps before committing.</span></div>`;
      return `<div class="decision-action decision-action-ready"><b>Decision status · Ready for a final review</b><span>${leader?`Current weighted fit leans toward ${escapeHtml(leader)}.`:'The scores are tied.'} Budget is marked as covered and all review checks are marked complete; confirm the underlying evidence and written terms before acting.</span></div>`;
    };
    if(invalid.length){root.querySelector('#decision-result').innerHTML=`<div class="decision-result-state"><b>Ratings must be between 0 and 5, in half-point steps.</b><span>Correct ${invalid.length} rating${invalid.length===1?'':'s'} before comparing professional fit.</span></div>${budgetNote}`;return}
    if(pending){root.querySelector('#decision-result').innerHTML=`<div class="decision-result-state"><b>Complete both score columns to compare professional fit.</b><span>${pending} of ${careerDecisionCriteria.length*2} ratings remaining. Budget results stay visible as a separate gate.</span></div>${action(false)}${budgetNote}`;return}
    const denominator=weights.reduce((a,b)=>a+b,0);
    if(!denominator){root.querySelector('#decision-result').innerHTML=`<div class="decision-result-state"><b>Give at least one criterion a non-zero weight.</b><span>Weights express your current priorities; change them to test how sensitive the result is.</span></div>${action(false)}${budgetNote}`;return}
    const totals=values.map(row=>row.reduce((sum,score,i)=>sum+score*weights[i],0)/denominator);
    const contributions=careerDecisionCriteria.map((c,i)=>({criterion:c,delta:(values[0][i]-values[1][i])*weights[i],confidenceA:root.querySelector(`[data-confidence="0:${c.id}"]`).value,confidenceB:root.querySelector(`[data-confidence="1:${c.id}"]`).value})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
    const lead=totals[0]>totals[1]?names[0]:totals[1]>totals[0]?names[1]:'Neither option';const difference=Math.abs(totals[0]-totals[1]);const swing=contributions[0];
    root.querySelector('#decision-result').innerHTML=`<div class="decision-result-grid"><div><span class="mini-kicker">${lead==='Neither option'?'CURRENT SCORES':'CURRENT SCORE LEAN'}</span><b>${lead==='Neither option'?'Tie':escapeHtml(lead)}</b><small>${difference<0.01?'Scores tie':`Difference: ${difference.toFixed(2)} / 5`}</small></div><div><span class="mini-kicker">${escapeHtml(names[0])}</span><b>${totals[0].toFixed(2)} <small>/ 5</small></b></div><div><span class="mini-kicker">${escapeHtml(names[1])}</span><b>${totals[1].toFixed(2)} <small>/ 5</small></b></div><div><span class="mini-kicker">LARGEST WEIGHTED SWING</span><b>${escapeHtml(swing.criterion.label)}</b><small>${swing.delta>0?escapeHtml(names[0]):swing.delta<0?escapeHtml(names[1]):'Equal ratings'} · evidence: ${escapeHtml(swing.confidenceA)} / ${escapeHtml(swing.confidenceB)}</small></div></div>${action(true,lead==='Neither option'?'':lead)}<p class="decision-result-caveat">This is a weighted summary of subjective ratings, not expected value, a forecast, or an automatic recommendation. Verify high-impact assumptions and test different weights before deciding.</p>${budgetNote}`;
  }
  function syncStateFromDOM(){
    state.goal=root.querySelector('[data-field="goal"]').value;state.horizon=root.querySelector('[data-field="horizon"]').value;state.nonNegotiables=root.querySelector('[data-field="nonNegotiables"]').value;state.reviewTrigger=root.querySelector('[data-field="reviewTrigger"]').value;
    state.options=state.options.map((o,i)=>({name:root.querySelector(`[data-option-name="${i}"]`).value||`Option ${i?'B':'A'}`,budget:root.querySelector(`[data-budget="${i}"]`).value,scores:Object.fromEntries(careerDecisionCriteria.map(c=>[c.id,root.querySelector(`[data-score="${i}:${c.id}"]`).value])),confidence:Object.fromEntries(careerDecisionCriteria.map(c=>[c.id,root.querySelector(`[data-confidence="${i}:${c.id}"]`).value]))}));
    state.weights=Object.fromEntries(careerDecisionCriteria.map(c=>[c.id,Number(root.querySelector(`[data-weight="${c.id}"]`).value)]));careerDecisionCriteria.forEach(c=>{const value=state.weights[c.id];root.querySelector(`[data-weight-value="${c.id}"]`).textContent=Number(value).toFixed(Number(value)%1?1:0)});
    state.gates=decisionGates.map((_,i)=>root.querySelector(`[data-gate="${i}"]`).checked);
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));root.querySelector('.decision-lab-footer p').textContent='Saved only in this browser’s local storage. Nothing is sent to a server, shared with the Financial Configurator, or included in the public atlas build.'}catch{root.querySelector('.decision-lab-footer p').textContent='Local storage is unavailable in this browser; entries will remain only until this page is closed.'}
    updateResult();
  }
  root.querySelector('[data-field="goal"]').value=state.goal;root.querySelector('[data-field="horizon"]').value=state.horizon;root.querySelector('[data-field="nonNegotiables"]').value=state.nonNegotiables;root.querySelector('[data-field="reviewTrigger"]').value=state.reviewTrigger;
  state.options.forEach((o,i)=>{root.querySelector(`[data-option-name="${i}"]`).value=o.name;root.querySelector(`[data-budget="${i}"]`).value=o.budget;root.querySelector(`[data-budget-label="${i}"]`).textContent=o.name;careerDecisionCriteria.forEach(c=>{root.querySelector(`[data-score="${i}:${c.id}"]`).value=o.scores[c.id]??'';root.querySelector(`[data-confidence="${i}:${c.id}"]`).value=o.confidence[c.id]||'Unassessed'})});
  careerDecisionCriteria.forEach(c=>{const slider=root.querySelector(`[data-weight="${c.id}"]`);slider.value=state.weights[c.id]??3;root.querySelector(`[data-weight-value="${c.id}"]`).textContent=Number(slider.value).toFixed(Number(slider.value)%1?1:0)});state.gates.forEach((v,i)=>root.querySelector(`[data-gate="${i}"]`).checked=v);
  root.querySelectorAll('[data-option-name]').forEach(input=>input.addEventListener('input',()=>{const i=Number(input.dataset.optionName),name=input.value||`Option ${i?'B':'A'}`;root.querySelector(`[data-budget-label="${i}"]`).textContent=name;root.querySelector(`[data-option-title="${i}"]`).textContent=name;input.setAttribute('aria-label',`${name} name`)}));
  root.addEventListener('input',syncStateFromDOM);root.addEventListener('change',syncStateFromDOM);updateResult();
  root.querySelector('[data-decision-reset]').addEventListener('click',()=>{localStorage.removeItem(STORAGE_KEY);state=initialState();mountDecisionLab(root)});
}
