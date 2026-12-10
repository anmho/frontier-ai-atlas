// Prerequisite links are an editorial learning sequence, not formal prerequisites.
export const skillTree = {
  nodes: [
    {id:'model-fundamentals',x:64,y:76},
    {id:'gpu-architecture',x:64,y:190},
    {id:'training-data',x:64,y:304},
    {id:'networking',x:64,y:418},
    {id:'evaluations',x:64,y:532},
    {id:'numerics',x:304,y:114},
    {id:'kernels',x:304,y:228},
    {id:'distributed-training',x:304,y:380},
    {id:'rl-theory',x:304,y:532},
    {id:'compilers',x:544,y:152},
    {id:'inference',x:544,y:266},
    {id:'rl-systems',x:544,y:418},
    {id:'sandbox',x:544,y:570},
    {id:'production-performance',x:784,y:266},
    {id:'agents',x:784,y:456}
  ],
  edges: [
    ['gpu-architecture','numerics'],['gpu-architecture','kernels'],['numerics','kernels'],['kernels','compilers'],
    ['kernels','inference'],['compilers','inference'],['inference','production-performance'],['networking','distributed-training'],
    ['gpu-architecture','distributed-training'],['distributed-training','rl-systems'],['training-data','rl-theory'],
    ['model-fundamentals','rl-theory'],['rl-theory','rl-systems'],['evaluations','rl-systems'],['evaluations','agents'],
    ['rl-systems','agents'],['sandbox','agents'],['production-performance','agents'],['evaluations','production-performance']
  ],
  stages: ['Foundations','Systems core','Specialize','Operate & apply']
};

// Role-to-skill links describe common learning opportunities, not guaranteed training outcomes.
export const positionPaths = [
  {id:'systems-frontier',title:'GPU → frontier systems',description:'Build from performance depth into distributed training and feedback infrastructure.',roles:[
    {title:'GPU systems engineer',skills:['gpu-architecture','numerics','kernels','compilers']},
    {title:'Inference systems engineer',skills:['inference','production-performance']},
    {title:'Distributed training engineer',skills:['networking','distributed-training','model-fundamentals']},
    {title:'RL infrastructure engineer',skills:['training-data','rl-theory','rl-systems','evaluations','sandbox','agents']}
  ]},
  {id:'agent-research',title:'Agent execution → post-training',description:'Start with reliable tool execution, then build the learning and measurement loop around it.',roles:[
    {title:'Agent runtime engineer',skills:['agents','sandbox','inference','production-performance']},
    {title:'Evaluation / environment engineer',skills:['evaluations','training-data','model-fundamentals']},
    {title:'RL systems engineer',skills:['rl-theory','rl-systems','distributed-training','networking']},
    {title:'Post-training systems engineer',skills:['gpu-architecture','numerics','kernels','compilers']}
  ]}
];

export const companyAxes = [
  {name:'GPU & kernels',tags:['GPU architecture','Kernels','Hardware','Compilers']},
  {name:'Inference & serving',tags:['Inference','Deployment']},
  {name:'Distributed systems',tags:['Distributed systems','Networking']},
  {name:'Training & RL',tags:['RL systems','Distributed training','Training','Modeling']},
  {name:'Data & evaluation',tags:['Data operations','Evaluation','Expert workflows','Robotics data']},
  {name:'Agents & security',tags:['Agent systems','AI security','Operational workflows','Engineering agents']},
  {name:'Simulation & world models',tags:['Simulation','World models','3D systems','Scientific computing']},
  {name:'Robotics & autonomy',tags:['Robotics','Autonomy']},
  {name:'Manufacturing & process',tags:['Manufacturing','Automation','Quality systems','Process control']}
];

// These links summarize public-facing skill adjacency already represented in the atlas heatmap.
// They do not represent partnerships, customer ties, information flow, or network effects.
export const companyMap = {
  'NVIDIA':['GPU & kernels','Inference & serving','Distributed systems'],
  'Etched':['GPU & kernels','Inference & serving'],
  'CoreWeave':['Distributed systems','Inference & serving'],
  'Fireworks AI':['Inference & serving','Data & evaluation'],
  'Baseten':['Inference & serving'],
  'Prime Intellect':['Training & RL','Distributed systems','Data & evaluation'],
  'Skild AI':['Training & RL','Simulation & world models','Robotics & autonomy'],
  'Mercor':['Data & evaluation'],
  'Straiker':['Data & evaluation','Agents & security'],
  'Calder':['Data & evaluation','Simulation & world models'],
  'Mecka':['Data & evaluation','Simulation & world models','Robotics & autonomy'],
  'Applied Intuition':['Simulation & world models','Robotics & autonomy','Data & evaluation'],
  'PhysicsX':['Simulation & world models','Agents & security'],
  'World Labs':['Simulation & world models','Training & RL'],
  'Palantir':['Agents & security','Data & evaluation'],
  'Anduril':['Robotics & autonomy','Manufacturing & process','Agents & security'],
  'Tesla':['Robotics & autonomy','Manufacturing & process'],
  'Hadrian':['Manufacturing & process','Robotics & autonomy'],
  'Machina Labs':['Manufacturing & process','Robotics & autonomy']
};
