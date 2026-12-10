import bands from './data/salary-bands.json';
import './salary-bands.css';

const studies = {
  Anthropic: {
    heading: 'Cyber and code RL share a band with distributed RL systems',
    roles: ['Machine Learning Infrastructure Engineer, Safeguards Research', 'Research Engineer, Interpretability', 'Research Engineer, Cybersecurity RL', 'Research Engineer, Code RL (Reinforcement Learning)', 'Research Engineer / Performance Engineer, RL Distributed Systems', 'Performance Engineer, Inference Systems'],
    note: 'Among Research Engineers with San Francisco listed, cyber RL starts $185K above interpretability and ends $290K higher. Code RL and RL distributed systems have the same endpoints as cyber RL. The safeguards ML infrastructure band tops out at the cyber RL floor. Internal levels could explain part of these gaps.'
  },
  OpenAI: {
    heading: 'The salary difference depends on which infrastructure team you compare',
    roles: ['Software Engineer, Research Sandboxing','Software Engineer, Model Runtime','Software Engineer, CI/CD & ML Infrastructure','Researcher, Alignment Interpretability','Researcher, Cyber Safety Training','Software Engineer, TPU Compilers'],
    note: 'Among San Francisco Researcher postings, cyber safety starts $85K above alignment interpretability. Both top out at $500K. TPU compiler engineering matches the cyber safety band exactly. ML infrastructure for CI/CD starts $62K lower and ends $15K lower.'
  },
  SpaceXSI: {
    heading: 'In Palo Alto, the same model engineer title carries the same band',
    roles: ['Software Engineer, Infrastructure','Model Engineer, RL Inference','Model Engineer, RL Training Framework','Model Engineer, Post-Training & RL','Sr. Software Engineer, Platform Infrastructure','Sr. Model Engineer, Post-Training & RL'],
    note: 'RL inference, training frameworks, and post-training each pay $160K–$250K at the unprefixed Model Engineer title and $220K–$357K at Senior. The senior title adds $60K at the floor and $107K at the ceiling. The unprefixed Kernels/CUDA posting also offers $160K–$250K.'
  }
};
const format = n => '$' + (n / 1000) + 'K';
const band = r => format(r.low) + '–' + format(r.high);
const options = xs => xs.map(x => '<option>'+x+'</option>').join('');
const escape = x => x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const salarySearchEntries = bands.map(r => ({title:r.role, section:'base-pay', desc:r.employer+' · '+r.specialization+' · base salary'}));

export function mountSalaryBands(root) {
  root.innerHTML = `
    <div class="section-heading"><div><span class="section-kicker">CAREER RESEARCH · DECEMBER 9, 2026</span><h2>Base pay by <em>specialization.</em></h2><p class="section-deck">Compare published annual US salary ranges for model research, ML systems, and general software engineering. Each role links to the employer’s posting.</p></div></div>
    <figure class="pay-figure"><label>Compare within employer <select data-study>${options(Object.keys(studies))}</select></label><h3></h3><div class="pay-bands"></div><figcaption></figcaption></figure>
    <h3>Salary range directory</h3>
    <form class="pay-filters" role="search" aria-label="Salary filters">
      <label>Role or specialty<input type="search" name="query" placeholder="e.g. Research Engineer"></label>
      <label>Employer<select name="employer"><option value="">All employers</option>${options(Object.keys(studies))}</select></label>
      <label>Work type<select name="track"><option value="">All work</option>${options([...new Set(bands.map(r=>r.track))].sort())}</select></label>
      <label>Title level<select name="level"><option value="">All levels</option>${options([...new Set(bands.map(r=>r.level))].sort())}</select></label>
      <label>Sort by<select name="sort"><option value="employer">Employer</option><option value="low">Highest floor</option><option value="high">Highest ceiling</option></select></label>
      <button type="reset">Clear</button>
    </form>
    <p data-count aria-live="polite"></p>
    <div class="pay-scroll" tabindex="0" role="region" aria-label="Salary table, scroll horizontally on small screens"><table><caption>Posted annual base pay in USD</caption><thead><tr>${['Employer','Role and source','Specialization','US location¹','Title level','Minimum','Maximum'].map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
    <details class="pay-method"><summary>Coverage and interpretation</summary><p>Purposive sample of ${bands.length} US postings reviewed December 9, 2026. Compare within the same employer, location, job family, and title level where possible. “Unspecified” means the title carries no explicit seniority. Work types are editorial groupings based on the role. Ranges describe openings across potentially different levels, with equity and bonuses excluded. A difference in endpoints cannot establish a causal pay premium or an expected offer.</p><p>¹ Locations include the US comparison office. OpenAI rows use the primary San Francisco location even where other offices are eligible. Anthropic’s <a href="https://job-boards.greenhouse.io/anthropic/jobs/5463598008">alternate US Cybersecurity RL posting</a> displays an anomalous $1–$2 salary. The table uses the separate <a href="https://job-boards.greenhouse.io/anthropic/jobs/5459191008">US Cybersecurity RL posting with a disclosed $500K–$850K range</a>.</p></details>`;
  const figure = root.querySelector('figure');
  function chart() {
    const employer = figure.querySelector('select').value;
    const study = studies[employer];
    figure.querySelector('h3').textContent = study.heading;
    figure.querySelector('figcaption').textContent = study.note;
    figure.querySelector('.pay-bands').innerHTML = study.roles.map(title => {
      const r = bands.find(x => x.employer === employer && x.role === title);
      return `<div class="pay-band"><a href="${r.source}">${escape(r.role)}</a><div class="pay-rail" aria-hidden="true"><i style="left:${100*r.low/900000}%;width:${100*(r.high-r.low)/900000}%"></i></div><strong>${band(r)}</strong></div>`;
    }).join('')+'<div class="pay-scale" aria-hidden="true"><span>$0</span><span>$450K</span><span>$900K</span></div>';
  }
  figure.querySelector('select').addEventListener('change',chart);
  chart();
  const form = root.querySelector('form');
  function render() {
    const f = Object.fromEntries(new FormData(form));
    const query = f.query.trim().toLowerCase();
    const rows = bands.filter(r => ['employer','track','level'].every(k => !f[k] || r[k]===f[k]) &&
      [r.role,r.specialization,r.employer,r.location].join(' ').toLowerCase().includes(query));
    if (f.sort!=='employer') rows.sort((a,b)=>b[f.sort]-a[f.sort]);
    root.querySelector('[data-count]').textContent = rows.length+' of '+bands.length+' postings';
    root.querySelector('tbody').innerHTML = rows.map(r =>
      `<tr><td>${r.employer}</td><th scope="row"><a href="${r.source}">${escape(r.role)} ↗</a></th><td>${escape(r.specialization)}</td><td>${escape(r.location)}</td><td>${r.level}</td><td>${format(r.low)}</td><td>${format(r.high)}</td></tr>`).join('')||'<tr><td colspan="7">No matching postings. Clear a filter to see more roles.</td></tr>';
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',render);
  form.addEventListener('reset',()=>requestAnimationFrame(render));
  render();
}
