// node A48-节奏与偏差回归.cjs <package>. No game writes, renderer, network or storage.
const path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]),get=k=>require(path.join(root,k))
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
function run(i,tape){
 const g=init(i),results=[]
 for(let k=0;k<3;k++)press(g,ideal(g))
 for(let k=0;k<6;k++){
  const ms=tape[k],p=g.perfectHits
  press(g,ms);results.push(g.phase==='lost'?0:g.perfectHits===p?1:2)
  if(g.phase==='lost')break
 }
 return results
}
function spans(s){
 let all=[];for(let i of s){let last=all.at(-1);if(last&&i===last[1]+1)last[1]=i;else all.push([i,i])}return all
}
const success=r=>r.length===6&&r.every(Boolean)
const incl=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i)

// 3^6 identical input perturbations across all trials, no auto-correction.
const test=(t,delta)=>{
 const result=[0,0,0,0]
 for(let v=0;v<729;v++){
  let ok=true
  for(let i=1;i<=3;i++){
   let a=(t||tapes[i].slice(3,9)).map((m,j)=>m+delta*(Math.floor(v/(3**j))%3-1))
   let out=run(i,a)
   result[i]+=+success(out);ok&&=success(out)

  }
  result[0]+=+ok
 }
 return result
}

for(let t of [tapes[0].slice(3,9),[500,470,500,470,500,470],[500,400,500,500,400,500],null]){
 const row={t,base:[1,2,3].map(i=>run(i,t||tapes[i].slice(3,9))),wobble:[10,20,30,40,60].map(d=>test(t,d))}
 if(!t&&row.wobble[1][0]!==729)throw Error("six-jump tolerance")
 console.log(JSON.stringify(row))
}
for(let i=1;i<=3;i++){let ms=[];for(let k=80;k<=1160;k++)if(success(run(i,Array(6).fill(k))))ms.push(k)
console.log(JSON.stringify({i,stable:spans(ms)}))}
