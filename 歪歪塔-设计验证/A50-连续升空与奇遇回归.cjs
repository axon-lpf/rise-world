// node A50-连续升空与奇遇回归.cjs <A50.3> <A49.6>
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,require('node:path').resolve(__dirname,'../../.rise-qa')]}))
const path=require('node:path'),assert=require('node:assert/strict')
const get=(k,b=0)=>require(path.resolve(process.argv[b+2],k))
const route=get('route'),model=get('model'),lucky=get('lucky'),no=()=>{}
let frames=0,landings=0
for(const seed of [1,2,3,4,5,6]){
 const list=[0,1].map(b=>{
  const M=get('model',b),g=M.trial('A',0,3,1)
  get('city',b).depart(g,true);g.luck=seed
  return {g,M,b}
 })
 for(let n=0;n<42;n++){
  for(const {g,M,b} of list){
   assert.equal(g.n,n)
   if(b===0&&[12,13,14,24,25,26,39,40,41].includes(n)){
    for(const [w,h,safe] of [[320,568,20],[360,780,36],[390,844,47],[430,932,53]]){
     const canvas=createCanvas(w,h),c=canvas.getContext('2d')
     const sky=lucky.make(c,w,h,safe)
     const l=g.landed
     for(let k=0;k<4;k++){
      const a={...g,phase:k>1?'air':'ready',time:l+[.44,1,1.15,1.42][k],hold:k===1?l+.6:null}
      if(k>1){const j=route.shot(n,g.x,g.zone.center,g);a.jump={...j,age:j.t*(k===2?.15:.75)}}
      c.clearRect(0,0,w,h);sky.sky(a,true)
      assert.equal(c.globalAlpha,1)
      const tr=c.getTransform();assert.deepEqual([tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],[1,0,0,1,0,0])
      if(k===0&&[0,3].includes(lucky.kind(a))){
       const data=c.getImageData(0,0,w,h).data
       const y=safe+(h<620?118:121)
       let hits=0
       for(let i=0;i<data.length;i+=4)if(data[i+3]>140){
        const u=(i/4)%w,v=Math.floor(i/4/w)
        if(Math.abs(u-w/2)<=122&&Math.abs(v-y)<22)hits++
       }
       assert.equal(hits,0,'banner '+[w,h,n,seed,hits])
       assert(data.some((v,i)=>i%4===3&&v>160))
      }
      frames++
     }
    }
   }
   const ms=Math.round(g.zone.center*route.duration)
   M.begin(g);M.charge(g,ms,no);M.release(g,ms,no)
   for(let j=0;j<100&&g.phase==='air';j++)M.tick(g,1/30,no)
   assert.equal(g.n,n+1)
   g.time+=.34
  }
  const [a,b]=list.map(r=>r.g)
  for(const key of ['n','stars','prizes','perfectHits','luckyPoints','hearts','guideCharges'])assert.equal(a[key],b[key],key)
  assert.equal(lucky.kind(a),get('lucky',1).kind(b));landings++
 }
}
const lenses={}
const sites={gorge:[0,16,51],karst:[-82,-69,145],valley:[0,56,38],lake:[-84,55,29],bund:[0,38,0],brooks:[50,39,57],changan:[0,0,90]}
const round=v=>+v.toFixed(2)
for(const [name,p] of Object.entries(sites)){
 const vals=[]
 for(const b of [1,0]){
  const design=get(name,b),view=name==='gorge'?design(false).view:design.view
  const y=(n,x=p)=>get('vista',b).camera(n,390,844,view,true).point(...x)[1]
  const dy=(u,w)=>round(y(w)-y(u))
  vals.push({p,intervals:[[0,5],[5,8],[8,14],[14,18],[18,24],[24,30]].map(a=>dy(...a)),curve:Array.from({length:31},(_,n)=>round(y(n))),earlyStep:dy(25,name==='gorge'?(b?25.35:25.39):25.23)})
  if(!b&&name==='gorge'){
   assert(dy(8,14)>8&&dy(14,18)>5)
   for(let i=50;i<200;i++)assert(y((i+1)/10)>y(i/10))
  }
 }
 lenses[name]=vals
}
const canvas=createCanvas(390,844)
const {skyLevel}=get('render')(canvas,canvas.getContext('2d'),{},{W:390,H:844,dpr:1,safe:47,bottom:34})
for(const city of [1,2,3]){
 for(let n=0;n<52;n++){
  const g={city,n,phase:'air',time:10,landed:9,jump:{age:1,t:1,ok:false}}
  assert.equal(skyLevel(g),n)
  g.jump.ok=true
  const k=skyLevel(g)
  assert(Math.abs(k-n-(city===3&&n<30?.39:.23))<1e-6)
  g.n++;g.landed=g.time;g.phase='ready'
  assert(Math.abs(k-skyLevel(g))<1e-6)
  g.time+=.32;assert(Math.abs(skyLevel(g)-g.n)<1e-6)
 }
}
const rt=get('render',1)(canvas,canvas.getContext('2d'),{},{W:390,H:844,dpr:1,safe:47,bottom:34})
const bridge=x=>get('vista').camera(x,390,844,get('gorge')(false).view,true).point(0,16,51)[1]
const levels=[rt.skyLevel,skyLevel]
const taps=[],seconds=[],measure={}
let checked=0
for(let n=1;n<=30;n++){
 const g=model.trial('A',0,3,1);get('city').depart(g,true)
 while(g.n<n-1){
  const ms=Math.round(g.zone.center*route.duration)
  assert(model.begin(g));model.charge(g,ms,no);model.release(g,ms,no)
  while(g.phase==='air')model.tick(g,1/60,no)
  assert.notEqual(g.phase,'lost')
 }
 const ms=Math.round(g.zone.center*route.duration),j=route.shot(n-1,g.x,ms/route.duration,g)
 taps.push(ms);seconds.push(j.t)
 const view=(v,x)=>x<0?v({city:3,n:n-1,phase:'air',time:5,landed:3,jump:{ok:true,age:j.t+x,t:j.t}}):v({city:3,n,phase:'ready',time:5+x,landed:5})
 const sample=levels.map((v,b)=>{
  let last=n-1,max=0
  for(let i=-Math.floor(j.t*1000);i<=320;i++){
   const x=view(v,i/1000)
   assert(x>=last-1e-9&&x<=n+1e-8,[i,x,n])
   if(b&&Math.abs(i)>=160)assert(Math.abs(x-view(levels[0],i/1000))<1e-8)
   max=Math.max(max,(x-last)*1000);last=x;checked++
  }
  const before=view(v,-.00001),land=view(v,0),after=view(v,.00001)
  assert(Math.abs(before+after-2*land)<1e-7)
  const dy=(a,b)=>+(bridge(view(v,b))-bridge(view(v,a))).toFixed(3)
  return [dy(-.1,0),dy(0,.1),dy(-j.t,.32),round(max)]
 })
 assert(Math.abs(sample[0][2]-sample[1][2])<.001)
 assert(sample[1][3]<=sample[0][3]+.01)
 measure[n]=sample
}
// Capture the visible name and check that aiming, launching or a new step
// doesn't reintroduce a plaque over the railway.
const messages=[]
for(const [w,h,safe] of [[320,568,20],[360,780,36],[390,844,47],[430,932,53]]){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d'),sky=lucky.make(c,w,h,safe)
 const fill=c.fillText.bind(c),labels=[]
 c.fillText=(s,x,y)=>{const t=c.getTransform();labels.push([s,t.a*x+t.c*y+t.e,t.b*x+t.d*y+t.f]);fill(s,x,y)}
 for(const n of [12,13,14])for(const age of [.3,1.3])for(const phase of ['ready','held','air']){
  const g={city:3,n,luck:2,x:150,landed:0,phase:phase==='air'?phase:'ready',hold:phase==='held'?0:null,time:age}
  if(g.phase==='air')g.jump={...route.shot(n,150,.5,g),age:.14}
  labels.length=0;c.clearRect(0,0,w,h);sky.sky(g)
  const name=labels.filter(a=>a[0]==='彩虹之桥')
  assert.equal(!!name.length,age<.88&&n===12&&phase==='ready')
  assert(name.every(t=>t[2]<h*.41))
  assert(!c.getImageData(0,Math.floor(h*.81)-16,w,32).data.some((a,i)=>i%4===3&&a))
  if(name.length)messages.push([w,h,name[0]])
 }
}
console.log(JSON.stringify({frames,landings,lenses,checked,measure,seconds,taps,messages}))

