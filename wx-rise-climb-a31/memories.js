const {active}=require('./city')
// Keys are stable across releases. A legacy entry without provenance is true.
const {roster,fits}=require('./journey')
const entries=[
 {id:'gold',title:'黄金尾迹',condition:'连续完美 3 次'},
 {id:'shower',title:'流星雨',condition:'连续完美 10 次'},
 {id:'tail',title:'极光星尾',condition:'连续完美 20 次'},
 {id:'resonance',title:'星海共鸣',condition:'连续跳跃 30 阶'},
 {id:'aurora',title:'漫天极光',condition:'连续跳跃 50 阶'},
 {id:'crown',title:'百跳星冠',condition:'连续跳跃 100 阶'},
 ...roster
]

function record(g,event){
 const remember=id=>{
  if(!g.memories[id])g.memories={...g.memories,[id]:{n:g.n,city:g.city}}
 }
 if(g.perfect===3)remember('gold')
 // The sky shows one effect, even when two milestones are earned together.
 if(g.perfect===10)remember('shower')
 if(g.perfect===20)remember('tail')
 if(event)remember(event)
}

function restore(g,d){
 const records={}
 for(const entry of entries){
  const {id}=entry
  const m=d.memories?.[id]
  // The three pre-A15.3 orbital stamps all came from the same seven pads.
  const legacyOrbit=['liftOff','station','formation'].includes(id)&&m?.n>=104&&m.n<=110
  if(entry.weight&&(!m||!legacyOrbit&&!fits(entry,m.n)))continue
  if(m===true)records[id]=true
  else if(m&&Number.isInteger(m.n)&&m.n>0&&m.n<=g.peak&&
    active(m.city))records[id]={n:m.n,city:m.city}
 }
 if(!d.memories){
  // Only infer what a prior run proves. A higher priority sky event
  // can replace a shower on the tenth perfect landing.
  if(g.perfect>=3||g.auroraTail)records.gold=true
  if(g.auroraTail)records.tail=true
  if(g.best>=30||g.century)records.resonance=true
  if(g.best>=50||g.century)records.aurora=true
  if(g.century)records.crown=true
  const tenth=g.combo-g.perfect+10
  if(g.perfect>=10&&g.perfect<=g.combo&&g.combo<=g.success&&tenth%30&&tenth%50)records.shower=true
 }
 g.memories=records
}
module.exports={entries,record,restore}
