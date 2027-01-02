// node A56-数据汇总.cjs <result dir> [rounds]. Never pool the two screen sizes.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.argv[2]),reps=Number(process.argv[3]||7)
const read=k=>JSON.parse(fs.readFileSync(path.join(dir,k+'.json')))
const sides=['before','after']
const round=x=>+x.toFixed(3)
function stats(a){
 a.sort((x,y)=>x-y)
 const at=p=>round(a[Math.ceil(a.length*p)-1])
 return {n:a.length,mean:round(a.reduce((s,x)=>s+x,0)/a.length),p50:at(.5),p95:at(.95),p99:at(.99)}
}
function sets(data){
 const {rows,after}=data
 assert.equal(rows.length,403)
 assert.equal(after.length,47)
 const active=([n,p])=>n>0&&n<=5&&p!=='lost'
 const settle=([n,p],i)=>n>0&&p==='ready'&&rows.slice(Math.max(0,i-14),i).some(r=>r[1]==='air')
 return {
  active:rows.filter(active),flight:rows.filter(([n,p])=>p==='air'&&n>0&&n<=5),
  touchdown:rows.filter(([n,p,ms,to])=>p==='air'&&to>n),
  settle:rows.filter(settle),start:rows.slice(0,22),
  still:rows.filter(([n,p],i)=>active(rows[i])&&p==='ready'&&!settle(rows[i],i)),
  lost:rows.filter(([,p])=>p==='lost'),
  revive:after.slice(4),total:rows.concat(after)
 }
}
function check(name){
 const [a,b]=sides.map(k=>read(name+'-'+k))
 const logic=x=>x.rows.concat(x.after).map(r=>[...r.slice(0,2),...r.slice(3)])
 assert.deepEqual(logic(a),logic(b))
 assert.deepEqual(a.sample,b.sample);assert.deepEqual(a.extra,b.extra)
 assert.equal(a.result.repaints,41);assert.equal(b.result.repaints,1)
 return [a,b]
}
const out={screens:{},checks:{}}
for(const level of [24,8]){
 const rgba=check('rgba-'+level)
 const trials=Array.from({length:reps},(_,i)=>check('run-'+(i+1)+'-'+level).map(sets))
 const table={},size=rgba[1].result.size.join('x')
 for(const name of Object.keys(trials[0][0])){
  const [before,after]=sides.map((_,i)=>stats(trials.flatMap(pair=>pair[i][name].map(r=>r[2]))))
  const delta=key=>round(100*(after[key]/before[key]-1))
  table[name]={before,after,meanChange:delta('mean'),p95Change:delta('p95')}
 }
 out.screens[size]={table,rounds:trials.map(pair=>pair.map(row=>stats(row.active.map(x=>x[2])))),
  surfaces:rgba.map(({allocations,maxSurface})=>({allocations,maxSurface})),boot:rgba.map(x=>x.boot)}
 out.checks[size]=rgba[0].sample.length+rgba[0].extra.length
}
const direct=check('direct')[0]
out.checks.direct=direct.sample.length+direct.extra.length
if(fs.existsSync(path.join(dir,'idle-1-before.json'))){
 const runs=Array.from({length:10},(_,i)=>{
  const pair=sides.map(k=>read('idle-'+(i+1)+'-'+k))
  assert.deepEqual(pair[0].sample,pair[1].sample)
  for(const a of pair)assert.equal(a.rows.length,202)
  return pair.map(d=>d.rows.map(r=>r[2]))
 })
 out.idle=sides.map((_,i)=>({
  first:stats(runs.map(p=>p[i][0])),
  opening:stats(runs.flatMap(p=>p[i].slice(0,22))),
  later:stats(runs.flatMap(p=>p[i].slice(22)))
 }))
}
const sweep=read('sweep'),stress=read('stress'),reverse=read('stress-reverse'),repeat=read('stress-repeat')
for(const s of [sweep,stress,reverse,repeat]){
 assert.equal(Math.max(...s.rows.map(r=>r.peak)),0)
}
assert.deepEqual(stress.builds,[...reverse.builds].reverse())
assert.deepEqual(stress.builds,repeat.builds)
for(const [i,row] of stress.rows.entries()){
 assert.equal(row.scene,reverse.rows[i].scene)
 assert.equal(row.scene,repeat.rows[i].scene)
 row.trials=[row.stats,[...reverse.rows[i].stats].reverse(),repeat.rows[i].stats]
 // Report the median of the three per-run values for each metric.
 row.stats=sides.map((_,j)=>[0,1,2].map(k=>row.trials.map(t=>t[j][k]).sort((a,b)=>a-b)[1]))
}
out.checks.sweep=sweep.rows.length
out.stress=stress
fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(out,null,2)+'\n')
for(const [size,o] of Object.entries(out.screens)){
 console.log(size)
 for(const [name,{before:a,after:b,meanChange,p95Change}] of Object.entries(o.table))
  console.log(name,a.n,a.mean,b.mean,meanChange,a.p95,b.p95,p95Change)
 console.log('active runs',o.rounds.map(p=>p.map(t=>t.mean)))
}
