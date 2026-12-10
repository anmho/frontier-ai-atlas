import { csvParseRows } from 'd3-dsv';
import eventText from '../public/data/funding-events.csv?raw';
import benchmarkText from '../public/data/funding-benchmarks.csv?raw';
import './funding.css';

function records(text) {
  const [fields, ...rows] = csvParseRows(text);
  return rows.map(row => Object.fromEntries(fields.map((field, i) => [field, row[i]])));
}
const events = records(eventText);
const benchmarks = records(benchmarkText);
const companies = [...new Set(events.map(row => row.company))];
const outcomes = new Map(events.filter(row => ['IPO', 'Acquisition', 'Wind-down'].includes(row.event)).map(row => [row.company, row]));
const financialStudy = 'https://www.gsb.stanford.edu/faculty-research/publications/squaring-venture-capital-valuations-reality';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const money = v => v === '' ? '—' : Number(v) >= 1000 ? '$' + (Number(v)/1000).toLocaleString('en-US',{maximumFractionDigits:3}) + 'B' : '$' + Number(v).toLocaleString('en-US',{maximumFractionDigits:3}) + 'M';
const options = xs => xs.map(x => '<option>' + esc(x) + '</option>').join('');
const source = (url, label) => '<a href="' + esc(url) + '">' + esc(label) + '</a>';
const cash = (r, field) => r[field] !== '' ? money(r[field]) : field === 'round_usd_m' && r.round_lower_bound_usd_m ? '>' + money(r.round_lower_bound_usd_m) : field === 'valuation_usd_m' && r.valuation_lower_bound_usd_m ? '>' + money(r.valuation_lower_bound_usd_m) : field === 'reported_total_raised_usd_m' && r.total_lower_bound_usd_m ? '>' + money(r.total_lower_bound_usd_m) : '—';
const formatPercent = value => Number(value).toLocaleString('en-US', {maximumFractionDigits:1}) + '%';
export const fundingSearchEntries = companies.map(company => ({title:company + ' funding history',section:'funding',desc:'Financing rounds, investors, valuation and observed outcome'}));

function acquisitionFigure() {
  const comparisons = events.filter(r => r.event === 'Acquisition').map(exit => {
    const round = events.filter(r => r.company === exit.company && r.event === 'Funding' && r.valuation_usd_m).at(-1);
    return round && {exit, round, multiple: Number(exit.exit_value_usd_m) / Number(round.valuation_usd_m)};
  }).filter(Boolean).sort((a,b) => a.multiple - b.multiple);
  const scale = Math.ceil(Math.max(1,...comparisons.map(r => r.multiple)));
  return `<figure class="fund-pairs"><h3>What four security buyers paid</h3>
  <p>Each bar starts at zero. The vertical line marks the last financing valuation at 1×. The figures use the acquisition-date consideration in each buyer’s filing.</p>
  ${comparisons.map(({exit,round,multiple}) => `<div class="fund-pair"><div><strong>${esc(exit.company)}</strong><small>${money(round.valuation_usd_m)} mark → ${money(exit.exit_value_usd_m)} sale</small></div>
  <span class="fund-track" aria-hidden="true" style="--fill:${100*multiple/scale}%;--reference:${100/scale}%"></span>
  <b>${multiple.toFixed(2)}×</b><span>${source(round.additional_source_url && round.company==='Protect AI' ? round.additional_source_url : round.source_url,'Round')} · ${source(exit.source_url,'Sale')}</span></div>`).join('')}
  <figcaption>These are selected cases. Early holders can gain even when a buyer pays less than the last investor’s mark. Each employee’s strike, dilution and place in the payout order determine their proceeds.</figcaption></figure>`;
}

export function mountFunding(root) {
  const get = selector => root.querySelector(selector);
  const csvPath = import.meta.env.BASE_URL + 'data/funding-';
  const down = benchmarks.find(row => row.metric === 'Down rounds' && row.sample.startsWith('Cooley') && row.period === 'Q2 2026');
  const acquisitions = benchmarks.filter(row => row.sample.startsWith('Morningstar'));
  const funnel = benchmarks.filter(row => row.metric === 'Reached round');
  const cohortSource = funnel[0].source_url;
  root.innerHTML = `
    <div class="section-heading"><div><span class="section-kicker">VENTURE RESEARCH · DECEMBER 9, 2026</span><h2>From funding round <em>to exit.</em></h2>
    <p class="section-deck">Follow the cash invested, the price implied by each financing, and what a buyer ultimately paid. Explore the <a href="#lifestyle" data-planner-view="equity">equity scenario sliders</a> to compare employee proceeds with the liquid pay gap.</p></div></div>
    <div class="fund-stats">
      <article><h3>${formatPercent(down.value)}</h3><strong>Financings priced down</strong><p>Cooley’s classified deals in Q2 2026, up from 10.9% in Q1. A firm can also sell, close or continue operating without raising another round. ${source(down.source_url,'Cooley report')}</p></article>
      ${acquisitions.slice(0,2).map((r,i)=>`<article><h3>${r.numerator}<small> / ${r.denominator}</small></h3><strong>${i?'Sold below half the last mark':'Sold below the last mark'}</strong><p>${formatPercent(r.value)} of the Q3 2026 unicorn acquisitions with comparable prices in Morningstar’s Exhibit 11. ${i?'Three sold below one quarter of the mark.':'IPOs and reverse mergers are excluded.'} ${source(r.source_url,'Exhibit 11')}</p></article>`).join('')}
    </div>
    <div class="fund-grid">
      <figure><h3>Who gets to raise again?</h3><p>1,119 US tech companies first raised seed funding in 2008–2010. Each bar keeps that starting group as its denominator.</p>
        ${funnel.map(r=>`<div class="fund-bar"><span>${esc(r.stage)}</span><i aria-hidden="true" style="--share:${Number(r.value)}%"></i><strong>${r.numerator} <small>· ${formatPercent(r.value)}</small></strong></div>`).join('')}
        <figcaption>Round numbers follow the financing sequence. Extensions can break the correspondence with Series A, B or C. By August 2018, 30% had an IPO or acquisition. The sale prices and common payouts are unknown for that aggregate. ${source(cohortSource,'CB Insights cohort')}</figcaption></figure>
      <figure><h3>What a round buys</h3><p>Q2 2026 medians across companies raising at each stage on Carta.</p><div class="fund-scroll"><table><thead><tr><th>Stage</th><th>Raised</th><th>Post-money</th><th>Dilution</th></tr></thead><tbody>${['Seed','Series A','Series B'].map(stage=>{
        const rows=benchmarks.filter(r=>r.sample.startsWith('Carta') && r.stage===stage);
        const value=key=>rows.find(r=>r.metric===key).value;
        return `<tr><th>${stage}</th><td>${money(value('Median round size'))}</td><td>${money(value('Median post-money valuation'))}</td><td>${formatPercent(value('Median dilution'))}</td></tr>`;
      }).join('')}</tbody></table></div><figcaption>The Series B median describes companies that raised a B. Applying these cross-sectional medians in sequence overstates what a typical seed employee can expect. Each column has its own median. ${source('https://carta.com/learn/startups/fundraising/series-a/','Carta benchmarks')}</figcaption></figure>
    </div>
    ${acquisitionFigure()}
    <h3>Follow one company</h3><label class="fund-picker">Company history <select data-company>${options(companies)}</select></label>
    <div data-history aria-live="polite"></div>
    <h3>Funding and outcome dataset</h3><p>${events.length} dated records across ${companies.length} selected companies. A blank means the cited record supplies no verified figure for that field. Companies with no observed exit stay in the directory.</p>
    <div class="fund-filters"><label>Company or investor<input type="search" data-query placeholder="e.g. Lightspeed"></label><label>Round or stage<select data-stage><option value="">All stages</option>${options([...new Set(events.map(r=>r.stage).filter(Boolean))].sort())}</select></label>
    <label>Event<select data-kind><option value="">All events</option>${options([...new Set(events.map(r=>r.event))].sort())}</select></label><a download href="${csvPath}events.csv">Download all events (CSV)</a></div>
    <p data-count role="status"></p><div class="fund-scroll fund-directory" tabindex="0" role="region" aria-label="Funding events and linked outcomes"><table><thead><tr><th>Company / date</th><th>Event</th><th>Round raised</th><th>Financing or tender mark</th><th>Reported cumulative funding</th><th>Observed outcome</th><th>Evidence</th></tr></thead><tbody data-rows></tbody></table></div>
    <details class="fund-details"><summary>Down rounds by stage and period</summary><p>Stage groupings come from each provider. A price-per-share down round compares split-adjusted issue prices. A lower post-money headline can also reflect the amount issued or a change in capitalization.</p>
    <div class="fund-scroll"><table><thead><tr><th>Source</th><th>Period</th><th>Stages</th><th>Down rounds</th></tr></thead><tbody>${benchmarks.filter(r=>r.metric==='Down rounds').map(r=>`<tr><th>${source(r.source_url,r.sample)}</th><td>${r.period}</td><td>${r.stage}</td><td>${formatPercent(r.value)}</td></tr>`).join('')}</tbody></table></div></details>
    <details class="fund-details"><summary>How to interpret an acquisition discount</summary><p>Divide acquisition value by the last primary-round equity mark. A ratio of 0.45× means a sale 55% below that mark. Check the buyer’s filing for cash, stock, debt treatment, earn-outs and employment-linked awards. The directory favors closing consideration. A tender, a signed deal that falls through, and the cash raised in an IPO each have separate event types.</p>
    <p>The nine comparable acquisitions describe one quarter of unicorn exits. They omit undisclosed pairs, companies that remained private and earlier-stage firms. For a defined universe of N acquisitions with B confirmed discounts and U unknown prices, the possible share ranges from B/N to (B + U)/N. The complete-case rate is B/(N − U). The total number of acquisitions with missing pairs is needed to apply those bounds to a broader population.</p>
    <p>The company histories were selected to illustrate financing paths and security-market peers. They supply examples of mechanisms. The cohort and market estimates come from independently defined source populations. ${source(acquisitions[0].source_url,'Morningstar methodology and exhibit')}</p></details>
    <h3>What reaches common shareholders?</h3><p>A $100M primary investment for 10% fully diluted implies $1B post-money and $900M pre-money. A secondary purchase sends cash to a selling holder. A small transaction can establish a genuine price for preferred shares while leaving the value of common uncertain.</p>
    <div class="fund-water"><label>Distributable equity at sale <select data-sale>${[50,100,500,1000,2000].map(v=>`<option value="${v}">${money(v)}</option>`).join('')}</select></label><output data-water aria-live="polite"></output><p>Hypothetical one-round cap table. Preferred owns 10% as converted and can take its $100M preference or convert to common. Existing common owns the other 90%. Sale values are after debt and fees. Additional senior classes, participating preferred and exercise costs change employee proceeds.</p></div>
    <p>Gornall and Strebulaev modeled 135 US unicorns using the rights in their legal filings. Reported post-money values averaged 48% above modeled company fair value. This historical model estimate cannot set the discount on an individual grant. A recent transaction in common with comparable rights and broad employee eligibility gives more direct evidence. The size of the stake alone tells us nothing about the investors’ intent. ${source(financialStudy,'Journal of Financial Economics study')}</p>
    <p><a download href="${csvPath}benchmarks.csv">Download cohort, financing and exit benchmarks (CSV)</a></p>`;
  const history = get('[data-company]');
  history.value = 'Noname Security';
  function renderHistory() {
    const rows = events.filter(r => r.company === history.value);
    const result = outcomes.get(history.value);
    const last = rows.filter(r => r.event === 'Funding' && r.valuation_usd_m).at(-1);
    let comparison = '';
    if (result?.event === 'Acquisition' && last) {
      const ratio = Number(result.exit_value_usd_m)/Number(last.valuation_usd_m);
      comparison = `<p class="fund-comparison"><strong>${ratio.toFixed(2)}×</strong> closing consideration relative to the ${esc(last.stage)} mark. ${formatPercent(Math.abs(ratio-1)*100)} ${ratio>=1?'above':'below'} that financing valuation.</p>`;
    }
    get('[data-history]').innerHTML = comparison + '<ol class="fund-timeline">' + rows.map(r=>`<li><time>${esc(r.date)}</time><b>${esc(r.stage || r.event)}</b><span>${r.event === 'Funding' ? cash(r,'round_usd_m')+' raised' : r.exit_value_usd_m ? money(r.exit_value_usd_m)+' equity value' : esc(r.event)}</span>${cash(r,'valuation_usd_m')!=='—' ? '<small>'+cash(r,'valuation_usd_m')+' mark</small>':''}${r.notes ? '<small>'+esc(r.notes)+'</small>':''}${source(r.source_url,'Source')}</li>`).join('')+'</ol>';
  }
  function filter() {
    const query = get('[data-query]').value.trim().toLowerCase();
    const rows = events.filter(r=>(r.company+' '+r.named_investors_or_buyer).toLowerCase().includes(query) && (!get('[data-stage]').value || r.stage===get('[data-stage]').value) && (!get('[data-kind]').value || r.event===get('[data-kind]').value));
    get('[data-count]').textContent = rows.length + ' of ' + events.length + ' records';
    get('[data-rows]').innerHTML = rows.map(r=>{
      const outcome=outcomes.get(r.company);
      return `<tr><th scope="row">${esc(r.company)}<small>${esc(r.date)}</small></th><td>${esc(r.stage||r.event)}<small>${esc(r.named_investors_or_buyer)}</small></td><td>${cash(r,'round_usd_m')}</td><td>${cash(r,'valuation_usd_m')}</td><td>${cash(r,'reported_total_raised_usd_m')}</td><td>${outcome?esc(outcome.event)+' '+(outcome.exit_value_usd_m?money(outcome.exit_value_usd_m):''):'No exit recorded'}</td><td>${source(r.source_url,'Record')}${r.additional_source_url?' · '+source(r.additional_source_url,'Detail'):''}${r.notes?'<small>'+esc(r.notes)+'</small>':''}</td></tr>`;
    }).join('') || '<tr><td colspan="7">No records match these filters.</td></tr>';
  }
  function waterfall() {
    const sale=Number(get('[data-sale]').value);
    const preferred=Math.min(sale,Math.max(100,sale*.1));
    get('[data-water]').textContent = money(preferred)+' to the investor · '+money(sale-preferred)+' to existing common holders';
  }
  history.addEventListener('change',renderHistory);
  for (const key of ['stage','kind']) get('[data-'+key+']').addEventListener('change',filter);
  get('[data-query]').addEventListener('input',filter);
  get('[data-sale]').value='500';
  get('[data-sale]').addEventListener('change',waterfall);
  renderHistory(); filter(); waterfall();
}
