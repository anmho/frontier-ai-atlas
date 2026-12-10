// Paycheck math from the deployed anmho/financial-configurator career-model.js (gh-pages a7d655c).
const FEDERAL_2026 = [[0,.10],[12400,.12],[50400,.22],[105700,.24],[201775,.32],[256225,.35],[640600,.37]];
const CALIFORNIA_2026 = [[0,.01],[11456,.02],[27157,.04],[42861,.06],[59498,.08],[75197,.093],[384109,.103],[460927,.113],[768213,.123]];
const FEDERAL_STANDARD = 16100;
const CA_STANDARD = 5900;
const SOCIAL_SECURITY_WAGE_BASE = 184500;
const SDI_RATE = 0.013;

function progressiveTax(income, bands) {
  const taxable = Math.max(0, Number(income) || 0);
  return bands.reduce((sum, band, index) => {
    const upper = bands[index + 1] ? Math.min(taxable, bands[index + 1][0]) : taxable;
    return sum + Math.max(0, upper - band[0]) * band[1];
  }, 0);
}

function wageTax(wages, options = {}) {
  const gross = Math.max(0, Number(wages) || 0);
  const retirement = Math.min(gross, Math.max(0, Number(options.retirement401k ?? 24500) || 0));
  const federalTaxable = Math.max(0, gross - retirement - FEDERAL_STANDARD);
  const caTaxable = Math.max(0, gross - retirement - CA_STANDARD);
  const federal = progressiveTax(federalTaxable, FEDERAL_2026);
  const caRegular = progressiveTax(caTaxable, CALIFORNIA_2026);
  const caMentalHealth = Math.max(0, caTaxable - 1000000) * 0.01;
  const caCredit = Number(options.caExemptionCredit ?? 0) || 0;
  const state = Math.max(0, caRegular + caMentalHealth - caCredit);
  const socialSecurity = Math.min(gross, SOCIAL_SECURITY_WAGE_BASE) * 0.062;
  const medicare = gross * 0.0145;
  const additionalMedicare = Math.max(0, gross - 200000) * 0.009;
  const sdi = options.region === "wa" ? 0 : gross * SDI_RATE;
  return { gross, retirement401k: retirement, federalTaxable, caTaxable, federal, state, socialSecurity, medicare, additionalMedicare, sdi, payroll: socialSecurity + medicare + additionalMedicare + sdi };
}

export function takeHome(wages, options = {}) {
  const tax = wageTax(wages, options);
  return Math.max(0, tax.gross - tax.retirement401k - tax.federal - tax.state - tax.payroll);
}


// Incremental sale-year taxes, single CA resident, 2026 brackets.
export function optionSaleTax(gain, wages, retirement401k, treatment, flatRate) {
  if (gain <= 0) return 0;
  if (treatment === 'flat') return gain * flatRate / 100;
  const options = {retirement401k};
  const base = wageTax(wages, options);
  if (treatment === 'nso') {
    const sale = wageTax(wages+gain, {retirement401k:base.retirement401k});
    return sale.federal-base.federal + sale.state-base.state + sale.payroll-base.payroll;
  }
  const agi = wages-base.retirement401k;
  const capitalBands = [[0,0],[49450,.15],[545500,.20]];
  const federal = progressiveTax(agi+gain-FEDERAL_STANDARD,capitalBands)
                - progressiveTax(agi-FEDERAL_STANDARD,capitalBands);
  const stateIncome = agi+gain-CA_STANDARD;
  const state = progressiveTax(stateIncome,CALIFORNIA_2026) + .01*Math.max(0,stateIncome-1000000) - base.state;
  const niit = .038*Math.min(gain,Math.max(0,agi+gain-200000));
  return federal+state+niit;
}
