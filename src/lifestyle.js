import {housing,transport,initialPlan,evaluatePlan,housingCost,baselinePlan} from './data/lifestyle.js';
import {takeHome} from './data/configurator-tax.js';
import './lifestyle.css';

const usd = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const exactUSD = n => n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2});
const compact = n => Math.abs(n)>=1e9 ? '$'+(n/1e9).toLocaleString('en-US',{maximumFractionDigits:2})+'B' : Math.abs(n)>=1e6 ? '$'+(n/1e6).toLocaleString('en-US',{maximumFractionDigits:2})+'M' : usd(n);
const signed = n => (Math.round(n)>0?'+':'')+usd(n);
const field = (id,label,max,step,unit,min=0) => ({id,label,max,step,unit,min});
const payFields=[
  field('income','Startup liquid pay per year',1000000,1000,'$'),
  field('alternative','Alternative liquid pay · year 1',1000000,1000,'$'),
  field('alternativeLater','Alternative liquid pay · year 2 onward',1000000,1000,'$'),
  field('net','Take-home share after payroll deductions',100,.01,'%',1)
];
const housingFields=[
  field('rent','Monthly lease or room rent',20000,25,'$'),field('utilities','Monthly utilities on that lease',2000,5,'$'),
  field('fees','Monthly building fees on lease',2000,1,'$'),field('parking','Your parking space per month',2000,1,'$'),field('share','Your share of rent, utilities and building fees',100,1,'%'),field('deposit','Your refundable deposit due now',30000,50,'$')
];
const vehicleFields=[
  field('balance','Loan principal after down payment',180000,250,'$'),field('apr','Loan APR',30,.1,'%'),
  field('months','Remaining loan term',96,1,'mo',1),field('upfront','Down payment due now',100000,250,'$'),
  field('running','Insurance, fuel, parking and upkeep / mo',5000,10,'$')
];
const livingFields=[
  field('essentials','Other monthly spending',20000,25,'$'),field('annual','Annual travel, health and leisure budget',100000,100,'$'),
  field('oneOff','Other first-year purchases',100000,100,'$'),field('buffer','Spending headroom',100,1,'%'),
  field('savings','Cash savings target · % of take-home',95,1,'%')
];
const equityFields=[
  field('options','Your number of shares (options)',1000000,1,'shares'),
  field('unitStrike','Assumed exercise price per share',1000,.01,'$'),
  field('dilution','Cumulative dilution to exit',99,1,'%'),field('exitBillions','Company exit valuation',100,.001,'$B')
];
const grantFields=[
  field('shares','Company shares at grant (fully diluted)',1000000000,1,'shares',1),
  field('vest','Grant vested by sale',100,1,'%'),field('preference','Preference haircut',99,1,'%')
];
const terms=[
  field('years','Comparison horizon',15,1,'yr',1),field('bonus','Startup signing cash',250000,500,'$'),
  field('raise','Hypothetical annual startup raise',400000,1000,'$'),field('raiseMonth','Months before raise takes effect',180,1,'mo'),field('exitYear','Illustrative liquidity year',15,1,'yr',1)
];

function controls(fields,group,values) {
  return fields.map(({id,label,max,step,unit,min})=>{
    const key='plan-'+group+'-'+id;
    return `<div class="plan-control" data-group="${group}" data-key="${id}">
      <label for="${key}-value">${label}</label><span class="plan-number"><input id="${key}-value" type="number" min="${min}" max="${max}" step="${unit==='$' ? 0.01 : step}" value="${values[id]}" aria-label="${label} (${unit})"><small>${unit}</small></span>
      <input id="${key}" type="range" min="${min}" max="${max}" step="${unit==='$' ? 0.01 : step}" value="${values[id]}" aria-label="${label} slider (${unit})"></div>`;
  }).join('');
}
function choices(items,key,label,selected) {
  return `<fieldset class="plan-choices plan-${key}-choices"><legend>${label}</legend><div class="plan-choice-grid">${items.map(item=>`<label class="plan-choice" ${item.id==='sharedLuxury'?'id="shared-luxury"':''}><input type="radio" name="plan-${key}" data-choice="${key}" value="${item.id}" ${selected===item.id?'checked':''}>
  <span class="plan-sticker sticker-${item.id}" ${item.id==='sharedLuxury' && __ATLAS_EDITION__?'style="background-image:url('+import.meta.env.BASE_URL+'assets/owner-home.webp)"':''} aria-hidden="true"></span><strong>${item.name}</strong><small>${item.hint}</small><b class="plan-choice-price" data-price="${item.id}"></b></label>`).join('')}</div></fieldset>`;
}
const line=(label,key)=>`<div class="plan-line"><span>${label}</span><b data-read="${key}"></b></div>`;
const detail=(title,body,open=false)=>`<details class="plan-details" ${open?'open':''}><summary>${title}</summary><div class="plan-fields">${body}</div></details>`;
function renderPayTimeline(years,paperGrant,mode,labels,promotionNote) {
  const annualRows=years.map(y=>({...y,combined:y.startup+y.paper}));
  const rows=[...annualRows,{
    year:`${years.length}-year total`,
    startup:annualRows.reduce((sum,y)=>sum+y.startup,0),
    snap:annualRows.reduce((sum,y)=>sum+y.snap,0),
    paper:annualRows.reduce((sum,y)=>sum+y.paper,0),
    combined:annualRows.reduce((sum,y)=>sum+y.combined,0),
    total:true
  }];
  const annualMax=Math.max(1,...annualRows.flatMap(y=>[y.snap,y.startup,y.combined]));
  const totalMax=Math.max(1,...rows.filter(y=>y.total).flatMap(y=>[y.snap,y.startup,y.combined]));
  const method=paperGrant.offer
    ? `The financing and preferred-price inputs are modeled scenarios, not a completed or announced valuation. Bars use the selected ${compact(paperGrant.exitValue)} exit scenario and ${paperGrant.dilution}% cumulative dilution. Option value is divided evenly across ${years.length} years and is net of exercise cost; ${mode==='afterTax'?'it also deducts modeled sale tax.':'sale tax is not deducted.'} Option value is not cash or a promised payout.`
    : `Bars use the selected ${compact(paperGrant.exitValue)} exit scenario and ${paperGrant.dilution}% cumulative dilution. Option value is after exercise cost, divided evenly across ${years.length} years${mode==='afterTax'?' and after modeled sale tax':''}. It is a scenario value, not annual cash compensation or a promised payout.`;
  return `<div class="pay-timeline-legend"><span><i class="startup"></i>${labels.startup} · ${mode==='afterTax'?'take-home':'gross liquid pay'}</span><span><i class="snap"></i>${labels.alternative} · ${mode==='afterTax'?'take-home':'gross liquid pay'}</span><span><i class="paper"></i>${labels.startup} · liquid + ${mode==='afterTax'?'after-tax option proceeds':'option gain after exercise'}</span></div>${promotionNote?`<p class="timeline-scenario">${promotionNote}</p>`:''}${rows.map(y=>{const scale=y.total?totalMax:annualMax;return `<div class="pay-timeline-row${y.total?' pay-timeline-total':''}"><b class="timeline-year">${y.total?`${years.length}-year total`:`Year ${y.year}`}</b><div class="timeline-bars"><div class="timeline-entry"><span class="timeline-bar startup" style="width:${100*y.startup/scale}%"></span><small class="timeline-value">${usd(y.startup)}</small></div><div class="timeline-entry"><span class="timeline-bar snap" style="width:${100*y.snap/scale}%"></span><small class="timeline-value">${usd(y.snap)}</small></div><div class="timeline-entry"><span class="timeline-bar combined" style="width:${100*y.combined/scale}%"><i style="width:${y.combined?100*y.startup/y.combined:0}%"></i></span><small class="timeline-value">${usd(y.combined)}</small></div>${y.total?'':`<small class="timeline-paper">Includes ${usd(y.paper)} ${mode==='afterTax'?'after-tax option proceeds':'option gain after exercise'} spread evenly</small>`}</div></div>`}).join('')}<p class="timeline-method">${method}</p>`;
}

export function mountLifestyle(root,onUpdate) {
  const presets=housing.map(h=>({fees:0,parking:0,...h})).map(h=>h.id==='sharedLuxury' ? {...h,...__ATLAS_EDITION__?.home} : h);
  const edition=__ATLAS_EDITION__;
  if(edition){
    const luxury=presets.splice(presets.findIndex(h=>h.id==='sharedLuxury'),1)[0];
    presets.unshift(luxury,edition.currentHome);
  }
  const carPresets=transport.map(car=>car.id==='sedan' && edition?{...car,...edition.car,name:edition.car.name||car.name}:car);
  const defaults=edition?{...baselinePlan(edition.baseline),home:edition.selectedHome,vehicle:edition.selectedVehicle}:initialPlan;
  const homes=structuredClone(presets),cars=structuredClone(carPresets),s={...defaults};
  const ownerPayFields=payFields.map(x=>x.id==='alternative'?{...x,label:`${edition?.alternativeName||'Alternative'} liquid pay · year 1`}:x.id==='alternativeLater'?{...x,label:`${edition?.alternativeName||'Alternative'} liquid pay · year 2 onward`}:x.id==='income'?{...x,label:`${edition?.startupName||'Startup'} liquid pay per year`}:x);
  let timelineMode='gross';
  const itemFields=(defaults.items || []).map((x,i)=>field('expense'+i,x.label,10000,1,'$'));
  const expenses=edition?[...itemFields,...livingFields.filter(x=>!['essentials','annual','savings'].includes(x.id))]:livingFields.filter(x=>x.id!=='savings');
  const savingsField={...livingFields.find(x=>x.id==='savings'),label:edition?'Total savings target · % (401(k) counts)':'Cash savings target · % of take-home'};
  const savingsHelp=edition?'Your employee 401(k) counts toward this rate. The amount below is additional cash to save each month.':'This is the share of take-home pay set aside in cash.';
  const activeHome=()=>homes.find(x=>x.id===s.home),activeCar=()=>cars.find(x=>x.id===s.vehicle);
  const $=selector=>root.querySelector(selector);
  root.innerHTML=`<div class="section-heading"><div><span class="section-kicker">CAREER FINANCE · SCENARIO PLANNER</span><h2>Equity &amp; <em>everyday life.</em></h2>
  <p class="section-deck">Price the life you want to keep, then see how large a startup exit would need to be to cover the pay you give up.</p></div></div>
  <div class="plan-tools" id="equity-upside" style="scroll-margin-top:85px"><nav aria-label="Scenario views"><button type="button" data-view="budget" aria-pressed="true">Lifestyle budget</button><button type="button" data-view="equity" aria-pressed="false">Equity upside</button></nav><button type="button" data-reset>${edition?'Reset to working baseline':'Reset example'}</button></div>
  <p class="plan-caption">${edition?.plannerCaption||'Illustrative USD amounts unless a listing is cited.'} Edit any slider or type a value. Your inputs stay in this tab until reload.</p>
  <div class="plan-mobile-summary" aria-live="polite" aria-atomic="true"><span data-mobile-label></span><strong data-mobile-value></strong></div>
  <div data-pane="budget" class="plan-layout"><div class="plan-editor">
    ${choices(homes,'home','Where would you live?',s.home)}
    <p class="plan-listing" data-listing hidden></p>
    ${detail('Housing costs','<div data-home-fields></div>')}
    ${choices(cars,'vehicle','How would you get around?',s.vehicle)}
    ${detail('Transport costs','<div data-car-fields></div>')}
    ${edition?detail('Source assumptions and one-time costs','<p>'+edition.budgetNote+'</p><p>'+edition.otherNote+'</p><p><a href="https://anmho.github.io/financial-configurator/">Hosted lifestyle model</a> · <a href="https://github.com/anmho/financial-configurator/blob/272ba96ae877d14d9d229f70ce8227b74fe2cdd1/index.html">Itemized source preset</a> · <a href="https://anmho.github.io/sf-luxury-2b2b-ranking/">Building fee and parking research</a></p>'):''}
    ${detail('Living expenses & headroom',controls(expenses,'plan',s))}<section class="plan-savings-control" aria-label="Savings target"><div><h3>Savings target</h3><p>${savingsHelp}</p><div class="plan-savings-cash"><span>Additional cash to save each month</span><strong data-read="target"></strong></div></div><div class="plan-fields">${controls([savingsField],'plan',s)}</div></section>
    </div><aside class="plan-receipt" aria-label="Monthly budget">
    <span class="plan-overline">MONTHLY BUDGET · STARTUP PATH</span><h3>Left after monthly expenses</h3>
    <strong class="plan-total" data-read="cashSurplus"></strong><p data-read="budgetNote"></p><div class="plan-after-target"><span>Left after savings target</span><strong data-read="margin"></strong></div>
    <div class="plan-ribbon" aria-hidden="true"><i></i><i></i><i></i></div>
    ${line('Housing including parking & fees','homeCost')}${line('Vehicle including fuel','carCost')}${edition?itemFields.map(x=>line(x.label,x.id)).join(''):line('Living expenses & annual allowances','other')}${line('Listed monthly spending','recurring')}${line('Expense headroom','headroom')}${line('Spending with headroom','spending')}${line('Cash left after all-in costs','cashSurplus')}${line('Additional cash savings target','target')}${line('Take-home pay','netPay')}
    <hr>${line('Alternative monthly margin','alternativeMargin')}${line('Take-home needed / month','requiredNet')}${line('Upfront cash needed','upFront')}${line('Purchases covered by annual allowances','covered')}${line('Year 1 listed cash outlay','yearOneListed')}${line('Year 1 balance after target','firstYear')}
    </aside></div>
  <div data-pane="equity" class="plan-layout plan-equity-layout" hidden><aside class="plan-receipt equity-receipt" aria-label="Equity comparison">
    <figure class="equity-timeline"><figcaption><span class="plan-overline" data-timeline-label>YEAR-BY-YEAR · GROSS USD</span><h3>Three pay paths</h3><p>${edition?.startupName||'Startup'} liquid pay, ${edition?.alternativeName||'alternative employer'} liquid pay, and ${edition?.startupName||'startup'} liquid pay plus option value after exercise cost. The option amount is divided evenly across the selected horizon.</p></figcaption>
    <div class="timeline-mode" role="group" aria-label="Timeline tax view"><button type="button" data-timeline-mode="gross" aria-pressed="true">Gross</button><button type="button" data-timeline-mode="afterTax" aria-pressed="false">After tax</button></div>
    <div class="plan-assumptions-menu">
      <button class="plan-adjust-trigger" type="button" data-assumptions-toggle aria-expanded="false" aria-controls="equity-assumptions"><span>Adjust assumptions</span><small>Regular &amp; advanced</small><i aria-hidden="true"></i></button>
      <div class="plan-assumptions-panel" id="equity-assumptions" data-assumptions-panel hidden>
      <section class="assumption-group" aria-label="Regular assumptions"><h4>Regular</h4>${edition?`<label class="plan-event">Straiker pay progression <select data-promotion-scenario><option value="none">Signed base · no raise assumed</option><option value="month3">Illustrative $${edition.baseline.promotedBase.toLocaleString('en-US')} base after 3 months</option><option value="month6">Illustrative $${edition.baseline.promotedBase.toLocaleString('en-US')} base after 6 months</option><option value="custom">Custom pay change</option></select></label><p class="plan-event-note">A reported peer recalibration within 3 months supports asking for an early review; it does not establish your raise timing or amount.</p>`:''}<div class="plan-fields">${controls(equityFields,'plan',s)}${line('Total exercise cost at selected vesting','exercise')}${controls(edition?[...ownerPayFields.slice(0,3),field('retirement','Annual employee 401(k)',50000,1,'$')]:payFields,'plan',s)}</div></section>
      <details class="plan-details assumption-advanced"><summary>Advanced</summary><div class="plan-fields"><label class="plan-event">Sale tax treatment <select data-treatment><option value="iso">Qualifying ISO sale · long-term capital gain</option><option value="nso">Nonqualified options · exercise and sell together</option><option value="flat">Financial configurator · flat effective rate</option></select></label><div data-flat-tax hidden>${controls([field('equityTax','Effective tax on option gain',95,1,'%')],'plan',s)}</div>${detail('Vesting, company shares & sale terms',controls(grantFields,'plan',s)+'<label class="plan-event">Liquidity event <select data-event><option value="sale">Cash sale</option><option value="round">Private financing only</option></select></label>')}${detail('Pay comparison assumptions',controls(terms,'plan',s))}${detail('Tax and model assumptions','<p data-read="taxNote"></p><p data-read="comparisonNote"></p>')}${detail('Gross comparison',line('Gross advantage over liquid pay','advantage')+line('Break-even sale vs. gross pay gap','breakEven'))}</div></details>
      </div>
    </div>
    <div data-pay-timeline></div></figure>
    <h3>Grant gain at exit</h3>
    <div class="option-gains"><div><span>After exercise · before tax</span><strong data-read="gainBeforeTax"></strong></div><div><span>After exercise · after tax</span><strong data-read="afterTax"></strong></div></div>
    ${line('Company exit valuation','modeledValue')}${line('Exit price per share','perShare')}${line('Exercise cost (subtracted above)','exercise')}${line('Estimated sale tax','saleTax')}
    ${edition?'<p class="offer-strike-note" data-read="offerStrikeNote"></p>':''}
    <p data-read="equityNote"></p><hr>
    <h3>${edition?.alternativeName || 'Alternative'} baseline</h3>
    ${line('Year 1 liquid compensation','alternative')}${line('Year 2 onward liquid compensation','alternativeLater')}${line((edition?.startupName || 'Startup')+' annual starting pay','income')}${line('Gross liquid pay forgone over horizon','grossGap')}${line('After-tax pay forgone over horizon','netPayGap')}${line('Startup advantage after tax','netAdvantage')}
    </aside></div>

  <details class="plan-details"><summary>Model and source notes</summary><div class="plan-notes"><p>Housing uses your selected share of the lease and utilities. The deposit affects first-year cash only. Vehicle financing uses the entered monthly payment where available, or amortizes the entered balance over its term. Include purchase taxes and fees in the amount paid or financed. Enter each annual allowance or one-time purchase once. The spending buffer applies to recurring expenses. The savings target is a share of take-home pay.</p>
  <p>The owner edition uses the configurator’s illustrative California paycheck calculation. The public example uses the entered net percentage. The monthly view uses starting recurring pay. Year one includes signing cash, any raise in effect and scheduled loan payments. Enter annual liquid pay that you expect to vest and receive. The long-term scenario uses 2026 single-filer federal capital-gain brackets, NIIT and California income tax on top of modeled sale-year wages. The NSO scenario uses incremental wage tax including applicable payroll taxes. The flat-rate option reproduces the configurator. Exercise-year AMT, AMT credits, capital losses, other income and QSBS exclusions are outside these estimates. <a href="https://www.irs.gov/publications/p525">IRS option rules</a> · <a href="https://www.irs.gov/pub/irs-drop/rp-25-32.pdf">Federal rates</a> · <a href="https://www.irs.gov/taxtopics/tc559">NIIT</a> · <a href="https://www.ftb.ca.gov/file/personal/income-types/capital-gains-and-losses.html">California gains</a>. The gross pay comparison excludes taxes and investment returns.</p>
  <p>The financial configurator applies dilution and the preference haircut to the sale price per share, subtracts the strike, floors the gain at zero and taxes the vested positive spread. Enter each senior claim once. Vested stake equals original ownership × retained ownership × vested fraction. Unexercised options can expire worthless. Shares already purchased can sell for less than their exercise cost. Financing-only events have zero realized option proceeds. The break-even sale covers the cumulative gross pay gap at the selected horizon, before tax on both sides. <a href="https://anmho.github.io/financial-configurator/">Financial configurator</a>.</p>
  <p>Exit valuation is the assumed company equity value at sale. Housing and vehicle choices are illustrative configurations. Colors are illustrative. Listing details are dated snapshots. Other preset amounts are illustrative.</p>
  <p><a href="#funding">Funding evidence</a></p></div></details>`;

  function refreshChoices(){
    const h=activeHome(), note=$('[data-listing]');
    note.hidden=!h.note;
    note.replaceChildren();
    if(h.note){
      const source=document.createElement('a');
      source.href=h.source;source.textContent='Building leasing map';
      note.append(h.note);if(h.source)note.append(' ',source);
    }
    $('[data-home-fields]').innerHTML=controls(housingFields,'home',activeHome());
    const fields=activeCar().id==='transit'?[field('running','Transit and occasional rides / mo',5000,10,'$')]:activeCar().fixedPayment!=null?[field('fixedPayment','Vehicle quote excluding fuel',10000,.01,'$'),field('running','Fuel in selected vehicle quote / mo',10000,.01,'$'),field('upfront','Vehicle refresh paid upfront, including tax',100000,1,'$')]:vehicleFields;
    $('[data-car-fields]').innerHTML=controls(fields,'car',activeCar());
  }
  function mobileResult(){
    const budget=!$('[data-pane="budget"]').hidden;
    $('[data-mobile-label]').textContent=budget?'Left after expenses':'After-tax grant gain';
    $('[data-mobile-value]').textContent=$('[data-read="'+(budget?'cashSurplus':'afterTax')+'"]').textContent;
  }
  function render(){
    const promotionSelect=$('[data-promotion-scenario]');if(promotionSelect){const raise=(edition.baseline.promotedBase||s.income)-s.income;promotionSelect.value=s.raise===0?'none':s.raise===raise&&s.raiseMonth===3?'month3':s.raise===raise&&s.raiseMonth===6?'month6':'custom'}
    const m=evaluatePlan(s,activeHome(),activeCar());
    const reads={...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,usd(v)])),
      ...Object.fromEntries(itemFields.map(x=>[x.id,exactUSD(s[x.id])])),...Object.fromEntries(['recurring','headroom','cashSurplus','carCost','target','yearOneListed','upFront','covered'].map(k=>[k,exactUSD(Math.round(m[k]*100)/100)])),perShare:exactUSD(Math.round(m.perShare*100)/100),homeCost:exactUSD(m.homeCost),alternativeMargin:signed(m.alternativeMargin),margin:(m.margin>0?'+':'')+exactUSD(Math.round(m.margin*100)/100),spending:exactUSD(Math.round(m.spending*100)/100),firstYear:signed(m.firstYear),advantage:signed(m.advantage),modeledValue:compact(m.modeledValue),
      breakEven:Number.isFinite(m.breakEven)?compact(m.breakEven):'Unreachable',share:(m.share*100).toLocaleString('en-US',{maximumFractionDigits:6})+'%',
      budgetNote:'Monthly take-home after listed expenses and expense headroom. The smaller figure below subtracts your savings target.',
      taxNote:s.treatment==='iso'?'Qualifying ISO scenario for a single California filer. Hold the shares more than one year after exercise and more than two years after grant. Exercise-year AMT and later credits are excluded.':s.treatment==='nso'?'Assumes same-day NSO exercise and sale. The spread is wage income.':'Uses the financial configurator’s editable effective rate.',
      comparisonNote:`Projection over ${s.years} years. ${edition?.alternativeName||"Alternative"} pay is ${usd(s.alternative)} in year 1 and ${usd(s.alternativeLater??s.alternative)} in later years. Includes the startup signing payment of ${usd(s.bonus)} and any entered raise. The illustrative option sale occurs in year ${Math.min(s.years,s.exitYear||4)}. No investment growth is included.`,
      equityNote:s.liquidity==='sale'?'Gain is net of the exercise price. After-tax gain also deducts the estimated sale tax.':'A financing can change the paper mark. Realized option proceeds here are $0.'};
    if(edition?.offer)reads.offerStrikeNote=`Signed offer: ${edition.offer.signedOptions.toLocaleString('en-US')} options recommended to the board. The exercise price is set to common-stock fair market value on the grant date; the offer does not quote a dollar strike. The ${s.options.toLocaleString('en-US')}-option chart is your scenario input.`;
    root.querySelectorAll('[data-read]').forEach(e=>{e.textContent=reads[e.dataset.read]});
    const paperPrice=(s.exitBillions*1e9*(1-s.dilution/100)*(1-s.preference/100))/s.shares;
    const totalPaperValue=Math.max(0,paperPrice-s.unitStrike)*s.options*s.vest/100;
    const optionTimelineValue=timelineMode==='afterTax'?(s.liquidity==='sale'?m.afterTax:0):totalPaperValue;
    const timeline=Array.from({length:s.years},(_,i)=>{
      const months=Math.min(12,Math.max(0,(i+1)*12-s.raiseMonth));
      const snapGross=i===0?s.alternative:(s.alternativeLater??s.alternative);
      const startupGross=s.income+s.raise*months/12+(i===0?s.bonus:0);
      const pay=gross=>timelineMode==='afterTax'?(s.retirement==null?gross*s.net/100:takeHome(gross,{retirement401k:s.retirement})):gross;
      return {year:i+1,snap:pay(snapGross),startup:pay(startupGross),paper:optionTimelineValue/s.years};
    });
    $('[data-timeline-label]').textContent=`YEAR-BY-YEAR · ${timelineMode==='afterTax'?'AFTER TAX':'GROSS'} USD`;
    root.querySelectorAll('[data-timeline-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.timelineMode===timelineMode)));
    const promotionNote=edition?(s.raise>0?`Illustrative pay scenario: $${(s.income+s.raise).toLocaleString('en-US')} base after ${s.raiseMonth} months. This raise is not in the signed offer.`:`Signed-pay baseline: $${s.income.toLocaleString('en-US')} base; no unawarded raise assumed.`):'';
    $('[data-pay-timeline]').innerHTML=renderPayTimeline(timeline,{exitValue:s.exitBillions*1e9,dilution:s.dilution,offer:edition?.offer,options:s.options},timelineMode,{startup:edition?.startupName||'Startup',alternative:edition?.alternativeName||'Alternative'},promotionNote);
    mobileResult();
    for (const h of homes) $('[data-price="'+h.id+'"]').textContent=exactUSD(housingCost(h))+' / mo';
    for (const car of cars) $('[data-price="'+car.id+'"]').textContent=usd(evaluatePlan(s,activeHome(),car).carCost)+' / mo';
    const ribbon=$('.plan-ribbon').children;
    [m.homeCost,m.carCost,m.other].forEach((x,i)=>ribbon[i].style.flexGrow=x);
    onUpdate({plan:{...s},metrics:m,homeName:activeHome().name,carName:activeCar().name});
    for(const k of ['margin','advantage','netAdvantage']) $('[data-read="'+k+'"]').classList.toggle('negative',m[k]<0);
    $('[data-flat-tax]').hidden=s.treatment!=='flat';
  }
  function paint(row){
    const [num,range]=row.querySelectorAll('input');
    range.style.setProperty('--progress',(range.value-range.min)/(range.max-range.min)*100+'%');
    range.setAttribute('aria-valuetext',num.value+' '+row.querySelector('small').textContent);
  }
  function sync(){
    $('[data-treatment]').value=s.treatment;
    const promo=$('[data-promotion-scenario]');if(promo){const delta=(edition.baseline.promotedBase||s.income)-s.income;promo.value=s.raise===0?'none':s.raise===delta&&s.raiseMonth===3?'month3':s.raise===delta&&s.raiseMonth===6?'month6':'custom'}
    refreshChoices();
    root.querySelectorAll('.plan-control').forEach(row=>{
      const v=groupState(row)[row.dataset.key];
      row.querySelectorAll('input').forEach(i=>{i.value=v});
      paint(row);
    });
    render();
  }
  function groupState(row){
    return row.dataset.group==='home'?activeHome():row.dataset.group==='car'?activeCar():s;
  }
  function showView(view){
    root.querySelectorAll('[data-pane]').forEach(e=>e.hidden=e.dataset.pane!==view);
    root.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.view===view)));
    $('.plan-caption').hidden=view==='equity';
    mobileResult();
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-timeline-mode')){timelineMode=b.dataset.timelineMode;render()}
    if(b.hasAttribute('data-assumptions-toggle')){
      const panel=$('[data-assumptions-panel]');
      panel.hidden=!panel.hidden;
      b.setAttribute('aria-expanded',String(!panel.hidden));
    }
    if(b.dataset.view){
      showView(b.dataset.view);
      history.replaceState(null,'',b.dataset.view==='equity'?'#equity-upside':'#lifestyle');
    }
    if(b.hasAttribute('data-reset')){
      Object.assign(s,defaults);homes.forEach((x,i)=>Object.assign(x,presets[i]));cars.forEach((x,i)=>Object.assign(x,carPresets[i]));
      timelineMode='gross';
      root.querySelectorAll('details[open]').forEach(d=>d.open=false);
      $('[data-assumptions-panel]').hidden=true;
      $('[data-assumptions-toggle]').setAttribute('aria-expanded','false');
      root.querySelectorAll('[data-choice]').forEach(i=>i.checked=i.value===s[i.dataset.choice]);
      $('[data-event]').value=s.liquidity;sync();
    }
  });
  document.addEventListener('click',e=>{
    const menu=$('.plan-assumptions-menu');
    if(menu&&!menu.contains(e.target)){
      const panel=$('[data-assumptions-panel]');
      if(!panel.hidden){panel.hidden=true;$('[data-assumptions-toggle]').setAttribute('aria-expanded','false');}
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      const panel=$('[data-assumptions-panel]');
      if(panel&&!panel.hidden){panel.hidden=true;$('[data-assumptions-toggle]').setAttribute('aria-expanded','false');$('[data-assumptions-toggle]').focus();}
    }
  });
  root.addEventListener('input',e=>{
    const row=e.target.closest('.plan-control');
    if(!row)return;
    const n=e.target.valueAsNumber;
    if(!Number.isFinite(n)||!e.target.validity.valid)return;
    groupState(row)[row.dataset.key]=n;
    row.querySelector(e.target.type==='range'?'input[type="number"]':'input[type="range"]').value=n;
    paint(row);render();
  });
  root.addEventListener('focusout',e=>{
    const row=e.target.closest('.plan-control');
    if(row && e.target.type==='number' && (!e.target.validity.valid||e.target.value===''))e.target.value=groupState(row)[row.dataset.key];
  });
  root.addEventListener('change',e=>{
    if(e.target.dataset.choice){s[e.target.dataset.choice]=e.target.value;sync()}
    if(e.target.hasAttribute('data-treatment')){s.treatment=e.target.value;render()}
    if(e.target.hasAttribute('data-event')){s.liquidity=e.target.value;render()}
    if(e.target.hasAttribute('data-promotion-scenario')){
      const base=edition?.baseline.promotedBase||s.income;
      if(e.target.value==='none'){s.raise=0;s.raiseMonth=12}
      if(e.target.value==='month3'){s.raise=base-s.income;s.raiseMonth=3}
      if(e.target.value==='month6'){s.raise=base-s.income;s.raiseMonth=6}
      sync();
    }
  });
  function selectLinkedHome(){
    if(location.hash==='#equity-upside')showView('equity');
    if(location.hash==='#lifestyle')showView('budget');
    if(location.hash==='#shared-luxury'){
      showView('budget');
      const choice=$('[value="sharedLuxury"]');
      choice.checked=true;s.home=choice.value;sync();
    }
  }
  window.addEventListener('hashchange',selectLinkedHome);
  root.ownerDocument.addEventListener('click',e=>{if(e.target.closest('a[href="#shared-luxury"]') && location.hash==='#shared-luxury')selectLinkedHome()});
  document.addEventListener('atlas:baseline',()=>{
    if(!__ATLAS_EDITION__)return;
    Object.assign(s,baselinePlan(__ATLAS_EDITION__.baseline));
    homes.forEach((x,i)=>Object.assign(x,presets[i]));
    cars.forEach((x,i)=>Object.assign(x,carPresets[i]));
    root.querySelectorAll('details[open]').forEach(d=>d.open=false);
      root.querySelectorAll('[data-choice]').forEach(i=>i.checked=i.value===s[i.dataset.choice]);
    $('[data-event]').value=s.liquidity;showView('budget');sync();
  });
  sync();selectLinkedHome();
  return showView;
}
