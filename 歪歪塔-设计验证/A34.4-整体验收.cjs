const a=require('assert/strict'),fs=require('fs'),r=require('../wx-rise-climb-a31/route'),o=require('../wx-rise-climb-a31/spaceway/model'),s=require('../wx-rise-climb-a31/spaceway/segment'),p=require('../wx-rise-climb-a31/progress'),m=require('../wx-rise-climb-a31/model')
let rows=[],fx=()=>{},originals=require('../.rise-qa/a335-recheck.json').rows
for(let n=0;n<999;n++){
 for(let delta of [-240,-80,0,80,240]){
 const g=m.trial('A',n,2,1),ms=Math.max(100,Math.round(s.inFlightSegment(g)?o.landingWindow(s.sceneFor(g)).center*940:g.zone.center*r.duration)+delta)
 s.begin(g);s.charge(g,ms,fx);s.release(g,ms,fx)
 let ticks=0
 while(g.phase==='air'){s.tick(g,1/30,fx);a(++ticks<500)}
 rows.push([n,ms,g.phase,g.n,g.stars,g.perfect,ticks])
 }
}

a.equal(rows.length,4995)
a(rows.filter((_,i)=>i%5===2).every(([n,ms,phase,to])=>to===n+1))
console.log('centered',rows.length,'misses',rows.filter(r=>r[2]==='lost').length)
const ig=new Set(require('../wx-rise-climb-a31/project.config.json').packOptions.ignore.map(x=>x.value))
const root=__dirname+'/../wx-rise-climb-a31/'
function size(dir=''){let total=0;for(const d of fs.readdirSync(root+dir,{withFileTypes:true})){const f=dir+d.name;if(!ig.has(f)&&!/^project\./.test(f))total+=d.isDirectory()?size(f+'/'):fs.statSync(root+f).size}return total}
console.log('bytes',size(),4194304-size())
const fixtures=require('../.rise-qa/a320-fixtures.json'),convert=d=>require('../wx-rise-climb-a31/migrate')(d,p.restore)
for(const n of [810,998]){
 const g=convert(fixtures[n]),d=p.encode(g),score=g.stars
 a.equal(p.restore(d).stars,score)
 const bad={...d,stars:score-2}
 a.equal(p.restore(bad),null)
 console.log(n,score,'inconsistent score rejected')
}
