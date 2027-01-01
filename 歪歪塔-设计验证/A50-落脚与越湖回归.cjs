// Run inside .rise-qa. No game writes, renderer, network or storage.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]),get=k=>require(path.join(root,k))
const R=get('route'),M=get('model'),C=get('city'),noop=()=>{}
let seed=31415;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
function init(i){let g=M.trial('A',0,i,1);C.depart(g,true);return g}
function press(g,ms){
 assert(M.begin(g));M.charge(g,ms,noop);M.release(g,ms,noop)
 let f=0;while(g.phase==='air'&&f++<120)M.tick(g,1/60,noop)
}
const ideal=g=>Math.round(g.zone.center*R.duration)
function spans(s){
 let all=[];for(let i of s){let last=all.at(-1);if(last&&i===last[1]+1)last[1]=i;else all.push([i,i])}return all
}

const fixed=(i,n)=>{let g=init(i);while(g.n<n-1)press(g,ideal(g));return g}
const step=(g,m)=>{const h=g.perfectHits;press(g,m);return g.phase==='lost'?'X':g.perfectHits===h?'o':'P'}
let pairs=[[1,6],[1,9],[2,7],[2,9],[3,4],[3,7],[3,9]].map(([i,n])=>{
 const g=fixed(i,n)
 const ranges={ok:[],full:[]}
 for(let m=80;m<=1160;m++){
  let v=structuredClone(g)
  let a=step(v,m);if(a==='X')continue
  let b=step(v,m);if(b==='X')continue
  ranges.ok.push(m);if(a+b==='PP')ranges.full.push(m)
 }
 return {i,n,ok:spans(ranges.ok),full:spans(ranges.full)}
})
const landmarks=[[1,6],[2,9],[2,10],[3,4],[3,7]].map(([i,n])=>{
 const home=fixed(i,n),mid=ideal(home),pad=R.padAt(home,n-1),dest=R.padAt(home,n)
 const probes=[.06,.5,.94].map(p=>{
 const g=fixed(i,n-1),z=g.zone
 const m=p===.5?ideal(g):Math.round((z.lo*(1-p)+z.hi*p)*1160)
 const prev=step(g,m),x=g.x,aim=ideal(g),z2=g.zone
 const result=step(g,mid)
 return {m,prev,offset:+(x-pad.x).toFixed(1),dx:+Math.abs(dest.x-x).toFixed(1),aim,window:[z2.lo,z2.hi].map(s=>Math.round(s*1160)),result}
 })
 return {i,n,mid,probes}
})

const home=fixed(2,7)
function route4(seq){
 const g=structuredClone(home);let grades=''
 for(const ms of seq){let grade=step(g,ms);grades+=grade;if(grade==='X')break}
 return grades
}
const shake=seq=>{
 const entries=Array.from({length:81},(_,i)=>route4(seq.map((v,k)=>v+20*(Math.floor(i/3**k)%3-1))))
 return [entries.filter(r=>!r.includes('X')).length,entries.filter(r=>r==='PPPP').length]
}
const simplified=[[360,360,620,620],[350,350,600,600],[360,360,640,640],[357,367,616,663]].map(a=>[a,route4(a),shake(a)])

assert.deepEqual(simplified[0],[[360,360,620,620],'PPPP',[81,50]])
const positions=[]
for(const [w,h] of [[320,568],[360,780],[390,844],[430,932]]){
 const cam=n=>get('vista').camera(n,w,h,get('lake').view,true)
 const xy=(n,...v)=>cam(n).point(...v).map(a=>+a.toFixed(1))
 const points=[xy(7,44,118,6),xy(7,143,-41,25),xy(8,-70,55,29),xy(8,143,-41,25)]
 assert(points[0][0]<points[1][0]&&points[0][1]>points[1][1])
 positions.push({w,h,points})
}
console.log(JSON.stringify({pairs,landmarks,simplified,positions}))