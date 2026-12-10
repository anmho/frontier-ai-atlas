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
  reference:500, multiple:2, ownership:0.08, dilution:25, vest:100, strike:20000,
  years:4, bonus:0, raise:0, raiseMonth:12, liquidity:'sale'
};

export function monthlyPayment(principal, annualPercent, months) {
  if (!principal) return 0;
  const rate = annualPercent / 1200;
  return rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
}
export function evaluatePlan(s, home, car) {
  const homeCost = (home.rent + home.utilities) * home.share / 100;
  const horizon = s.years * 12;
  const payment = car.fixedPayment ?? (car.months ? monthlyPayment(car.balance,car.apr,car.months) : 0);
  const other = s.essentials + s.annual / 12;
  const recurring = homeCost + payment + car.running + other;
  const spending = recurring * (1 + s.buffer/100);
  const upFront = home.deposit + (car.upfront || 0) + s.oneOff;
  const netPay = s.income * s.net / 1200;
  const target = netPay * s.savings / 100;
  const margin = netPay - spending - target;
  const requiredNet = spending / (1 - s.savings/100);
  const firstYearNet = (s.income + s.bonus + s.raise * Math.max(0,12-s.raiseMonth)/12) * s.net/100;
  // Only scheduled loan installments enter the first year if the remaining term is short.
  const yearSpend = spending*12 - payment * (car.fixedPayment == null ? Math.max(0,12-(car.months || 0)) : 0) * (1+s.buffer/100);
  const firstYear = firstYearNet * (1-s.savings/100) - yearSpend - upFront;
  const grossGap = (s.alternative - s.income) * s.years - s.bonus - Math.max(0,horizon-s.raiseMonth)*s.raise/12;
  const share = s.ownership/100 * (1-s.dilution/100) * s.vest/100;
  const exercise = s.strike * s.vest/100;
  const modeledValue = s.reference * 1e6 * s.multiple;
  const spread = Math.max(0,modeledValue*share-exercise);
  const payout = s.liquidity === 'sale' ? spread : 0;
  const breakEven = grossGap <= 0 ? 0 : share > 0 ? (grossGap + exercise)/share : Infinity;
  return {homeCost,payment,carCost:payment+car.running,other,recurring,spending,upFront,netPay,target,margin,requiredNet,firstYear,grossGap,share,exercise,modeledValue,spread,payout,breakEven,advantage:payout-grossGap};
}

export function baselinePlan(b) {
  return {...initialPlan, essentials:b.otherMonthly, annual:0, oneOff:0, buffer:0, savings:0, income:b.income,alternative:b.alternative,
    bonus:b.bonus,reference:b.reference,ownership:b.options/b.shares*100,
    dilution:b.dilution,strike:b.options*b.unitStrike,multiple:1,
    net:Math.round(b.netMonthly*120000/b.income)/100};
}

export const exitScenarios = [{label:'Half the reference mark',multiple:0.5},{label:'At the reference mark',multiple:1},{label:'Twice the reference mark',multiple:2}];
