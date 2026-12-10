import {housing,transport,initialPlan,evaluatePlan,housingCost,baselinePlan,exitScenarios} from './data/lifestyle.js';
import './lifestyle.css';

const usd = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const exactUSD = n => n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2});
const compact = n => Math.abs(n)>=1e9 ? '$'+(n/1e9).toLocaleString('en-US',{maximumFractionDigits:2})+'B' : Math.abs(n)>=1e6 ? '$'+(n/1e6).toLocaleString('en-US',{maximumFractionDigits:2})+'M' : usd(n);
const signed = n => (Math.round(n)>0?'+':'')+usd(n);
const field = (id,label,max,step,unit,min=0) => ({id,label,max,step,unit,min});
const payFields=[
  field('income','Startup liquid pay per year',1000000,1000,'$'),
  field('alternative','Alternative liquid pay per year',1000000,1000,'$'),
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
  field('reference','Reference valuation',10000,1,'$M',1),field('multiple','Value relative to the reference',30,.001,'×'),
  field('dilution','Future ownership dilution',99,1,'%'),field('vest','Grant vested by comparison date',100,1,'%'),
  field('preference','Preference haircut on common proceeds',99,1,'%'),field('equityTax','Illustrative effective tax on option gain',95,1,'%')
];
const terms=[
  field('options','Options in the grant',1000000,1,'options'),field('shares','Fully diluted shares at grant',1000000000,1,'shares',1),field('unitStrike','Strike per option',1000,.01,'$'),
  field('years','Comparison horizon',15,1,'yr',1),field('bonus','Startup signing cash',250000,500,'$'),
  field('raise','Hypothetical annual startup raise',400000,1000,'$'),field('raiseMonth','Months before raise takes effect',180,1,'mo')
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
export function mountLifestyle(root,onUpdate) {
  const presets=housing.map(h=>({fees:0,parking:0,...h})).map(h=>h.id==='sharedLuxury' ? {...h,...__ATLAS_EDITION__?.home} : h);
  const edition=__ATLAS_EDITION__;
  if(edition){
    const luxury=presets.splice(presets.findIndex(h=>h.id==='sharedLuxury'),1)[0];
    presets.unshift(luxury,edition.currentHome);
  }
  const carPresets=transport.map(car=>car.id==='sedan' && edition?{...car,...edition.car}:car);
  const defaults=edition?baselinePlan(edition.baseline):initialPlan;
  const homes=structuredClone(presets),cars=structuredClone(carPresets),s={...defaults};
  const itemFields=(defaults.items || []).map((x,i)=>field('expense'+i,x.label,10000,1,'$'));
  const expenses=edition?[...itemFields,...livingFields.filter(x=>!['essentials','annual'].includes(x.id)).map(x=>x.id==='savings'?{...x,label:'Total savings target including 401(k) · %'}:x)]:livingFields;
  const activeHome=()=>homes.find(x=>x.id===s.home),activeCar=()=>cars.find(x=>x.id===s.vehicle);
  const $=selector=>root.querySelector(selector);
  root.innerHTML=`<div class="section-heading"><div><span class="section-kicker">CAREER FINANCE · SCENARIO PLANNER</span><h2>Equity &amp; <em>everyday life.</em></h2>
  <p class="section-deck">Price the life you want to keep, then see how large a startup exit would need to be to cover the pay you give up.</p></div></div>
  <div class="plan-tools" id="equity-upside" style="scroll-margin-top:85px"><nav aria-label="Scenario views"><button type="button" data-view="budget" aria-pressed="true">Lifestyle budget</button><button type="button" data-view="equity" aria-pressed="false">Equity upside</button></nav><button type="button" data-reset>${edition?'Reset to working baseline':'Reset example'}</button></div>
  <p class="plan-caption">${edition?'Monthly inputs from the repository’s M340i + Chorus preset, with your selected apartment. The hosted lifestyle model adds expense headroom and credits your employee 401(k) toward the savings target.':'Illustrative USD amounts unless a listing is cited.'} Edit any slider or type a value. Your inputs stay in this tab until reload.</p>
  <div class="plan-mobile-summary" aria-live="polite" aria-atomic="true"><span data-mobile-label></span><strong data-mobile-value></strong></div>
  <div data-pane="budget" class="plan-layout"><div class="plan-editor">
    ${choices(homes,'home','Where would you live?',s.home)}
    <p class="plan-listing" data-listing hidden></p>
    ${detail('Housing costs','<div data-home-fields></div>',true)}
    ${choices(cars,'vehicle','How would you get around?',s.vehicle)}
    ${detail('Transport costs','<div data-car-fields></div>')}
    ${edition?detail('Source assumptions and one-time costs','<p>'+edition.budgetNote+'</p><p>'+edition.otherNote+'</p><p><a href="https://anmho.github.io/financial-configurator/">Hosted lifestyle model</a> · <a href="https://github.com/anmho/financial-configurator/blob/272ba96ae877d14d9d229f70ce8227b74fe2cdd1/index.html">Itemized source preset</a> · <a href="https://anmho.github.io/sf-luxury-2b2b-ranking/">Building fee and parking research</a></p>'):''}
    ${detail('Living expenses & savings',controls(expenses,'plan',s))}
    </div><aside class="plan-receipt" aria-label="Monthly budget">
    <span class="plan-overline">MONTHLY BUDGET · STARTUP PATH</span><h3>Left after the savings target</h3>
    <strong class="plan-total" data-read="margin"></strong><p data-read="budgetNote"></p>
    <div class="plan-ribbon" aria-hidden="true"><i></i><i></i><i></i></div>
    ${line('Housing including parking & fees','homeCost')}${line('Vehicle including fuel','carCost')}${edition?itemFields.map(x=>line(x.label,x.id)).join(''):line('Living expenses & annual allowances','other')}${line('Listed monthly spending','recurring')}${line('Expense headroom','headroom')}${line('Spending with headroom','spending')}${line('Cash left after all-in costs','cashSurplus')}${line('Additional cash savings target','target')}${line('Take-home pay','netPay')}
    <hr>${line('Alternative monthly margin','alternativeMargin')}${line('Take-home needed / month','requiredNet')}${line('Upfront cash needed','upFront')}${line('Purchases covered by annual allowances','covered')}${line('Year 1 listed cash outlay','yearOneListed')}${line('Year 1 balance after target','firstYear')}
    </aside></div>
  <div data-pane="equity" class="plan-layout" hidden><div class="plan-editor"><h3>Set an outcome</h3>
    <div class="plan-presets"><span>Value multiple</span>${exitScenarios.map(x=>`<button type="button" data-multiple="${x.multiple}">${x.label} · ${x.multiple}×</button>`).join('')}</div>
    <div class="plan-fields">${controls(equityFields,'plan',s)}</div>
    <label class="plan-event">At the comparison date <select data-event><option value="sale">Cash sale at modeled value</option><option value="round">Private financing only</option></select></label>
    ${detail('Grant, horizon & promotion',controls(terms,'plan',s),true)}</div>
    <aside class="plan-receipt" aria-label="Equity comparison"><span class="plan-overline">OPTION GRANT · AFTER EXERCISE AND TAX</span><h3>Net option proceeds</h3><strong class="plan-total" data-read="afterTax"></strong><p data-read="equityNote"></p>
    <figure class="plan-plot"><figcaption>Gross cash gap and option proceeds</figcaption><div><span>Pay gap</span><i data-bar="gap"></i></div><div><span>Options</span><i data-bar="options"></i></div></figure>
    <p class="plan-equation">Net sale proceeds = vested options × max(0, common price per share − strike) × (1 − effective tax rate).</p>
    ${line('Cash pay forgone','grossGap')}${line('Modeled company value','modeledValue')}${line('Diluted, vested ownership','share')}${line('Modeled common price per share','perShare')}${line('Vested exercise cost','exercise')}${line('Modeled option spread','spread')}${line('Sale proceeds before tax','payout')}${line('Gross advantage over liquid pay','advantage')}
    <hr>${line('Break-even sale vs. gross pay gap','breakEven')}</aside></div>
  ${detail('Income assumptions · both views',controls(edition?[...payFields.slice(0,2),field('retirement','Annual employee 401(k)',50000,1,'$')]:payFields,'plan',s),true)}
  <details class="plan-details"><summary>Model and source notes</summary><div class="plan-notes"><p>Housing uses your selected share of the lease and utilities. The deposit affects first-year cash only. Vehicle financing uses the entered monthly payment where available, or amortizes the entered balance over its term. Include purchase taxes and fees in the amount paid or financed. Enter each annual allowance or one-time purchase once. The spending buffer applies to recurring expenses. The savings target is a share of take-home pay.</p>
  <p>The owner edition uses the configurator’s illustrative California paycheck calculation. The public example uses the entered net percentage. The monthly view uses starting recurring pay. Year one includes signing cash, any raise in effect and scheduled loan payments. Enter annual liquid pay that you expect to vest and receive. Net option proceeds use the effective tax rate entered in Equity upside. The gross pay comparison excludes taxes and investment returns.</p>
  <p>The financial configurator applies dilution and the preference haircut to the sale price per share, subtracts the strike, floors the gain at zero and taxes the vested positive spread. Enter each senior claim once. Vested stake equals original ownership × retained ownership × vested fraction. Cash sale proceeds equal the positive spread after vested exercise cost. Financing-only events have zero realized option proceeds. The break-even sale covers the cumulative gross pay gap at the selected horizon, before tax on both sides. <a href="https://anmho.github.io/financial-configurator/">Financial configurator</a>.</p>
  <p>The sale presets scale the entered reference value. Each is a sensitivity test. Housing is illustrated by layout. The car cutouts depict a G20 four-door M340i and a G82 two-door M4 Competition. Colors are illustrative. Listing details are dated snapshots. Other preset amounts are illustrative.</p>
  <p><a href="#funding">Funding evidence</a> · <a href="https://www.bmwusa.com/vehicles/3-series/3-series-sedan/bmw-3-series-sedan.html/m340i-xdrive-sedan.bmw">BMW 3 Series</a> · <a href="https://www.bmwusa.com/vehicles/m-series/m4-series/m4-series-coupe-2024-g82.html">BMW M4 coupe</a></p></div></details>`;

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
    $('[data-mobile-label]').textContent=budget?'Left each month':'Net option proceeds';
    $('[data-mobile-value]').textContent=$('[data-read="'+(budget?'margin':'afterTax')+'"]').textContent;
  }
  function render(){
    const m=evaluatePlan(s,activeHome(),activeCar());
    const reads={...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,usd(v)])),
      ...Object.fromEntries(itemFields.map(x=>[x.id,exactUSD(s[x.id])])),...Object.fromEntries(['recurring','headroom','cashSurplus','carCost','target','yearOneListed','upFront','covered'].map(k=>[k,exactUSD(Math.round(m[k]*100)/100)])),perShare:exactUSD(Math.round(m.perShare*100)/100),homeCost:exactUSD(m.homeCost),alternativeMargin:signed(m.alternativeMargin),margin:(m.margin>0?'+':'')+exactUSD(Math.round(m.margin*100)/100),spending:exactUSD(Math.round(m.spending*100)/100),firstYear:signed(m.firstYear),advantage:signed(m.advantage),modeledValue:compact(m.modeledValue),
      breakEven:Number.isFinite(m.breakEven)?compact(m.breakEven):'Unreachable',share:(m.share*100).toLocaleString('en-US',{maximumFractionDigits:6})+'%',
      budgetNote:!s.savings && !s.buffer?'Estimated take-home less the entered monthly budget, before any additional savings.':m.margin<0?'Monthly shortfall at your selected savings target.':'Monthly surplus after recurring costs, headroom and your savings target.',
      equityNote:s.liquidity==='sale'?'Conditional on a cash sale at the selected value. The estimated tax applies only to the positive option gain.':'A financing can change the paper mark. Realized option proceeds here are $0.'};
    root.querySelectorAll('[data-read]').forEach(e=>{e.textContent=reads[e.dataset.read]});
    mobileResult();
    for (const h of homes) $('[data-price="'+h.id+'"]').textContent=exactUSD(housingCost(h))+' / mo';
    for (const car of cars) $('[data-price="'+car.id+'"]').textContent=usd(evaluatePlan(s,activeHome(),car).carCost)+' / mo';
    const ribbon=$('.plan-ribbon').children;
    [m.homeCost,m.carCost,m.other].forEach((x,i)=>ribbon[i].style.flexGrow=x);
    const axis=Math.max(1,m.grossGap,m.payout);
    $('[data-bar="gap"]').style.width=Math.max(0,m.grossGap)/axis*100+'%';
    $('[data-bar="options"]').style.width=m.payout/axis*100+'%';
    onUpdate({plan:{...s},metrics:m,homeName:activeHome().name,carName:activeCar().name});
    for(const k of ['margin','advantage']) $('[data-read="'+k+'"]').classList.toggle('negative',m[k]<0);
    root.querySelectorAll('[data-multiple]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.multiple)===s.multiple)));
  }
  function paint(row){
    const [num,range]=row.querySelectorAll('input');
    range.style.setProperty('--progress',(range.value-range.min)/(range.max-range.min)*100+'%');
    range.setAttribute('aria-valuetext',num.value+' '+row.querySelector('small').textContent);
  }
  function sync(){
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
    mobileResult();
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.view){
      showView(b.dataset.view);
      history.replaceState(null,'',b.dataset.view==='equity'?'#equity-upside':'#lifestyle');
    }
    if(b.dataset.multiple){s.multiple=Number(b.dataset.multiple);sync()}
    if(b.hasAttribute('data-reset')){
      Object.assign(s,defaults);homes.forEach((x,i)=>Object.assign(x,presets[i]));cars.forEach((x,i)=>Object.assign(x,carPresets[i]));
      root.querySelectorAll('[data-choice]').forEach(i=>i.checked=i.value===s[i.dataset.choice]);
      $('[data-event]').value=s.liquidity;sync();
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
    if(e.target.hasAttribute('data-event')){s.liquidity=e.target.value;render()}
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
    root.querySelectorAll('[data-choice]').forEach(i=>i.checked=i.value===s[i.dataset.choice]);
    $('[data-event]').value=s.liquidity;showView('budget');sync();
  });
  sync();selectLinkedHome();
  return showView;
}
