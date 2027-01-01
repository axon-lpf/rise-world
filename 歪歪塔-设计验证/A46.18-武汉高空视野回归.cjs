// node A46.18-武汉高空视野回归.cjs <built directory> <A46.17 directory>
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const [root,prev]=process.argv.slice(2).map(s=>path.resolve(s))
const get=k=>require(path.join(root,k))
const allowed=['wuhan.js','edition.js','project.config.json']
const list=dir=>fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(path.join(dir,f)).isFile()).sort()
const files=list(root)
assert.deepEqual(files,list(prev))
assert.deepEqual(files.filter(f=>!fs.readFileSync(path.join(prev,f)).equals(fs.readFileSync(path.join(root,f)))),allowed.sort())
const city=get('crossing'),{height}=get('city-height')
assert.equal(height(0),0);assert.equal(height(30),1)
for(let n=0;n<300;n++)assert(height(n*.1)<height((n+1)*.1))
const names=['重庆','兰州','西安','成都','武汉','贵阳']
let paints=0,bars=0
for(const [W,H,safe,bottom] of [[320,568,20,0],[360,780,36,32],[390,844,47,34],[430,932,53,34]]){
 const ctx=createCanvas(W,H).getContext('2d')
 const words=[],text=ctx.fillText.bind(ctx)
 ctx.fillText=function(t,...args){words.push(t);text(t,...args)}
 const view=city.view(ctx,{W,H,safe,bottom},get('sprites')(ctx))
 view.menu(2)
 for(const name of names)assert(words.includes(name))
 for(let id=3;id<=8;id++){
  const g=city.start(null,false,id),scene=view.place(g)
  for(const n of [0,4,9,12,16,19,24,28,29]){
   g.n=n;g.time=3+n*1.4;g.landed=g.time-.15;g.reward={perfect:true}
   for(const phase of ['ready','air']){
    words.length=0;g.phase=phase
    view.hud(g)
    assert(!words.some(t=>names.some(name=>t.includes(name))))
    assert(words.includes('第 '+n+' 阶'));assert(!words.includes('30 阶'));bars++
    if(phase==='air'){
     // No persistent chip, including an empty track, below the stage number.
     ctx.clearRect(0,0,W,H)
     view.hud(g)
     assert(!ctx.getImageData(0,safe+50,W,48).data.some(v=>v!==0))
    }
   }
   g.phase='ready'
   for(const level of [n,n+.5]){
    ctx.clearRect(0,0,W,H);scene.scene(g,level)
    const {a,b,c,d,e,f}=ctx.getTransform();assert.deepEqual([a,b,c,d,e,f],[1,0,0,1,0,0])
    assert.equal(ctx.globalAlpha,1)
    const img=ctx.getImageData(0,0,W,H).data
    for(let y=0;y<H;y+=31)for(let x=0;x<W;x+=45)assert.equal(img[(y*W+x)*4+3],255)
    paints++
   }
   assert.equal(view.hit(g,42,safe+27),'leaveCross')
   assert.equal(view.hit(g,W/2,safe+68),null)
   assert.equal(view.hit(g,W/2,H*.77),'jump')
  }
  g.n=30;g.time+=1;words.length=0;view.hud(g)
  assert(words.some(s=>s.includes(names[id-3])))
 }
}
console.log('scene draws',paints,'HUD frames',bars)

const W=390,H=844,screen={W,H,dpr:1,safe:47,bottom:34}
const canvas=createCanvas(W,H),c=canvas.getContext('2d')
const {skyLevel}=get('render')(canvas,c,{},screen)
const view=city.view(c,screen,get('sprites')(c))
const route=get('route')
const main=get('ground')(c,W,H,{})
const gradient=c.createLinearGradient.bind(c)
let horizon=null
c.createLinearGradient=(x,y,X,Y)=>{
 if(horizon===null&&x===0&&y===0&&X===0&&Y>H*.6)horizon=Y
 return gradient(x,y,X,Y)
}
function checkSlope(id,draw){
 let first=0,prev=0
 for(let i=0;i<=30;i++){
  horizon=null
  draw(i)
  assert(Number.isFinite(horizon)&&horizon>prev,'bank must descend at '+id+' / '+i)
  if(i===0)first=horizon
  prev=horizon
 }
 assert(prev-first>H*.14)
 console.log(id,Math.round(first),Math.round(prev))
}
for(const id of [1,2,3])checkSlope('main '+id,i=>main(i,2,id,-1,1))
for(let id=3;id<=8;id++){
 const g=city.start(null,false,id),sc=view.place(g)
 if(id!==7)checkSlope('trial '+id,i=>sc.scene({time:2,n:i,landed:0},i))
 let previous=0
 for(let i=0;i<30;i++){
  g.n=i;g.time=12;g.landed=11;g.phase='air';g.jump={age:0,t:1,ok:true}
  const initial=skyLevel(g)
  assert(Math.abs(initial-previous)<1e-6)
  g.jump.age=1;g.jump.ok=false;assert.equal(skyLevel(g),initial)
  g.jump.ok=true;const contact=skyLevel(g)
  g.n++;g.phase='ready';g.landed=g.time
  assert(Math.abs(contact-skyLevel(g))<1e-7)
  g.time+=.32;previous=skyLevel(g)
  assert(initial<contact&&contact<previous)
  assert(Math.abs(previous-30*route.padAt(g,g.n).y/route.route[30].y)<1e-6)
 }
 assert.equal(previous,30)
}

const {camera}=get('wuhan')
const oldApp=require(path.join(prev,'project.config.json'))
assert.equal(oldApp.appid,get('project.config.json').appid)
assert.equal(get('preview-start'),0)
// At street level the deck is seen edge-on. From high up the near edge
// is visibly lower, both ends enter the frame and roofs hide facades.
for(const [w,h] of [[320,568],[360,780],[390,844],[430,932]]){
 let last=null,clear=1,lastWidth=1
 const oldView=require(path.join(prev,"wuhan"))
 for(let j=0;j<=600;j++){
  const n=j/20,{point:p,turn}=camera(n,w,h)
  const depth=p(0,21,52)[1]-p(0,-21,52)[1]
  const before=oldView.camera(n,w,h),after=camera(n,w,h)
  const relativeWidth=before.scale/after.scale
  if(n<=13)assert.equal(relativeWidth,1)
  assert(relativeWidth>=lastWidth)
  lastWidth=relativeWidth
  if(n===30)assert(relativeWidth>1.38)
  if(n===0)assert(Math.abs(depth)<1)
  if(n>=20){
   // Check visibility in actual screen pixels and in proportion to
   // the bridge. Its footprint now shrinks as more of the city enters.
   assert(depth>7.8&&depth*relativeWidth>w*.031)
   const [x1,y1]=p(-246,0,52),[x2,y2]=p(246,0,52)
   assert(x1>0&&x2<w&&y1>y2&&y2>h*.7&&y1<h*.89)
   // Compare projected depth to the width of the SAME square roof.
   // This cancels device letterboxing and near/far scale.
   const [x,y]=p(340,-340,60)
   const roofRatio=(y-p(340,-388,60)[1])/(p(388,-340,60)[0]-x)
   assert(roofRatio>.55)
   if(n===30)assert(roofRatio>.9)
  }
  if(n>=8)clear=Math.min(clear,p(263,-193,187)[1]/h)
  const samples=[p(263,-193,187),p(0,0,52),p(-246,0,52),p(246,0,52),p(0,-650)]
  if(last){
   assert(turn>=last.turn)
   for(let i=0;i<samples.length;i++){
    const [x,y]=samples[i],[X,Y]=last.samples[i]
    assert(Math.hypot(x-X,y-Y)<w*.006)
   }
  }
  last={turn,samples}
 }
 assert(clear>.615,'tower top '+clear)
 console.log(w,h,'spire below',clear,'final width ratio',lastWidth)
 const img=createCanvas(w,h).getContext('2d')
 const a=oldView(img,w,h),b=get('wuhan')(img,w,h)
 for(const n of [0,8,10,13,14,16,17.8,18,19,19.5,20,20.3,21,22.8,23,24,25,26,27,28,29,29.4,30]){
  const detail=scene=>{
   img.clearRect(0,0,w,h)
   scene.scene({time:12},n)
   const src=img.getImageData(0,0,w,h).data
   let sum=0,count=0
   for(let y=1;y<h;y+=3)for(let x=2;x<w;x+=3){
    const j=(y*w+x)*4
    assert.equal(src[j+3],255)
    if(y>h*.19&&y<h*.47){
     count++
     sum+=Math.abs(src[j]-src[j-8])+Math.abs(src[j+1]-src[j-7])
    }
   }
   return sum/count
  }
  const current=detail(b)
  if(n>=23){
   const old=detail(a)
   assert(current>old*1.25)
   if(n===30)console.log(w,'variation in distant buildings',old,current)
  }
 }
}
// Simulate a supported, missing or failing offscreen canvas. Hold the
// scene still, move, return to it. The cached scene must have the same
// location and must still animate water, clouds and vehicles.
for(const mode of ['ok','throw']){
 let created=0,uses=0
 global.wx={createOffscreenCanvas({width,height}){
  created++
  if(mode==='throw')throw Error('no surface')
  return createCanvas(width,height)
 }}
 const ca=createCanvas(W,H),ctx=ca.getContext('2d')
 const drawImage=ctx.drawImage.bind(ctx)
 ctx.drawImage=(...a)=>{uses++;drawImage(...a)}
 const renderer=get('wuhan')(ctx,W,H)
 function frame(n,time){
  renderer.scene({time},n)
  assert.equal(ctx.globalAlpha,1)
  return ctx.getImageData(0,0,W,H).data
 }
 let worst=0
 for(const n of [0,5,10,11.4,16,19,24,30,0]){
  const fresh=frame(n,3),cached=frame(n,3),moving=frame(n,5)
  let diff=0,changes=0
  for(let i=0;i<fresh.length;i++){
   diff+=Math.abs(fresh[i]-cached[i])
   if(moving[i]!==cached[i])changes++
  }
  worst=Math.max(worst,diff/fresh.length)
  assert(changes>1200)
 }
 assert.equal(created,1);assert.equal(uses,mode==='ok'?18:0)
 assert(worst<.65)
 console.log(mode,'offscreen draws',uses,'max mean channel delta',worst)
 delete global.wx
}
