// Local read-only comparison of the two game builds. Run with Node, no wx account required.
const path=require('node:path'),assert=require('node:assert/strict')
function audit(id){
const root=path.resolve(__dirname,'../本地构建',id,'wx-rise-climb-a31'),get=k=>require(path.join(root,k))
const R=get('route'),M=get('model'),C=get('city'),noop=()=>{}
let seed=31415;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
function init(i){let g=M.trial('A',0,i,1);C.depart(g,true);return g}
function press(g,ms){
 assert(M.begin(g));M.charge(g,ms,noop);M.release(g,ms,noop)
 let f=0;while(g.phase==='air'&&f++<120)M.tick(g,1/60,noop)
}
const ids=[0,1,2,3]
const ideal=g=>Math.round(g.zone.center*R.duration)
const tapes=ids.map(i=>{const g=init(i);return Array.from({length:30},()=>{let m=ideal(g);press(g,m);return m})})

const round=x=>Math.round(x*10)/10
function trial(i,rule){
 const g=init(i),result=[]
 for(let k=0;k<10;k++){
  const b=R.padAt(g,k+1),mid=ideal(g)
  const dx=Math.abs(b.x-g.x),z=g.zone,flat=Math.round(R.windowFor(k,g.x,{...b,rise:120}).center*R.duration)
  const ms=k<3||k>=9?mid:rule({k,mid,dx,rise:b.rise,flat})
  const p=g.perfectHits
  press(g,ms)
  assert(g.phase==='lost'||g.n===k+1)
  const grade=g.phase==='lost'?'x':g.perfectHits===p?'-':'P'
  if(k>=3)result.push({n:k+1,ms,mid,dx:round(dx),rise:b.rise,window:[round(z.lo*1160),round(z.hi*1160)],grade})
  if(grade==='x')break
 }
 return result
}
const main=[1,2,3],pattern=t=>t.slice(0,6).map(r=>r.grade).join('')
const cities=main.map(i=>{
 const center=trial(i,({mid})=>mid)
 const compare=(rule)=>{const t=trial(i,rule);return [pattern(t),t.slice(0,6).map(r=>r.ms)]}
 const flat=compare(({flat})=>flat)
 const flat50=compare(({flat})=>50*Math.round(flat/50))
 const legacy=compare(({k})=>tapes[0][k])
 const single=main.map(j=>Array.from({length:6},(_,u)=>trial(i,({mid,k})=>k===u+3?tapes[j][k]:mid)[u].grade).join(''))
 const runs=main.map(j=>pattern(trial(i,({k})=>tapes[j][k])))
 const diff=main.map(j=>round(tapes[j].slice(3,9).reduce((a,b,k)=>a+Math.abs(b-tapes[i][k+3]),0)/6))
 return {i,center,flat,flat50,legacy,single,runs,diff}
})
// At each step remeasure horizontal distance from the actual foot, excluding rise as an input in flat mode.
for(const city of cities){
 const stats={}
 for(const base of ['center','flat','flat50']){
  const counts=Array(7).fill(0)
  let falls=0
  for(let u=0;u<729;u++){
   const path=pattern(trial(city.i,({mid,flat,k})=>(base==='center'?mid:base==='flat'?flat:50*Math.round(flat/50))+20*(Math.floor(u/(3**(k-3)))%3-1)))
   if(path.includes('x'))falls++
   else counts[path.replaceAll('-','').length]++
  }
  stats[base]={counts,falls}
 }
 city.stats=stats
}
const view=get('gorge')(false).view
const camera=get('vista').camera,eye=(n,p)=>camera(n,390,844,view,true).point(...p)
const pts={near:[0,90,45],far:[0,-2800,0],deck:[0,16,51],join:[16,-466,0],roof:[14,-840,220],station:[-120,0,188],tower:[474,-1233,170]}
const sample=(p,n)=>eye(n,p).map(round)
const delta=(p,n,m)=>round(eye(m,p)[1]-eye(n,p)[1])
const projection={}
for(const [name,p] of Object.entries(pts))projection[name]={p,intervals:[[0,5],[8,14],[24,30]].map(([i,j])=>delta(p,i,j)),early:[0,5,8,14,18].map(n=>sample(p,n)),from:sample(p,24),to:sample(p,30),dy:delta(p,24,30),travel:Array.from({length:6},(_,k)=>[delta(p,24+k,24.23+k),delta(p,24.23+k,25+k)])}
const timing=[8,14,25,26,29].map(n=>{
const g=init(3);for(let k=0;k<n;k++)press(g,tapes[3][k]);assert.equal(g.n,n)
const body=R.shot(n,g.x,tapes[3][n]/1160,g)
return [n,Math.round(body.t*1000)]
})
const deckY=Array.from({length:31},(_,n)=>sample(pts.deck,n)[1])
return {cities,timing,projection,deckY,common:tapes[0].slice(3,9),after:main.map(i=>tapes[i].slice(9)),tapes:tapes.slice(1)}
}
const data=['A47.6-39db29a2f8a3','A48.6-b877601b162d'].map(audit)
const newest=data[1]
assert.deepEqual(newest.cities.map(c=>c.legacy[0].split('P').length-1),[3,2,0])
assert(newest.cities.every(c=>c.flat50[0]==='PPPPPP'))
assert(newest.cities.every(c=>c.stats.flat.falls===0))
assert(newest.after.every(t=>t.every((ms,j)=>Math.abs(ms-newest.after[0][j])<=1)))
console.log(JSON.stringify(data,null,2))
