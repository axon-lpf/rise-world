const get=k=>require('../wx-rise-climb-a31/'+k),m=get('model'),o=get('spaceway/model'),s=get('spaceway/segment'),r=get('rail'),h=get('spaceway/height-test'),v=get('spaceway/render'),a=require('assert/strict'),p=get('progress')
for(let mode=4;mode<5;mode++){
 h.config.mode=mode
 let min=1e6,dist=1e6
 for(const [W,H] of [[320,568],[390,844],[430,932]]){
 for(let n=160;n<170;n++)for(let edge of [-1,0,1]){
 const g=m.trial('A',n,2,1),z=s.sceneFor(g),offset=z.z+=edge*o.pathFor(z)[z.n].halfDepth,cam=h.attach(o.pose(z),z),path=o.pathFor(z);g.rail=3
 let prev
 for(let i=z.n;i<=z.n+2;i++){
  const pad=path[i],poly=v.projectedPad(pad,cam,W,H),y=poly.map(q=>q.y)
  const x=poly.map(q=>q.x),l=Math.min(...x),t=Math.min(...y),right=Math.max(...x),b=Math.max(...y)+(right-l)*.087
  if(i===z.n+1)a(l>0&&right<W)
  if(prev)min=Math.min(min,Math.max(l-prev.right,prev.l-right,prev.t-b,t-prev.b))
  prev={l,t,right,b}
 }
 if(r.ready(g)){
  const {near,far,pad}=r.points(g,z,W,H)
  for(let q of [near,far])a(r.select(g,z,W,H,q.x,q.y))
  a(near.x>=25&&near.x<=W-25&&near.y+25<H-46);const q=pad(1);a(!r.select(g,z,W,H,q.x,q.y))
  dist=Math.min(dist,Math.hypot(q.x-far.x,q.y-far.y))
 }
 }
 }
 console.log({mode,min,dist})
a(min>0&&dist>42)
}
const fx=()=>{}
for(let mode=4;mode<5;mode++){
 h.config.mode=mode
 const g=m.trial('A',0,2,1)
 while(g.n<170){
  const n=g.n
  const ms=Math.round(s.inFlightSegment(g)?o.landingWindow(s.sceneFor(g)).center*940:g.zone.center*get('route').duration)
  if(n>=160){
   const b=p.restore(p.encode(g))
   a(b)
   const floor=q=>{let z=s.sceneFor(q);return h.attach(o.pose(z),z).floor||0}
   a.equal(floor(g),floor(b))
   for(const err of [-230,-55,0,55,230]){
    let t=p.restore(p.encode(g));s.begin(t);s.charge(t,ms+err,fx);s.release(t,ms+err,fx)
    const z=t.spaceway,j=z.jump
    const cam=h.attach(o.pose(z,j.duration),z)
    if(cam.deck)a(Math.abs(cam.arc(j.duration)-cam.deck(z.n+1))<1e-9)
    while(t.phase==='air')s.tick(t,1/30,fx)
    a.equal(t.phase,j.ok?'ready':'lost')
    if(j.ok)a.equal(floor(t),floor(p.restore(p.encode(t))))
   }
  }
  s.begin(g);s.charge(g,ms,fx);s.release(g,ms,fx)
  while(g.phase==='air')s.tick(g,1/30,fx)
  a.equal(g.n,n+1)
 }
}
h.config.mode=0
console.log('resume, arc and landings OK')




