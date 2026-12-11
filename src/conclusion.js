import { initialPlan, baselinePlan, evaluatePlan, housingCost, exitScenarios, housing, transport } from './data/lifestyle.js';
import bands from './data/salary-bands.json';
import './conclusion.css';

const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const exact=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const externalIcon = '<svg class="external-mark" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 9 9 3M4 3h5v5"/></svg>';
const billions=n=>n>=1e9?'$'+(n/1e9).toFixed(2)+'B':dollars(n/1e6)+'M';
const signed=n=>(n>0?'+':'')+dollars(n);
const edition=__ATLAS_EDITION__;
const b=edition?.baseline;
const source=(url,label)=>`<a href="${url}">${label}</a>`;
const study=source('https://www.gsb.stanford.edu/faculty-research/publications/squaring-venture-capital-valuations-reality','Stanford valuation study');
const financing=source('#funding','Funding & exits');
const course=source('#reading-room','Learning resources');

function wealthFigure(plan, home) {
  const model=overrides=>evaluatePlan({...plan,...overrides},home,transport[0]);
  const flat=model({exitBillions:plan.reference/1000});
  const exits=[{label:'No liquidity',multiple:0},...exitScenarios];
  const rows=exits.map(({label:name,multiple})=>({name,multiple,...model({exitBillions:plan.reference*multiple/1000,liquidity:multiple?'sale':'round'})}));
  const max=Math.max(1,...rows.map(r=>Math.abs(r.advantage)));
  return `<figure class="th-chart"><figcaption><span class="mini-kicker">FOUR-YEAR SCENARIOS · GROSS USD</span><h3>What would ownership have to earn?</h3>
    <p>Each bar shows option proceeds after exercise minus the cumulative liquid-pay gap. The center line is a tie.</p></figcaption>
    <div class="th-plot">${rows.map(r=>`<div class="th-row"><span>${r.name}<small>${r.multiple?billions(r.modeledValue)+' distributable sale':'$0 realized'}</small></span><div class="th-track" aria-hidden="true"><i class="${r.advantage<0?'loss':'gain'}" style="width:${50*Math.abs(r.advantage)/max}%"></i></div><b>${signed(r.advantage)}</b></div>`).join('')}</div>
    <p class="th-foot">Full vesting, a pro rata distribution to common, flat annual pay and one signing payment. Taxes, debt, preferences and time value can change the result. A financing alone yields $0 of sale proceeds.</p></figure>
    <div class="th-hurdle"><strong>${billions(flat.breakEven)}</strong><p>Distributable sale required to match the <b>${dollars(flat.grossGap)}</b> cash gap. ${b?`A modeled raise to ${dollars(b.promotedBase)} after month ${b.promotionMonth} lowers the hurdle to <b>${billions(model({raise:b.promotedBase-b.income,raiseMonth:b.promotionMonth}).breakEven)}</b>.`:'A higher vested stake lowers the hurdle. More dilution raises it.'}</p></div>
    ${b?`<p>At the owner-reported financing mark, a sale would pay ${dollars(flat.payout)} after exercise, or ${dollars(flat.afterTax)} under the qualifying long-term ISO scenario. That leaves ${dollars(flat.grossGap-flat.payout)} of the four-year pay gap uncovered. The question is how much cash can reach common shareholders, and when.</p>`:''}`;
}
function careerEvidence(){
  const roles=['Research Engineer, Cybersecurity RL','Research Engineer, Code RL (Reinforcement Learning)'].map(name=>bands.find(r=>r.role===name));
  const [cyber,code]=roles;
  const cyberTraining=bands.find(r=>r.role==='Researcher, Cyber Safety Training');
  const bandText=r=>dollars(r.low)+'–'+dollars(r.high);
  const pay=cyber.low===code.low&&cyber.high===code.high?`Anthropic posted the same ${bandText(cyber)} base range for its US cyber RL and code RL research engineers.`:`Anthropic posted ${bandText(cyber)} for US cyber RL and ${bandText(code)} for code RL.`;
  const crossLab=cyberTraining?` OpenAI separately lists Cyber Safety Training at ${bandText(cyberTraining)} base plus equity, with work spanning cyber evaluations, post-training and large model runs. Taken together, these postings support a high frontier-research pay ceiling; Anthropic’s matched bands do not show a distinct cyber premium.`:'';
  const straikerJds=edition?`<p class="th-source-links"><span class="mini-kicker">STRAIKER ROLE EVIDENCE</span><br>${source('https://cdn.prod.website-files.com/67e35850d44d18d58bb24073/6ac46bed465fb84ede51b8ab_Straiker-JD_Member-of-Technical-Staff.pdf','Signed MTS description')} · ${source('https://cdn.prod.website-files.com/67e35850d44d18d58bb24073/6ac46c35155aa3700356c65e_Straiker-JD_Member-of-Technical-Staff-AI.pdf','MTS, AI description')} · ${source('https://cdn.prod.website-files.com/67e35850d44d18d58bb24073/6ac43088f35f3e199e9c855c_Straiker-JD_AI-Engineer.pdf','AI Engineer description')}</p>`:'';
  return `<article class="th-block"><h3>Which skill will the next role prove?</h3><p>${edition?.career || 'Production inference builds judgment about hardware utilization, latency and model quality. Evaluation infrastructure builds judgment about task validity, reproducibility and experimental design. A hiring team can assess either through a measured improvement on a real workload.'}</p>
    ${straikerJds}
    <div class="th-path"><b>Inference</b><span>Profile a workload</span><span>Change precision or placement</span><strong>Measure p99, cost and quality</strong></div>
    <div class="th-path"><b>Evaluation</b><span>Build a repeatable task</span><span>Validate the scoring rule</span><strong>Measure held-out performance</strong></div>
    <p>${pay}${crossLab} The roles also give little basis for assuming a cyber RL engineer must specialize in GPU kernel libraries. ${source(cyber.source,'Anthropic Cyber RL')} · ${source(code.source,'Anthropic Code RL')} · ${cyberTraining?source('https://openai.com/careers/researcher-cyber-safety-training-san-francisco/','OpenAI Cyber Safety Training')+' · ':''}${source('#base-pay','Full salary table')}</p></article>`;
}
function escapeHtml(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
function marketEvidence(){
  const thesis=edition?.marketThesis;
  if(thesis){
    const paragraphs=thesis.paragraphs.map(text=>`<p>${escapeHtml(text)}</p>`).join('');
    const links=thesis.sources.map(item=>source(escapeHtml(item.url),escapeHtml(item.label))).join(' · ');
    return `<article class="th-block"><h3>${escapeHtml(thesis.heading)}</h3>${paragraphs}<p>${links}</p></article>`;
  }
  return `<article class="th-block"><h3>How do security markets learn?</h3>
    <p>Security products are difficult to evaluate because threats adapt and prevention is counterfactual: a buyer rarely observes the loss that did not happen. Funding and feature lists can signal resources or activity, but they do not establish risk reduction.</p>
    <p>Better capability evaluations can help buyers and builders compare products and find regressions. Their value depends on transfer to held-out attacks and real deployment settings; benchmarks can become stale or be optimized without improving security. ${source('https://iang.org/papers/market_for_silver_bullets.html','Ian Grigg, “The Market for Silver Bullets”')}</p>
    <p>When assessing a security product, ask which repeatable evidence changes a buyer, release, or model decision, and whether it reduces the cost of serving the next deployment. ${study} · ${financing}</p></article>`;
}
function rentFigure(plan,home){
  const rent=housingCost(home);
  const takeHome=evaluatePlan(plan,home,edition?.car || transport[0]).netPay;
  const car=edition?.car;
  const compare=car?[home,edition.currentHome].map(h=>{
    const m=evaluatePlan(plan,h,car);
    return `<div class="th-budget-row"><div class="plan-line"><span>${h.name} · after expenses</span><b>${exact(m.cashSurplus)} / mo</b></div><small>After savings target ${exact(m.margin)} / mo</small></div>`;
  }).join(''):'';
  return `<figure class="th-rent"><figcaption><span class="mini-kicker">MONTHLY CASH · ${b?'WORKING ESTIMATE':'ILLUSTRATION'}</span><h3>Protect the apartment first.</h3></figcaption>
    <p>${exact(rent)} in housing costs uses ${(100*rent/takeHome).toFixed(1)}% of ${dollars(takeHome)} in estimated take-home. That leaves <b>${exact(takeHome-rent)}</b> for the vehicle, living expenses and savings.</p>
    <div class="th-rent-bar" aria-hidden="true"><i style="width:${Math.min(100,100*rent/takeHome)}%"></i></div>
    <p class="th-foot">${b?`${home.name} · ${dollars(home.rent)} base lease split equally, plus your parking and share of utilities and building fees. Deposit unquoted.`:'Illustrative shared lease and starting pay.'} ${source(b?'#shared-luxury':'#lifestyle','See housing costs')}</p>
    ${car?`<h4>Left after monthly expenses with the ${car.name}</h4>${compare}<p class="th-foot">Both homes use identical vehicle and living expenses. Main figures subtract expenses and headroom. Smaller figures also subtract the cash savings target after the 401(k) credit. ${source('#lifestyle','Edit the comparison')}</p>`:''}</figure>`;
}
export function mountConclusion(root){
  const plan=b?baselinePlan(b):{...initialPlan};
  const home=edition?.home || housing.find(h=>h.id===plan.home);
  root.innerHTML=`<header class="section-heading"><div><span class="section-kicker">CLOSING THESIS · 10 DEC 2026</span><h2>${edition?.title || 'Buy the upside you can afford.'}</h2>
    <p class="section-deck">${edition?.lede || 'Favor the role that gives you ownership of a measurable technical result. Give private equity a place in the wealth case only after recurring cash covers the life you want to protect.'}</p></div></header>
    <p class="th-meta">AI-authored assessment · ${b?'Owner-reported terms and public evidence':'Illustrative baseline and public evidence'}</p>
    ${marketEvidence()}${careerEvidence()}
    <div class="th-block"><span class="mini-kicker">${b?'OWNER-REPORTED BASELINE':'ILLUSTRATIVE BASELINE'}</span><h3>The price of taking the equity risk</h3>
    <p>${b?`${edition.alternativeName} pays an estimated ${dollars(plan.alternative)} in year one and ${dollars(plan.alternativeLater)} in later years. ${edition.startupName} starts at ${dollars(plan.income)} base plus a one-time ${dollars(plan.bonus)} signing payment, leaving a first-year gross liquid-pay gap of <b>${dollars(plan.alternative-plan.income-plan.bonus)}</b>. The chart keeps Straiker at signed base by default; the assumptions popover lets you compare an explicitly illustrative $${edition.baseline.promotedBase.toLocaleString('en-US')} recalibration after three or six months.`:`The example compares ${dollars(plan.alternative)} of annual liquid pay with ${dollars(plan.income)} on the startup path. The scenarios carry both figures forward four years.`}</p>
    ${wealthFigure(plan,home)}
    <details><summary>Grant assumptions and promotion evidence</summary><p>${b?`The signed offer letter lists ${edition.offer.signedOptions.toLocaleString('en-US')} options subject to board approval. This comparison uses your requested ${b.options.toLocaleString('en-US')}-option upsize scenario at the editable ${exact(b.unitStrike)} strike and ${(b.shares/1e6)}M share count. With ${plan.dilution}% future dilution, the fully vested modeled stake is ${(plan.options/plan.shares*100*(1-plan.dilution/100)).toFixed(3)}%. The offer explorer shows a $${edition.offer.currentMillions}M current preferred-price benchmark and a projected ${edition.offer.roundTiming} round at $${edition.offer.premoneyMillions}M pre-money plus $${edition.offer.investmentMillions}M new investment, or $${edition.offer.postmoneyMillions}M post-money. That round is a scenario rather than a completed financing or company-reported valuation. Public company materials confirm the reported Series A amount and total funding, without stating a valuation. The sale values are hypothetical. ${edition.promotion}`:`The example uses ${(plan.options/plan.shares*100).toFixed(3)}% initial ownership, ${plan.dilution}% future dilution, full vesting and ${dollars(plan.unitStrike*plan.options)} of exercise cost. All sale values are hypothetical.`}</p></details></div>
    ${rentFigure(plan,home)}
    <aside class="th-live"><span class="mini-kicker">YOUR CURRENT PLANNER SETTINGS · RECALCULATED LOCALLY</span><h3>Does this scenario support the move?</h3>
      <p data-live-budget></p><p data-live-equity></p><p data-live-career></p>
      <div class="th-links">${source('#lifestyle',`Edit budget ${externalIcon}`)} · ${source('#equity-upside',`Open equity upside ${externalIcon}`)} · ${source('#career-decision-lab',`Review career priorities ${externalIcon}`)}${b?' · <button type="button" data-baseline>Load working pay, grant and housing assumptions</button>':''}</div>
    </aside>
    <div class="th-final"><span class="mini-kicker">WHAT WOULD CHANGE THE CALL?</span><h3>Make the first 90 days count.</h3><p>${edition?.reversal || 'Favor the liquid-pay path if recurring cash falls short or the startup role lacks access to model outcomes. Revisit the choice when written scope, recurring pay or repeat customer demand changes.'}</p>
    ${edition?.decisionPlan?`<section class="th-decision-plan" aria-label="Recommended career decision plan"><p>${edition.decisionPlan.recommendation}</p><ol>${edition.decisionPlan.milestones.map(m=>`<li><b>${escapeHtml(m.when)}</b><span>${escapeHtml(m.action)}</span></li>`).join('')}</ol><p class="th-foot">${escapeHtml(edition.decisionPlan.compensationContext)}</p></section>`:`<p>In month one, secure a workload, a baseline and a decision-maker who will use the result. By day 90, demonstrate one reproducible improvement with a quality guardrail. At six months, check whether a second team or customer adopted it and whether the compensation review actually happened. That gives the career move a payoff you can document even if the equity takes years to resolve.</p>`} <p>${source('#failure-atlas','Production failure atlas')} · ${course}</p></div>`;
  root.querySelector('[data-baseline]')?.addEventListener('click',()=>{
    document.dispatchEvent(new Event('atlas:baseline'));location.hash='lifestyle';
  });
  const career=root.querySelector('[data-live-career]');
  // The decision lab mounts later and can replace its subtree when reset.
  queueMicrotask(()=>{
    const lab=document.getElementById('career-decision-lab');
    if(!lab)return;
    const refresh=()=>{
      const result=lab.querySelector('.decision-action b, .decision-result-state b');
      career.textContent=result?'Career review · '+result.textContent.replace(/^Decision status · /,''):'';
    };
    refresh();new MutationObserver(refresh).observe(lab,{childList:true,subtree:true,characterData:true});
  });
  return ({plan:s,metrics:m,homeName,carName})=>{
    root.querySelector('[data-live-budget]').textContent=`${homeName} with ${carName} leaves ${signed(m.cashSurplus)} per month after expenses and headroom, then ${signed(m.margin)} after the savings target. ${m.margin<0?'The savings target is not fully covered by this budget. Check the upfront cash requirement of '+dollars(m.upFront)+'.':'The entered budget and savings target clear. Check omitted expenses and the upfront cash requirement of '+dollars(m.upFront)+'.'}`;
    const hurdle=m.grossGap<=0?'Startup liquid pay already covers the comparison.':Number.isFinite(m.breakEven)?'The break-even distributable sale is '+billions(m.breakEven)+'.':'With zero vested ownership, a sale cannot close this pay gap.';
    root.querySelector('[data-live-equity]').textContent=`Over ${s.years} year${s.years===1?'':'s'}, ${s.liquidity==='round'?'a financing yields zero cash proceeds':'the selected sale yields '+dollars(m.afterTax)+' after exercise and modeled tax'}. The startup path finishes ${dollars(Math.abs(m.advantage))} ${m.advantage<0?'behind':m.advantage>0?'ahead of':'away from'} the alternative in gross cash. ${hurdle}`;
  };
}
