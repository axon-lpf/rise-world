// node A48-六跳与恢复回归.cjs <new> <old> [3]
const assert=require('node:assert/strict'),path=require('node:path')
const get=(k,old=false)=>require(path.resolve(process.argv[old?3:2],k)),R=get('route'),M=get('model'),P=get('progress'),old=get('progress',true)
const noop=()=>{},pad=(g,n=g.n)=>R.padAt(g,n),fresh=(city,legacy=false)=>{
 const g=M.trial('A',0,city,1)
 get('city').depart(g,!legacy)
 return g
}
const play=(g,ms=Math.round(g.zone.center*1160))=>{
 assert(M.begin(g));M.charge(g,ms,noop);M.release(g,ms,noop)
 for(let i=0;i<120&&g.phase==='air';i++)M.tick(g,1/60,noop)
}
const verify=(a,g)=>{
 assert(a);assert.equal(a.n,g.n);assert(Math.abs(a.x-g.x)<1e-8)
 assert.deepEqual(a.zone,g.zone);assert.equal(a.stars,g.stars)
 assert.deepEqual(pad(a),pad(g));assert.deepEqual(pad(a,a.n+1),pad(g,g.n+1))
}
const ids=process.argv[4]?[3]:[1,2,3]
for(let id of ids){
 const g=fresh(id),prev=fresh(id,true),prior=get('model',true).trial('A',0,id,1)
 get('city',true).depart(prior,true)
 const priorR=get('route',true)
 const legacyX=n=>priorR.padAt(prior,n).x
 const out={city:id,ms:[],width:[],rise:[],min:Infinity,miss:0,total:0},base={miss:0,total:0,min:Infinity}
 for(let n=0;n<=53;n++){
  assert.equal(g.n,n)
  if(n<4||n>=10)assert.deepEqual(pad(g),R.route[n])
  if(n===9){
   assert.deepEqual({...pad(g),width:R.route[9].width},R.route[9])
   assert(pad(g).width>=R.route[9].width)
  }
  assert.equal(g.stars,prev.stars)
  const before=P.restore(old.encode(prior))
  assert(before);assert(Math.abs(before.x-prior.x)<1e-8);assert.equal(before.n,n)
  assert.deepEqual(pad(before,n+1),priorR.padAt(prior,n+1));assert.deepEqual(before.zone,prior.zone)
  if(n<10){
   assert.equal(P.restore({...P.encode(g),riverwalk:4}),null)
   assert.equal(P.restore({...P.encode(g),ascent:undefined}),null)
  }
  if(n>=3&&n<=10){
   const data={},wx={getStorageSync:k=>data[k],setStorageSync:(k,v)=>data[k]=v}
   assert(P.save(wx,g,true));verify(P.load(wx),g)
   delete data[P.key];verify(P.load(wx),g)
   verify(P.restore(P.encode(g)),g)
   const guard=get('guard'),oldGuard=get('guard',true)
   verify(guard.unpack(guard.pack(g)),g)
   verify(guard.unpack(oldGuard.pack(prev)),prev)
   for(let d of [-1,1]){
    let a=P.restore(P.encode(g))
    a.x=pad(g).x+d*(pad(g).width/2-11)
    a.zone=R.windowFor(n,a.x,pad(a,n+1))
    verify(guard.unpack(guard.pack(a)),a)
    const b=oldGuard.unpack(guard.pack(a))
    assert(Math.abs(b.x-legacyX(n)-(a.x-pad(g).x))<1e-8)
    play(a);assert.equal(a.n,n+1)
   }
   const air=P.restore(P.encode(g))
   M.begin(air);M.release(air,Math.round(g.zone.center*1160),noop)
   assert.equal(air.phase,'air');verify(P.restore(P.encode(air)),g)
   const rollback=old.restore(P.encode(g));assert(rollback);assert(Math.abs(rollback.x-legacyX(n)-(g.x-pad(g).x))<1e-8)
   verify(P.restore(old.encode(prev)),prev)
   const miss=P.restore(P.encode(g));play(miss,1160);assert.equal(miss.phase,'lost')
   const lost=P.restore(P.encode(miss));assert.equal(lost.phase,'lost')
   if(lost.hearts){M.retry(lost,true,noop);assert.equal(lost.x,pad(lost).x);play(lost);assert.equal(lost.n,n+1)}
   M.retry(miss,false,noop);assert.equal(miss.n,R.lastStop(n));assert.equal(miss.x,pad(miss).x)
   assert.deepEqual(miss.zone,R.windowFor(miss.n,miss.x,pad(miss,miss.n+1)));play(miss);assert.equal(miss.n,R.lastStop(n)+1)
   verify(P.restore(P.encode(miss)),miss)
   if(n<=8){
    assert.equal(P.restore({...P.encode(g),x:-1}),null)
    for(let flag of ['daily','tour','sprint'])assert.deepEqual(pad({...g,[flag]:{}},n+1),R.route[n+1])
    for(let [q,res] of [[g,out],[prev,base]]){
     const here=pad(q),next=pad(q,n+1)
     for(let j=-1;j<=1;j++){
      const x=here.x+j*(here.width/2-11)
      const z=R.windowFor(n,x,next),w=1160*z.hi-Math.max(80,1160*z.lo)
      res.min=Math.min(res.min,w)
      if(!j&&res===out){
       out.ms.push(Math.round(1160*z.center));out.width.push(Math.round(w));out.rise.push(next.rise)
       let oldZone=R.windowFor(n,R.route[n].x)
       assert(w+.04>=(oldZone.hi-oldZone.lo)*1160,'n '+n+' w '+w)
      }
      for(let d=-240;d<=240;d+=5){
       let ms=Math.round(z.center*1160)+d
       if(ms<80||!R.shot(n,x,ms/1160,q).ok)res.miss++
       res.total++
      }
     }
    }
   }
  }
  for(let q of [prev,g])play(q)
  const B=get('model',true),ms=Math.round(prior.zone.center*1160)
  B.begin(prior);B.charge(prior,ms,noop);B.release(prior,ms,noop)
  while(prior.phase==='air')B.tick(prior,1/60,noop)
 }
 assert(out.min>=base.min&&out.miss<=base.miss)
 console.log(JSON.stringify({base,out}))
}
for(let n=0;n<=999;n++)assert.deepEqual(R.route[n],get('route',true).route[n])


