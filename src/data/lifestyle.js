import {takeHome} from './configurator-tax.js';
// Amounts are round, fictional USD examples. Each option retains edits during the session.
export const housing = [
  {id:'room', name:'Rented room', hint:'Private bedroom · shared common areas', rent:1400, share:100, utilities:100, deposit:1400},
  {id:'shared', name:'Shared two-bedroom', hint:'Two bedrooms · split the lease', rent:4800, share:50, utilities:260, deposit:2400},
  {id:'sharedLuxury', name:'Shared luxury two-bedroom', hint:'Two tenants · split the luxury lease', rent:6200, share:50, utilities:260, deposit:3100},
  {id:'luxury', name:'Luxury apartment', hint:'Entire apartment · sole tenant', rent:4200, share:100, utilities:250, deposit:4200}
];
export const transport = [
  {id:'transit', name:'Transit', hint:'Passes and occasional rides', running:160},
  {id:'sedan', name:'BMW M340i', hint:'Four-door sports sedan', balance:22000, apr:6, months:48, upfront:0, running:450},
  {id:'coupe', name:'BMW M4 Competition', hint:'Two-door sports coupe', balance:65000, apr:7, months:60, upfront:12000, running:650}
];
export const initialPlan = {
  home:'sharedLuxury', vehicle:'sedan', income:150000, alternative:220000, net:70,
  essentials:1400, annual:3600, oneOff:1500, buffer:10, savings:15,
  reference:500, multiple:2, options:40000, shares:50000000, unitStrike:.5, dilution:40, vest:100, equityTax:36, preference:0,
  years:4, bonus:0, raise:0, raiseMonth:12, liquidity:'sale'
};

export function monthlyPayment(principal, annualPercent, months) {
  if (!principal) return 0;
  const rate = annualPercent / 1200;
  return rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
}
export function housingCost(home) {
  return (home.rent + home.utilities + (home.fees || 0)) * home.share / 100 + (home.parking || 0);
}
export function evaluatePlan(s, home, car) {
  const homeCost = housingCost(home);
  const horizon = s.years * 12;
  const payment = car.fixedPayment ?? (car.months ? monthlyPayment(car.balance,car.apr,car.months) : 0);
  const listedLiving = s.items ? s.items.reduce((sum,x,i)=>sum+s['expense'+i],0) : s.essentials;
  const other = listedLiving + s.annual / 12;
  const recurring = homeCost + payment + car.running + other;
  const spending = recurring * (1 + s.buffer/100);
  const upFront = home.deposit + (car.upfront || 0) + s.oneOff;
  const paycheck = gross => s.retirement == null ? gross*s.net/100 : takeHome(gross,{retirement401k:s.retirement});
  const netPay = paycheck(s.income)/12;
  const retirement=Math.min(s.income,s.retirement || 0)/12;
  const cashTarget=(net,contribution)=>Math.max(0,(net+contribution)*s.savings/100-contribution);
  const target=cashTarget(netPay,retirement);
  const altNet=paycheck(s.alternative)/12;
  const alternativeMargin=altNet-cashTarget(altNet,Math.min(s.alternative,s.retirement || 0)/12)-spending;
  const margin = netPay - spending - target;
  const requiredNet = Math.max(spending,spending / (1 - s.savings/100)-retirement);
  const firstGross = s.income + s.bonus + s.raise * Math.max(0,12-s.raiseMonth)/12;
  const firstYearNet = paycheck(firstGross);
  // Only scheduled loan installments enter the first year if the remaining term is short.
  const yearSpend = spending*12 - payment * (car.fixedPayment == null ? Math.max(0,12-(car.months || 0)) : 0) * (1+s.buffer/100);
  const covered=Math.min(s.oneOff, (s.items || []).reduce((sum,item,i)=>sum+Math.min(item.covered || 0,12*s['expense'+i]),0));
  const yearOneListed=12*recurring+upFront-covered;
  const firstYear = firstYearNet - cashTarget(firstYearNet,Math.min(firstGross,s.retirement || 0)) - yearSpend - upFront + covered;
  const grossGap = (s.alternative - s.income) * s.years - s.bonus - Math.max(0,horizon-s.raiseMonth)*s.raise/12;
  const share = s.options/s.shares * (1-s.dilution/100) * s.vest/100;
  const exercise = s.unitStrike * s.options * s.vest/100;
  const modeledValue = s.reference * 1e6 * s.multiple;
  const commonFraction = 1-s.preference/100;
  const perShare = modeledValue * (1-s.dilution/100) * commonFraction / s.shares;
  const spread = Math.max(0,perShare-s.unitStrike) * s.options * s.vest/100;
  const payout = s.liquidity === 'sale' ? spread : 0;
  const afterTax = payout * (1-s.equityTax/100);
  const breakEven = grossGap <= 0 ? 0 : share > 0 ? (grossGap + exercise)/(share*commonFraction) : Infinity;
  return {afterTax,perShare,alternativeMargin,covered,yearOneListed,cashSurplus:netPay-spending,headroom:spending-recurring,homeCost,payment,carCost:payment+car.running,other,recurring,spending,upFront,netPay,target,margin,requiredNet,firstYear,grossGap,share,exercise,modeledValue,spread,payout,breakEven,advantage:payout-grossGap};
}

export function baselinePlan(b) {
  return {...initialPlan, items:b.items,...Object.fromEntries(b.items.map((x,i)=>['expense'+i,x.amount])), retirement:b.retirement, annual:0, oneOff:b.oneOff, buffer:20, savings:20, income:b.income,alternative:b.alternative,
    bonus:b.bonus,reference:b.reference,options:b.options,shares:b.shares,
    dilution:b.dilution,unitStrike:b.unitStrike,multiple:b.scenarioExit/(b.reference*1e6),
    net:Math.round(b.netMonthly*120000/b.income)/100};
}

export const exitScenarios = [{label:'Half the reference mark',multiple:0.5},{label:'At the reference mark',multiple:1},{label:'Twice the reference mark',multiple:2}];
