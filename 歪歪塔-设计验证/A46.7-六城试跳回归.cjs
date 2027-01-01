// node 歪歪塔-设计验证/A46.7-六城试跳回归.cjs [folder] [baseline]
const path=require('node:path'),a=require('node:assert/strict')
const get=k=>require(path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'),k))
const c=get('crossing'),m=get('model'),r=get('route'),progress=get('progress'),guard=get('guard')
const base=process.argv[3]?require(path.resolve(process.argv[3],'route')).route:r.route
const empty=()=>{}
function step(g,ms){
 const n=g.n
 a(m.begin(g));m.charge(g,ms,empty);m.release(g,ms,empty)
 const j=g.jump
 a(j&&Number.isFinite(j.t))
 a(Math.abs(r.point(j,j.t).x-j.end)<1e-6)
 a(Math.abs(r.point(j,j.t).y-r.padAt(g,n+1).y)<1e-6)
 for(let i=0;g.phase==='air'&&i<130;i++)m.tick(g,1/30,empty)
 a(g.phase==='lost'||g.n===n+1)
 c.landed(g)
 return g.n>n
}
let seed=4605
const noise=Array.from({length:500},()=>Array.from({length:30},()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*2-1))
const data=[]
const center=g=>Math.round(g.zone.center*r.duration)
for(const id of (process.env.TOWNS||'7,3,6,4,5,8').split(',').map(Number)){
 const make=()=>c.start(null,false,id)
 const g=make(),time=[]
 a.equal(g.n,0);a.equal(g.crossing.end,30)
 a(!progress.save({setStorageSync(){a.fail('trial write')}},g,true))
 a.throws(()=>guard.pack(g))
 for(let i=0;i<=30;i++){
  const p=r.padAt(g,i),prior=r.padAt(g,i-1)
  a(p.x-p.width/2>=0&&p.x+p.width/2<=390)
  if(i<4||i===17||i===30)a.deepEqual(p,base[i])
  if(i){
   a.equal(p.y-prior.y,p.rise)
   a.equal(Math.sign(p.x-prior.x),i%2?1:-1)
   const z=g.zone
   for(const q of [z.lo+.0001,z.center,z.hi-.0001]){
    if(q<r.minPress/r.duration)continue
    const sample=r.shot(g.n,g.x,q,g)
    a(sample.ok);a(Math.abs(sample.end-p.x-sample.delta)<1e-7)
   }
   time.push(center(g));a(step(g,time.at(-1)));a(g.reward.perfect)
  }
 }
 a.equal(g.crossing.perfect,30);a(!m.begin(g))
 const h=make()
 for(let n=1;n<=30;n++){
  const stay=h.hearts
  const ms=n===17?93:1159
  a(!step(h,ms));m.retry(h,true,empty);a.equal(h.n,n-1);a.equal(h.hearts,stay)
  a(step(h,n===17?Math.round(get('recovery').aim(h).other.center*r.duration):center(h)))
  if(n===17){a(h.alt);a.equal(h.reward.prize,4)}
 }
 a.equal(h.crossing.miss,30)
 const rates=[100,140,160].map(delta=>noise.filter(row=>{
  const g=make()
  while(g.n<30)if(!step(g,Math.max(80,Math.round(g.zone.center*r.duration+delta*row[g.n]))))return false
  return true
 }).length)
 const stuck=[]
 for(let ms=80;ms<=1160;ms++){
  const g=make()
  while(g.n<16&&step(g,g.n<10?center(g):ms)){}
  if(g.n===16)stuck.push(ms)
 }
 // Offset the approach from both sides. Reuse only the state of an idle
 // trial and replace all mutable tally fields each time a probe starts.
 let fixedFromEdge=0
 for(let drift=-100;drift<=100;drift+=10){
  const start=make()
  while(start.n<10)a(step(start,time[start.n]+(start.n===9?drift:0)))
  for(let ms=80;ms<=r.duration;ms++){
   const q={...start,crossing:{...start.crossing}}
   while(q.n<16&&step(q,ms)){}
   if(q.n===16){fixedFromEdge++;break}
  }
 }
 a.equal(fixedFromEdge,0)
 const echo=make()
 while(echo.n<16&&step(echo,time[echo.n<10?echo.n:10+(echo.n-10)%3])){}
 const repeated={landed:echo.n,perfect:echo.perfectHits-10}
 const info={id,time,all:time.reduce((a,b)=>a+b),rates,constant:stuck.length,fixedFromEdge,repeated}
 data.push(info);console.log(JSON.stringify(info))
 a.deepEqual(rates.slice(0,2),[500,500])
 a.equal(stuck.length,0)
}
a.deepEqual(r.route,base)
for(const info of data)for(const other of data){
 if(info===other)continue
 const g=c.start(null,false,info.id)
 while(g.n<30&&step(g,other.time[g.n])){}
 console.log(info.id,'uses',other.id,'stopped at',g.n)
 a(g.n<=6)
}
