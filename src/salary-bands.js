import bands from './data/salary-bands.json';
import './salary-bands.css';

const ownerRelevance = __ATLAS_EDITION__?.jobRelevance || null;
const companyEvaluations = __ATLAS_EDITION__?.companyEvaluations || null;
const relevanceFor = row => {
  const embedded=ownerRelevance?.scores?.[row.source]?.combinedSimilarity;
  if (Number.isFinite(embedded)) return embedded;
  const text=[row.role,row.specialization,row.family,row.track].join(' ').toLowerCase();
  return (/(cyber|security|safety|trust|guardrail)/.test(text)?5:0)
    + (/(inference|serving|gpu|kernel|distributed training|training performance|runtime)/.test(text)?4:0)
    + (/(evaluation|eval|reinforcement learning|\brl\b|post-training|research engineer)/.test(text)?3:0)
    + (/(machine learning|\bml\b|applied ai|model engineer|research scientist)/.test(text)?2:0);
};
// Owner ranking reflects the stated target: cyber/model-training first,
// reusable eval/RL work next, then portable inference and systems bridges.
const targetFitFor = row => {
  const text=[row.role,row.specialization,row.family,row.track].join(' ').toLowerCase();
  if (/cybersecurity rl/.test(text)) return 10;
  if (/(cyber safety training|frontier cybersecurity|cyber.*(rl|training)|security.*post-training)/.test(text)) return 9;
  if (/(post-training|reinforcement learning|\brl\b|evaluation|evaluations|\bevals\b|environment|verifier)/.test(text)) return 8;
  if (/(inference|serving|model runtime|quantization)/.test(text)) return 7;
  if (/(gpu|kernel|compiler|distributed training|training performance)/.test(text)) return 6;
  if (/(safety|safeguards|trust|guardrail)/.test(text)) return 5;
  if (/(infrastructure|platform|reliability)/.test(text)) return 4;
  return 0;
};

const studies = {
  Anthropic: {
    heading: 'Cyber and code RL share a band with distributed RL systems',
    roles: ['Machine Learning Infrastructure Engineer, Safeguards Research', 'Research Engineer, Interpretability', 'Research Engineer, Cybersecurity RL', 'Research Engineer, Code RL (Reinforcement Learning)', 'Research Engineer / Performance Engineer, RL Distributed Systems', 'Performance Engineer, Inference Systems'],
    note: 'Among Research Engineers with San Francisco listed, cyber RL starts $185K above interpretability and ends $290K higher. Code RL and RL distributed systems have the same endpoints as cyber RL. The safeguards ML infrastructure band tops out at the cyber RL floor. Internal levels could explain part of these gaps.'
  },
  OpenAI: {
    heading: 'The salary difference depends on which infrastructure team you compare',
    roles: ['Software Engineer, Research Sandboxing','Software Engineer, Model Runtime','Software Engineer, CI/CD & ML Infrastructure','Researcher, Alignment Interpretability','Researcher, Cyber Safety Training','Researcher, Frontier Cybersecurity Risks','Software Engineer, TPU Compilers'],
    note: 'Among San Francisco Researcher postings, cyber safety starts $85K above alignment interpretability. Both top out at $500K. TPU compiler engineering matches the cyber safety band exactly. ML infrastructure for CI/CD starts $62K lower and ends $15K lower.'
  },
  'Prime Intellect': {
    heading: 'Prime spans the model-training and systems stack',
    roles: ['Research Engineer / Scientist - Reinforcement Learning','Research Engineer - Data and Evaluation','Research Engineer - Inference','Research Engineer - Pre-training','Research Engineer - RL Infrastructure','Research Engineer - Distributed Training','Member of Technical Staff - GPU Infrastructure','Member of Technical Staff - Training Platform','Member of Technical Staff - Sandbox Platform','Member of Technical Staff - Security Eng.','Member of Technical Staff - IT & Security Eng.'],
    note: 'The research and several platform postings publish cash compensation that includes equity or is paired with equity, without isolating base pay. The two security-engineering roles separately state base bands of $225K–$425K and $200K–$375K plus equity. Do not compare the equity-inclusive ranges as base salary.'
  },
  SpaceXSI: {
    heading: 'In Palo Alto, the same model engineer title carries the same band',
    roles: ['Software Engineer, Infrastructure','Model Engineer, RL Inference','Model Engineer, RL Training Framework','Model Engineer, Post-Training & RL','Sr. Software Engineer, Platform Infrastructure','Sr. Model Engineer, Post-Training & RL'],
    note: 'RL inference, training frameworks, and post-training each pay $160K–$250K at the unprefixed Model Engineer title and $220K–$357K at Senior. The senior title adds $60K at the floor and $107K at the ceiling. The unprefixed Kernels/CUDA posting also offers $160K–$250K.'
  },
  'Meta MSL': {
    heading: 'Meta MSL research postings span two disclosed base bands',
    roles: ['Research Engineer, AI Trust','Research Scientist, Post-Training','Research Engineer (Technical Leadership), FAIR Data','Research Engineer, Evaluations (Tech Leadership)'],
    note: 'Archived US postings show $154K–$217K base for AI Trust and Post-Training, and $219K–$301K for technical-leadership roles in FAIR Data and Evaluations. Meta says bonus and equity are additional. The listed band is not total compensation, and the recruiting packages reported for a few star researchers are a separate, exceptional category.'
  },
  'Microsoft AI': {
    heading: 'Safety post-training lists distinct IC4 and IC5 base bands',
    roles: ['Member of Technical Staff, Safety Post-training (IC4)','Member of Technical Staff, Safety Post-training (IC5)'],
    note: 'Location-specific US base ranges: $160K–$261K at IC4 and $188K–$304K at IC5. The role links evaluation, training experiments and production feedback; these are published level ranges, not a confirmed offer.'
  },
  'Google DeepMind': {
    heading: 'Two safety leadership postings show different scope and ranges',
    roles: ['Research Engineer, Tech Lead Manager, Frontier and AGI Security','Research Scientist/Engineer, GenMedia Safety Post-Training TLM'],
    note: 'The cyber-security TLM range was $207K–$300K with a 20% target bonus and equity, but its official listing is now inactive. The GenMedia safety post-training TLM lists $262K–$364K, a 25% target bonus and equity. Both are leadership postings and not directly level-matched to an individual-contributor offer.'
  },
  'Tesla AI': {
    heading: 'Tesla SI publishes broad ranges across inference and training systems',
    roles: ['Backend Software Engineer, Machine Learning Platform, SI Infrastructure','Software Engineer, Training Performance, SI Infrastructure','Software Engineer, Inference Infrastructure','Software Engineer, Distributed Training, SI Infrastructure','Software Engineer, SI Inference CoDesign'],
    note: 'The listed annual salary spans $132K–$558K across these distinct roles; Tesla also says cash and stock awards may be included. These unusually broad posting bands are not a comparable total-compensation range or an expected offer.'
  },
  'Tesla Optimus': {
    heading: 'Optimus and Digital Optimus ML roles publish wide salary bands',
    roles: ['Machine Learning Engineer, Realtime Games, Digital Optimus','SI Engineer, Computer Use Agents, Digital Optimus','Reinforcement Learning Engineer, Policy, Digital Optimus','Reinforcement Learning Engineer, Policy, Optimus','SI Engineer, Policy, Optimus','SI Engineer, Vision & Foundation Models, Optimus','SI Engineer, Manipulation, Optimus','Machine Learning Infrastructure Simulation Engineer, Optimus','SI Infrastructure Engineer, Distributed Training, Optimus'],
    note: 'These nine current postings span $148K–$558K in published annual salary, with Tesla stating cash and stock awards may be additional. They cover agentic models, robot learning, manipulation, simulation, and distributed training infrastructure. The endpoints are broad posting ranges, not a typical offer or total compensation estimate; award values are undisclosed.'
  },
  'Reflection AI': {
    heading: 'Relevant research and infrastructure roles do not disclose numerical pay',
    roles: ['Member of Technical Staff - Evaluations','Member of Technical Staff - Post-Training','Member of Technical Staff - Safety','Member of Technical Staff - Pre-Training Evals Infra','Member of Technical Staff - Pre-Training Evals Infra (Inference)'],
    note: 'Reflection’s career page describes salary and equity as “top-tier” and offers stock options to employees, but the linked job listings publish no numerical compensation range. Treat recruiter-provided terms and the equity grant details as unknown until disclosed.'
  },
  Exa: {
    heading: 'Exa infrastructure posting does not publish pay',
    roles: ['Software Engineer, Infrastructure'],
    note: 'The role covers large-scale infrastructure including GPU or Kubernetes clusters and cloud batch systems. No numerical salary range was published in the posting checked.'
  },
  Baseten: {
    heading: 'Baseten is the clearest commercial inference bridge',
    roles: ['Software Engineer - Inference Product','Software Engineer - Inference Platform','Software Engineer - Model Performance Systems','Applied AI Inference Engineer','Systems Engineer, Fleet Infrastructure','Software Engineer - Training Product'],
    note: 'Six priced postings span $165K–$400K base. Inference Product is $200K–$400K and Platform $180K–$360K. Strong, portable serving and performance work; no direct cyber-RL specialization in this sample.'
  },
  'Fireworks AI': {
    heading: 'Fireworks pairs inference operations with training infrastructure',
    roles: ['Member of Technical Staff, AI Infrastructure Reliability','Member of Technical Staff, AI Training Infrastructure','Member of Technical Staff, LLM Infrastructure','Member of Technical Staff, Data Infrastructure','AI Deployment Strategist'],
    note: 'Five priced roles span $165K–$320K base. Training Infrastructure is $210K–$320K; AI Infrastructure Reliability is $200K–$290K. Useful evidence for production-scale systems, but this sample does not establish a cyber-model-training path.'
  },
  'Edison Scientific': {
    heading: 'Edison offers research and systems work in a different domain',
    roles: ['Member of Technical Staff, Machine Learning Engineer','Member of Technical Staff, AI Research Scientist','Scientific Evals','Member of Technical Staff, Applied AI Engineer, Agents','Member of Technical Staff, Software Engineer, Cloud','Member of Technical Staff, Senior Infrastructure Engineer','Member of Technical Staff, Applied AI Engineer','Member of Technical Staff, Principal AI Infrastructure Engineer'],
    note: 'Eight priced postings span $160K–$350K base. ML Engineer is $240K–$350K and AI Research Scientist $210K–$350K. Evaluation and model-building experience transfers; the scientific application domain is not a direct cyber substitute.'
  },
  SandboxAQ: {
    heading: 'SandboxAQ publishes location-tiered applied ML bands',
    roles: ['Senior Machine Learning Engineer, AI Generation Engine','Staff Machine Learning Engineer, AI Generation Engine'],
    note: 'For San Francisco and San Jose (US Tier 1), the posted base ranges are $164K–$246K for Senior and $196K–$294K for Staff. Lower geographic tiers are lower. The roles cover applied model development, evaluation, fine-tuning and production for quantitative-model products, rather than frontier cyber RL.'
  },
  Mercor: {
    heading: 'Mercor has unusually broad environments and evaluation coverage',
    roles: ['AI Infrastructure Engineer','Member of Technical Staff, Enterprise Evals Platform','Research Engineer, Real Environments','Software Engineer, Applied AI - Environments Platform','Software Engineer, Applied AI - Systems','Software Engineer, Applied AI - Evals','Research Engineer - Environments, Data and Post-Training','Research Engineer - Benchmarking','Research Scientist - Environments, Data and Post-Training','Research Scientist, APEX Benchmarks'],
    note: 'Thirteen checked postings span $160K–$500K, with many very wide bands. Environment, benchmark and post-training roles are relevant work signals; the range width makes the headline ceiling weak evidence of a likely offer. Confirm level, base, bonus and equity separately.'
  },
  'Reflection AI': {
    heading: 'Reflection spans evaluations, post-training, safety and inference',
    roles: ['Member of Technical Staff - Evaluations','Member of Technical Staff - Post-Training','Member of Technical Staff - Safety','Member of Technical Staff - Pre-Training Evals Infra','Member of Technical Staff - Pre-Training Evals Infra (Inference)'],
    note: 'Five relevant listings, but none in this collected sample publishes a numerical range. Scope could combine model-facing evaluation with infrastructure; compensation and access to training runs need recruiter confirmation.'
  },
  'xAI': {
    heading: 'xAI safety is adjacent, but the collected role is not a cyber-RL match',
    roles: ['Software Engineer, Imagine Safety'],
    note: 'One listed role in this sample, with a $180K–$440K posted band. It is a broad safety signal rather than evidence of dedicated cyber RL or inference specialization; confirm current status and actual team scope.'
  }
};
const format = n => '$' + (n / 1000) + 'K';
const band = r => format(r.low) + '–' + format(r.high);
const options = xs => xs.map(x => '<option>'+x+'</option>').join('');
const escape = x => x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const externalIcon = '<svg class="external-mark" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 9 9 3M4 3h5v5"/></svg>';
const median = xs => { const s=[...xs].sort((a,b)=>a-b), m=s.length>>1; return s.length%2?s[m]:(s[m-1]+s[m])/2 };
// Hyndman–Fan type 7 quantiles (linear interpolation); unlike median-of-halves,
// this stays defined for singleton and two-posting job families.
const quantile = (values, probability) => {
  const sorted=[...values].sort((a,b)=>a-b);
  if (!sorted.length) return NaN;
  const index=(sorted.length-1)*probability, lower=Math.floor(index), fraction=index-lower;
  return sorted[lower]+(sorted[Math.min(lower+1,sorted.length-1)]-sorted[lower])*fraction;
};
const hasNumericRange = r => Number.isFinite(r.low) && Number.isFinite(r.high);
const isBaseRange = r => hasNumericRange(r) && (/\bbase\b/i.test(r.payType||'') || /annual salary range|annual salary;/i.test(r.payType||''));
const pricedBands = bands.filter(isBaseRange);
const displayedRange = r => hasNumericRange(r) ? `${format(r.low)}–${format(r.high)}${isBaseRange(r)?' base':' (base not isolated)'}` : r.compensationDisplay||'Not published';
const payLabel = r => {
  if (hasNumericRange(r)) return isBaseRange(r) ? 'published base pay' : 'published compensation range; base not isolated';
  return r.compensationDisplay ? 'cash compensation; base not isolated' : 'pay not disclosed';
};
const familyStats = () => [...new Set(pricedBands.map(r=>r.family))].map(family=>{
  const rows=pricedBands.filter(r=>r.family===family), mids=rows.map(r=>(r.low+r.high)/2);
  return {family,rows,mids,median:median(mids),q1:quantile(mids,.25),q3:quantile(mids,.75),rangeLow:Math.min(...mids),rangeHigh:Math.max(...mids),low:Math.min(...rows.map(r=>r.low)),high:Math.max(...rows.map(r=>r.high)),employers:[...new Set(rows.map(r=>r.employer))]};
}).sort((a,b)=>b.median-a.median);
const money = n => '$'+Math.round(n/1000).toLocaleString('en-US')+'K';
export const salarySearchEntries = bands.map(r => ({title:r.role, section:'base-pay', desc:r.employer+' · '+r.specialization+' · '+payLabel(r)}));

export function mountSalaryBands(root) {
  const employers = [...new Set(bands.map(r => r.employer))];
  root.innerHTML = `
    <div class="section-heading"><div><span class="section-kicker">CAREER RESEARCH · CHECKED DECEMBER 10, 2026</span><h2>Base pay by <em>specialization.</em></h2><p class="section-deck">Compare published US salary bands across frontier labs and AI product companies, including Baseten and Edison Scientific. The ranking uses numerical posted ranges; adjacent roles with undisclosed pay remain visible in the searchable table.</p></div></div>
    <section class="family-ranking" aria-labelledby="family-ranking-title"><div class="family-ranking-head"><div><span class="mini-kicker">POSTED BASE PAY · ROLE-FAMILY VIEW</span><h3 id="family-ranking-title">Which job families list the highest pay?</h3><p>Ranked by the median midpoint of collected base-pay ranges. Each mark shows the middle half of those range midpoints. This is a selected posting sample, not a market median or offer estimate. Compensation ranges that do not isolate base, and roles without numerical ranges, are excluded.</p></div><span class="family-ranking-count">${pricedBands.length} posted base ranges · ${new Set(pricedBands.map(r=>r.employer)).size} employers</span></div><p class="family-chart-key">0–$900K scale · whisker: min–max midpoint · box: Q1–Q3 midpoint · gold: median · n: postings</p><div class="family-chart" aria-label="Job families ranked by median posted base salary midpoint"></div><div class="family-readthrough"><article><header><span>01 · HIGHEST DISCLOSED CEILING</span><h4>Research &amp; post-training</h4></header><p>Its leading midpoint is driven by frontier-lab research bands as high as $500K–$850K. That is a real posted ceiling for a narrow, high-bar research role; it does not establish a general specialty premium or typical offer.</p></article><article><header><span>02 · PORTABLE SYSTEMS MARKET</span><h4>Inference &amp; infrastructure</h4></header><p>These roles recur across labs and product companies. Baseten and Fireworks add serving, fleet reliability, training infrastructure, and data movement examples; Edison adds research and evaluation roles in a different application domain.</p></article><article><header><span>03 · SCARCITY IS PROVEN IN OUTCOMES</span><h4>Combine depth with evidence</h4></header><p>A defensible premium comes from owning a difficult, repeated outcome: measured latency or cost improvement, reliable GPU utilization, valid evaluations, or a training result that changes a product decision. Tool familiarity alone is weaker evidence.</p></article></div><div class="family-table-scroll"><table class="family-table"><caption>Ranked sample of published annual base-pay ranges · USD</caption><thead><tr><th scope="col">Rank</th><th scope="col">Job family</th><th scope="col">Median posting midpoint</th><th scope="col">Middle half of midpoints</th><th scope="col">Postings</th><th scope="col">Employers</th><th scope="col">Observed posted bands</th></tr></thead><tbody></tbody></table></div><details class="pay-method family-method"><summary>How the family ranking is calculated</summary><p>For every collected posting, calculate the midpoint of its published base-pay range. Group postings into editorial job families and rank the families by the median of those midpoints. The box shows the interquartile range (Q1–Q3), calculated with linear interpolation between sorted midpoint values (type 7). Whiskers show the observed minimum and maximum posting midpoints, so a single extreme posting can stretch the range. “Observed posted bands” is the lowest listed minimum to the highest listed maximum in that family; it does not imply a single role offers that full span.</p><p>Postings are not independent market samples: employers publish different numbers of roles, salary bands often cover multiple levels, and title, location, and seniority vary. The rank answers “what do the collected base-pay ads publish?” It does not isolate a causal premium for a specialty. Equity, bonuses, and other pay components are not included in the plotted base ranges.</p></details></section>
    <figure class="pay-figure"><label>Compare within employer <select data-study>${options(Object.keys(studies))}</select></label><h3></h3><div class="pay-bands"></div><figcaption></figcaption></figure>
    <h3>Individual posting directory</h3>
    <form class="pay-filters" role="search" aria-label="Salary filters">
      <label>Role or specialty<input type="search" name="query" placeholder="e.g. Research Engineer"></label>
      <label>Employer<select name="employer"><option value="">All employers</option>${options(employers)}</select></label>
      <label>Work type<select name="track"><option value="">All work</option>${options([...new Set(bands.map(r=>r.track))].sort())}</select></label>
      <label>Title level<select name="level"><option value="">All levels</option>${options([...new Set(bands.map(r=>r.level))].sort())}</select></label>
      <label>Sort by<select name="sort">${ownerRelevance?'<option value="target">Personal target fit</option><option value="similarity">Resume ↔ JD similarity</option>':'<option value="relevance">Technical relevance</option>'}<option value="employer">Employer A–Z</option><option value="low">Highest floor</option><option value="high">Highest ceiling</option></select></label>
      <button type="reset">Clear</button>
    </form>
    <p data-count aria-live="polite"></p>
    ${ownerRelevance?'<p class="relevance-note">Personal target fit prioritizes cyber model training and RL, then reusable evaluations, inference, and systems. Resume ↔ JD similarity is a separate uncalibrated embedding score; small score differences do not establish role fit, qualifications, or hiring probability.</p>':''}
    ${companyEvaluations?`<section class="company-fit" aria-labelledby="company-fit-title"><div class="company-fit-heading"><span class="mini-kicker">OWNER READ-THROUGH · ALL EMPLOYER FILTERS</span><h3 id="company-fit-title">Where each company fits your path</h3><p>Ranked for your stated goals: frontier cyber/model-training work first, portable inference systems next, with published pay and role accessibility as tie-breakers. This is a shortlist priority, not a hiring-probability score.</p></div><div class="company-fit-grid">${[...companyEvaluations].sort((a,b)=>a.priority-b.priority).map(c=>`<article class="company-fit-card"><header><span class="company-fit-rank">PRIORITY ${String(c.priority).padStart(2,'0')}</span><h4>${escape(c.employer)}</h4></header><p class="company-fit-tag">${escape(c.fit)}</p><p>${escape(c.thesis)}</p><dl><dt>Best evidence</dt><dd>${escape(c.evidence)}</dd><dt>Pay signal</dt><dd>${escape(c.pay)}</dd><dt>Open question</dt><dd>${escape(c.question)}</dd></dl><button type="button" data-employer-filter="${escape(c.employer)}">Show ${escape(c.employer)} roles</button></article>`).join('')}</div><p class="company-fit-note">Fit is a career-priority assessment, not a hiring probability. Ranges are posted salary bands; broad ranges can span levels, and bonuses/equity are shown only where the source specifies them. Snapshot checked Dec 9–10, 2026.</p></section>`:''}
    <div class="pay-scroll" tabindex="0" role="region" aria-label="Salary table, scroll horizontally on small screens"><table><caption>Published annual base and compensation ranges · USD; see pay notes for basis</caption><thead><tr>${['Employer','Role and source',...(ownerRelevance?['Semantic similarity']:[]),'Job family','Specialization','US location¹','Title level','Minimum','Maximum','Pay notes'].map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></div><div class="pay-cards" aria-label="Filtered salary postings"></div>
    <section class="tc-evidence" aria-labelledby="tc-evidence-title">
      <div class="tc-evidence-heading"><div><span class="mini-kicker">TOTAL COMPENSATION · EVIDENCE QUALITY MATTERS</span><h3 id="tc-evidence-title">What published and reported pay can tell us</h3><p>Posted base, reported total compensation, and exceptional recruiting headlines answer different questions. This view keeps them separate.</p></div></div>
      <div class="tc-evidence-grid">
        <article class="tc-evidence-card tc-outlier"><span class="tc-tag">PRESS-REPORTED · EXCEPTIONAL · 2025</span><h4>Meta MSL star-researcher package</h4><strong class="tc-number">Up to $300M</strong><p>Reported value over four years, with more than $100M in first-year total compensation in at least one described package. This is an extreme recruiting headline, not a typical MSL offer or an annual salary.</p><a href="https://www.wired.com/story/mark-zuckerberg-meta-offer-top-ai-talent-300-million/" target="_blank" rel="noreferrer">WIRED reporting ${externalIcon}</a></article>
        <article class="tc-evidence-card"><span class="tc-tag">CROWDSOURCED · META US</span><h4>Research Engineer benchmark</h4><strong class="tc-number">$373K median TC</strong><p>Levels.fyi reports $325K at E4 and $527K at E5. E4 breakdown: $184K base, $115K annualized stock, and $26.3K bonus. Company-wide role data; not MSL-only and not a guaranteed offer.</p><a href="https://www.levels.fyi/companies/meta/salaries/software-engineer/title/research-engineer" target="_blank" rel="noreferrer">Levels.fyi data ${externalIcon}</a></article>
        <article class="tc-evidence-card"><span class="tc-tag">CROWDSOURCED · SPACEX US</span><h4>Software Engineer benchmark</h4><strong class="tc-number">$208.5K median TC</strong><p>Levels.fyi’s reported US software-engineer median includes base, stock and bonus. It covers SpaceX submissions generally, not a SpaceXSI-specific inference cohort.</p><a href="https://www.levels.fyi/companies/spacex/salaries/software-engineer" target="_blank" rel="noreferrer">Levels.fyi data ${externalIcon}</a></article>
      </div>
      <div class="tc-evidence-note tc-role-readthrough"><b>Adjacent-role base comparison:</b> SpaceXSI’s Senior Model Engineer, RL Inference is posted at $220K–$357K; OpenAI Inference Services, Multicloud is $266K–$400K, or $46K higher at the floor and $43K at the ceiling. A Meta MSL technical-leadership research-engineer posting is $219K–$301K. These are different job scopes and leveling systems, so the ranges compare market positioning rather than prove an employer premium. <a href="https://job-boards.greenhouse.io/spacex/jobs/8968122002" target="_blank" rel="noreferrer">SpaceXSI ${externalIcon}</a> · <a href="https://openai.com/careers/software-engineer-inference-services-multicloud-san-francisco/" target="_blank" rel="noreferrer">OpenAI ${externalIcon}</a> · <a href="https://www.linkedin.com/jobs/view/research-engineer-technical-leadership-fair-data-meta-superintelligence-labs-at-meta-4422290007" target="_blank" rel="noreferrer">Meta MSL ${externalIcon}</a></div>
      <div class="tc-evidence-note"><b>Baseten and Edison Scientific:</b> Baseten’s current inference listings include $180K–$360K for Inference Platform and $200K–$400K for Inference Product, with equity offered but no grant value published. Edison Scientific lists $240K–$350K for its ML Engineer, $210K–$350K for AI Research Scientist, and $175K–$240K for several AI agent and infrastructure roles, also with equity offered. These ads add relevant comparison points, but Edison is an AI-for-science company and its roles are not direct cyber-security substitutes. <a href="https://jobs.ashbyhq.com/baseten/14c4a663-0b1f-4c11-93ff-1359741ee456" target="_blank" rel="noreferrer">Baseten inference platform ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/baseten/fddec35f-9dbc-4344-b1df-b8ff6e05472a" target="_blank" rel="noreferrer">Baseten inference product ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/Edison%20Scientific/0d208029-1d9d-4919-a5bf-5bbcdc678868" target="_blank" rel="noreferrer">Edison ML Engineer ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/edison%20scientific/9296e457-11cb-4ad3-81b0-61c6f96ce6c1" target="_blank" rel="noreferrer">Edison AI Research Scientist ${externalIcon}</a></div>
      <div class="tc-evidence-note"><b>Prime Intellect pay types are kept distinct:</b> Research and several platform postings state $150K–$350K cash compensation including equity, or $150K–$300K cash plus significant equity; they do not isolate base. Security Engineering lists $225K–$425K base plus equity. Only separately stated base ranges enter base-pay comparisons. <a href="https://jobs.ashbyhq.com/PrimeIntellect/3103e1a4-2515-4ae0-a2f0-784e25d30cfe" target="_blank" rel="noreferrer">Inference ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/PrimeIntellect/7bd4beca-6c73-4a38-9a6b-09dfa855dcf0" target="_blank" rel="noreferrer">RL Research ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/PrimeIntellect/7ef14297-51c3-45b1-abe4-890489a0bddb" target="_blank" rel="noreferrer">Data &amp; Evaluation ${externalIcon}</a> · <a href="https://jobs.ashbyhq.com/PrimeIntellect/3a947740-84c3-43d8-80cb-870399eb637d" target="_blank" rel="noreferrer">Security Engineering ${externalIcon}</a></div>
      <div class="tc-evidence-note"><b>What remains undisclosed:</b> SpaceXSI public listings name possible stock or long-term cash incentives, bonus, and ESPP, but provide no award amount. Meta postings say bonus and equity are additional, without publishing the role’s grant. Baseten, Fireworks and Edison mention equity but do not publish its value on these listings. Don’t infer a precise TC number from these base bands alone.</div>
      <details class="pay-method tc-method"><summary>How to read the total-compensation evidence</summary><p>The Meta MSL base rows above include two employer-provided ranges surfaced by LinkedIn and two archived postings mirrored by Accel; the archived roles are no longer accepting applications. Meta’s listed range is base pay and its posting language says bonus/equity are additional. Levels.fyi figures are user-reported compensation snapshots, not employer offers; the aggregate Meta Research Engineer values are not specific to MSL. The exceptional MSL recruiting figures come from press reporting about a small number of star researchers. SpaceX’s reported median likewise covers SpaceX-wide software-engineer submissions, not SpaceXSI-specific grants. Public SpaceXSI postings disclose only the base band and possible reward types.</p><p>For comparing offers, collect annual base, target bonus, sign-on, grant value and vesting schedule, refresh policy, stock price/valuation basis, liquidity and sale restrictions, and performance conditions. Count public RSUs at their vest-date market value only when comparing realizable compensation; show private options separately as contingent upside.</p></details>
    </section>
    <details class="pay-method"><summary>Coverage and interpretation</summary><p>Purposive sample of ${bands.length} US postings reviewed December 9–10, 2026. Compare within the same employer, location, job family, and title level where possible. “Unspecified” means the title carries no explicit seniority. Work types are editorial groupings based on the role. Roles without numerical pay remain searchable but are omitted from pay rankings. Compensation ranges that do not isolate base remain visible in the directory but are excluded from the base-pay family chart. Published salary or base ranges may cover multiple levels; a difference in endpoints cannot establish a causal specialty premium or an expected offer.</p><p>¹ Locations include the US comparison office. OpenAI rows use the primary San Francisco location even where other offices are eligible. Meta MSL rows use employer-provided ranges on LinkedIn plus archived postings, identified in the sources. Edison and Baseten ranges link to their Ashby job postings. Anthropic’s <a href="https://job-boards.greenhouse.io/anthropic/jobs/5463598008">alternate US Cybersecurity RL posting</a> displays an anomalous $1–$2 salary. The table uses the separate <a href="https://job-boards.greenhouse.io/anthropic/jobs/5459191008">US Cybersecurity RL posting with a disclosed $500K–$850K range</a>.</p></details>`;
  const rankRows=familyStats().map((f,i,all)=>({...f,rank:all.findIndex(x=>x.median===f.median)+1}));
  root.querySelector('.family-chart').innerHTML=rankRows.map(f=>`<div class="family-chart-row"><span class="family-rank">${String(f.rank).padStart(2,'0')}</span><b>${escape(f.family)}</b><div class="family-track" role="img" title="${escape(f.family)} · range ${money(f.rangeLow)}–${money(f.rangeHigh)} · middle 50% ${money(f.q1)}–${money(f.q3)} · median ${money(f.median)} · n=${f.rows.length}" aria-label="${escape(f.family)}: posted midpoint range ${money(f.rangeLow)} to ${money(f.rangeHigh)}; middle 50 percent ${money(f.q1)} to ${money(f.q3)}; median ${money(f.median)}; ${f.rows.length} postings"><i class="family-whisker" style="left:${Math.max(0,f.rangeLow/900000*100)}%;width:${Math.max(0,(f.rangeHigh-f.rangeLow)/900000*100)}%"></i><b class="family-box" style="left:${f.q1/900000*100}%;width:${Math.max(0.5,(f.q3-f.q1)/900000*100)}%"></b><em style="left:${f.median/900000*100}%"></em></div><strong>${money(f.median)}</strong><small>n=${f.rows.length}</small></div>`).join('');
  root.querySelector('.family-table tbody').innerHTML=rankRows.map(f=>`<tr><td data-label="Rank">${f.rank}</td><th scope="row" data-label="Job family">${escape(f.family)}</th><td data-label="Median midpoint">${money(f.median)}</td><td data-label="Middle half">${money(f.q1)}–${money(f.q3)}</td><td data-label="Postings">${f.rows.length}</td><td data-label="Employers">${f.employers.length}: ${escape(f.employers.join(', '))}</td><td data-label="Observed bands">${money(f.low)}–${money(f.high)}</td></tr>`).join('');
  const figure = root.querySelector('figure');
  function chart() {
    const employer = figure.querySelector('select').value;
    const study = studies[employer];
    const roles = study?.roles || bands.filter(x=>x.employer===employer).map(x=>x.role);
    figure.querySelector('h3').textContent = study?.heading || `${employer} · tracked roles`;
    figure.querySelector('figcaption').textContent = study?.note || 'Separately stated base-pay ranges are plotted. Other compensation ranges remain visible as labels without a base-pay bar.';
    figure.querySelector('.pay-bands').innerHTML = roles.map(title => {
      const r = bands.find(x => x.employer === employer && x.role === title);
      if(!r) return '';
      return `<div class="pay-band ${isBaseRange(r)?'':'pay-band-unpriced'}"><a href="${r.source}">${escape(r.role)}</a><div class="pay-rail" aria-hidden="true">${isBaseRange(r)?`<i style="left:${100*r.low/900000}%;width:${100*(r.high-r.low)/900000}%"></i>`:''}</div><strong>${displayedRange(r)}</strong></div>`;
    }).join('')+'<div class="pay-scale" aria-hidden="true"><span>$0</span><span>$450K</span><span>$900K</span></div>';
  }
  figure.querySelector('select').addEventListener('change',chart);
  chart();
  const form = root.querySelector('form');
  function render() {
    const f = Object.fromEntries(new FormData(form));
    const query = f.query.trim().toLowerCase();
    const rows = bands.filter(r => ['employer','track','level'].every(k => !f[k] || r[k]===f[k]) &&
      [r.role,r.specialization,r.family,r.employer,r.location,r.compensationDisplay].join(' ').toLowerCase().includes(query));
    if (f.sort==='target') rows.sort((a,b)=>targetFitFor(b)-targetFitFor(a) || relevanceFor(b)-relevanceFor(a));
    else if (f.sort==='similarity') rows.sort((a,b)=>{
      const score=row=>ownerRelevance?.scores?.[row.source]?.combinedSimilarity ?? -1;
      const evidenceRank = row => ownerRelevance?.scores?.[row.source]?.basis === 'full job description' ? 0 : ownerRelevance?.scores?.[row.source] ? 1 : 2;
      return evidenceRank(a)-evidenceRank(b) || score(b)-score(a);
    });
    else if (f.sort==='relevance') rows.sort((a,b)=>{
      if (ownerRelevance) {
        const evidenceRank = row => ownerRelevance.scores?.[row.source]?.basis === 'full job description' ? 0 : ownerRelevance.scores?.[row.source] ? 1 : 2;
        const evidenceOrder = evidenceRank(a) - evidenceRank(b);
        if (evidenceOrder) return evidenceOrder;
      }
      return relevanceFor(b)-relevanceFor(a);
    });
    else if (f.sort==='employer') rows.sort((a,b)=>a.employer.localeCompare(b.employer)||a.role.localeCompare(b.role));
    else rows.sort((a,b)=>(Number.isFinite(b[f.sort])?b[f.sort]:-1)-(Number.isFinite(a[f.sort])?a[f.sort]:-1));
    root.querySelector('[data-count]').textContent = rows.length+' of '+bands.length+' roles · '+pricedBands.length+' with published base ranges';
    root.querySelector('.pay-scroll tbody').innerHTML = rows.map(r => {
      const score=ownerRelevance?.scores?.[r.source];
      return `<tr><td>${escape(r.employer)}</td><th scope="row"><a href="${r.source}" target="_blank" rel="noreferrer">${escape(r.role)}</a></th>${ownerRelevance?`<td class="semantic-score"><b>${score?score.combinedSimilarity.toFixed(3):'—'}</b><small>${score?(score.basis==='full job description'?'Full JD':'Title + metadata'):'Not scored'}</small></td>`:''}<td>${escape(r.family)}</td><td>${escape(r.specialization)}</td><td>${escape(r.location)}</td><td>${escape(r.level)}</td><td>${Number.isFinite(r.low)?format(r.low):'Not published'}</td><td>${Number.isFinite(r.high)?format(r.high):'Not published'}</td><td>${escape([r.status,r.compensationDisplay,r.payType||'Published salary range; equity/bonus not quantified'].filter(Boolean).join(' · '))}</td></tr>`;
    }).join('')||`<tr><td colspan="${ownerRelevance?10:9}">No matching postings. Clear a filter to see more roles.</td></tr>`;
    root.querySelector('.pay-cards').innerHTML=rows.map(r=>{
      const score=ownerRelevance?.scores?.[r.source];
      const range=displayedRange(r);
      return `<article class="pay-card"><span class="pay-card-employer">${escape(r.employer)}</span><h4><a href="${r.source}" target="_blank" rel="noreferrer">${escape(r.role)} <i aria-hidden="true">${externalIcon}</i></a></h4><strong class="pay-card-range">${range}</strong><p>${escape(r.family)} · ${escape(r.specialization)}</p><details><summary>Location, level &amp; pay notes</summary><dl><dt>US location</dt><dd>${escape(r.location)}</dd><dt>Title level</dt><dd>${escape(r.level)}</dd><dt>Pay notes</dt><dd>${escape([r.status,r.payType||'Published salary range; equity/bonus not quantified'].filter(Boolean).join(' · '))}</dd>${ownerRelevance?`<dt>Resume similarity</dt><dd>${score?score.combinedSimilarity.toFixed(3)+' · '+(score.basis==='full job description'?'full JD':'title + metadata'):'Not scored'}</dd>`:''}</dl></details></article>`;
    }).join('')||'<p class="empty-state">No matching postings. Clear a filter to see more roles.</p>';
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',render);
  form.addEventListener('reset',()=>requestAnimationFrame(render));
  root.querySelectorAll('[data-employer-filter]').forEach(button=>button.addEventListener('click',()=>{
    form.elements.employer.value=button.dataset.employerFilter;
    form.elements.sort.value=ownerRelevance?'target':'relevance';
    render();
    root.querySelector('.pay-filters').scrollIntoView({behavior:'smooth',block:'start'});
  }));
  render();
}
