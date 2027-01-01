// node A48-天空与视差回归.cjs <A48.6> <A47.6>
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
const lenses=[]
for(const name of ['gorge','bund','lake','changan','brooks','karst','valley']){
 const versions=[]
 for(let b of [1,0]){
  const cfg=get(name,b),v=(name==='gorge'?cfg(false):cfg).view
  const point=(n,p)=>get('vista',b).camera(n,390,844,v,true).point(...p)[1]
  const diff=(p,u=24,w=30)=>point(w,p)-point(u,p)
  const near=diff([0,90,45]),far=diff([0,-2800,0]),station=diff([-136,0,140],0,5)
  versions.push([near,far,near-far,station].map(n=>+n.toFixed(1)))
 }
 assert(versions[1][2]>versions[0][2])
 lenses.push({name,versions})
}
console.log(JSON.stringify({frames,landings,lenses}))
