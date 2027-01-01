// node A49-天空与视差回归.cjs <A49.6> <A48.6>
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
  vals.push({p,intervals:[[0,5],[5,8],[8,14],[14,18],[18,24],[24,30]].map(a=>dy(...a)),curve:Array.from({length:31},(_,n)=>round(y(n))),earlyStep:dy(25,b?25.23:name==='gorge'?25.35:25.23)})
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
  assert(Math.abs(k-n-(city===3&&n<30?.35:.23))<1e-6)
  g.n++;g.landed=g.time;g.phase='ready'
  assert(Math.abs(k-skyLevel(g))<1e-6)
  g.time+=.32;assert(Math.abs(skyLevel(g)-g.n)<1e-6)
 }
}
console.log(JSON.stringify({frames,landings,lenses}))
