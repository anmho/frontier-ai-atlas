export const careerDecisionCriteria = [
  {id:'goal-fit',label:'Progress toward the professional goal',description:'Does the role move toward a specific 1–3 year outcome you care about? (For example: owning an AI systems capability or running research experiments.)'},
  {id:'skill-delta',label:'Incremental, defensible skill growth',description:'Will the work add depth or a complementary skill instead of repeating capabilities you already have?'},
  {id:'ownership',label:'Ownership and measurable scope',description:'Can you own a consequential system, experiment, or outcome with clear evidence of impact?'},
  {id:'frontier-access',label:'Access to frontier work',description:'How directly will you work with current models, training/evaluation loops, real workloads, or research questions?'},
  {id:'transferability',label:'Career optionality',description:'How portable are the skills, artifacts, and reputation if the company or market thesis changes?'},
  {id:'liquid-comp',label:'Recurring liquid compensation',description:'How well does guaranteed, recurring cash support your budget and savings plan?'},
  {id:'equity-quality',label:'Credibility and liquidity of ownership',description:'How well understood are ownership, dilution, preferences, vesting, and a plausible path to liquidity?'},
  {id:'sustainability',label:'Work sustainability and team quality',description:'Can the expected pace, management, and working conditions support strong performance over time?'}
];

export const decisionGates = [
  'Separate non-negotiable constraints from preferences before scoring.',
  'Label important claims Verified, Inference, Hypothesis, or Forecast.',
  'Confirm role scope, access, success measures, and decision rights in concrete terms.',
  'Compare recurring liquid income with the budget and savings target separately from equity.',
  'Write a downside case and identify what is reversible if the thesis fails.',
  'Name the evidence and review date that would make you change your choice.'
];

export const decisionProtocol = [
  {step:'S · SETTING',title:'Name the decision',text:'State the outcome, time horizon, reversibility, and constraints before comparing options.'},
  {step:'P · PEOPLE',title:'Assign ownership',text:'You own the choice. Ask other people for evidence they can verify; don’t mistake their incentives or confidence for your decision.'},
  {step:'A · ALTERNATIVES',title:'Compare real paths',text:'Include staying, switching, and a time-boxed or delayed path. Score the actual role and written terms, not the company label.'},
  {step:'D · DECIDE',title:'Apply gates, then score',text:'Clear non-negotiables and recurring budget first. Use weighted career fit to surface trade-offs, then check which evidence could reverse the result.'},
  {step:'E · EXPLAIN',title:'Write the trigger',text:'Record the reason, next action, owner, and review date. Reopen the decision when new evidence crosses that trigger.'}
];
