// Compare fixed presses on fresh main departures without relying on any artwork.
const path=require('node:path'),assert=require('node:assert/strict')
const get=k=>require(path.resolve(process.argv[2],k)),r=get('route'),m=get('model'),city=get('city'),noop=()=>{}
const make=i=>{const g=m.trial('A',0,i,1);city.depart(g,true);return g}
const play=(g,ms)=>{
 m.begin(g);m.charge(g,ms,noop);m.release(g,ms,noop)
 while(g.phase==='air')m.tick(g,1/30,noop)
}
const ids=[0,1,2,3],tapes=[]
for(const i of ids){
 const g=make(i),a=[]
 for(let n=1;n<=10;n++){
  const ms=Math.round(g.zone.center*r.duration)
  a.push(ms);play(g,ms);assert.equal(g.n,n);assert.equal(g.perfectHits,n)
 }
 tapes.push(a)
}
const rows=[]
for(let src of ids){
 const stats=[]
 for(let dest of ids){
  let g=make(dest)
  for(let ms of tapes[src].slice(0,9)){play(g,ms);if(g.phase==='lost')break}
  stats.push({step:g.n,perfect:g.perfectHits-3})
  if(src===dest)assert.deepEqual(stats.at(-1),{step:9,perfect:6})
 }
 rows.push({source:src,ms:tapes[src].slice(3,9),stats})
}
console.log(JSON.stringify(rows))
