// node A51.1-八城升空回归.cjs <built directory> <A51.0.RC1 directory>
// A53.6.RC1 uses A51.1.RC1 for the scope comparison.
// Both builds come from 构建工具/pack.cjs. No network or account access.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const [root,prev]=process.argv.slice(2).map(s=>path.resolve(s))
const get=k=>require(path.join(root,k))

const list=dir=>fs.readdirSync(dir,{recursive:true}).filter(f=>f!=='project.private.config.json'&&fs.statSync(path.join(dir,f)).isFile()).sort()
const performanceBuild=get('edition').version==='A53.6.RC1'
if(performanceBuild)assert.equal(require(path.join(prev,'edition')).version,'A51.1.RC1')
const a54=get('edition').version==='A54.3.RC1'
if(a54)assert.equal(require(path.join(prev,'edition')).version,'A53.6.RC1')
const allowed=a54?
 'celestial edition flight-hud game jovian-moons render sky spaceway/belt-sky spaceway/eye spaceway/galaxy spaceway/home-sky spaceway/outer-sky spaceway/render spaceway/rift spaceway/ring-sky spaceway/solar-system spaceway/uranus spaceway/voyage'.split(' ').map(n=>n+'.js').concat('project.config.json'):
 performanceBuild?
 'audio bamboo-grove changan city-art edition feedback game ground highlight island photo-view render riverside roofscape sky spaceway/eye spaceway/galaxy spaceway/island spaceway/outer-sky spaceway/points spaceway/porch spaceway/render spaceway/saturn vista'.split(' ').map(n=>n+'.js').concat('project.config.json'):
 'city-art city-routes city crossing edition ground lucky opening progress render route sky sprint'.split(' ').map(n=>n+'.js').concat('project.config.json')
const files=list(root)
for(const f of list(prev))assert(files.includes(f),f)
const changed=files.filter(f=>!fs.existsSync(path.join(prev,f))||!fs.readFileSync(path.join(prev,f)).equals(fs.readFileSync(path.join(root,f))))
assert.deepEqual(changed.map(f=>f.split(path.sep).join('/')).sort(),allowed.sort())
assert.equal(get('project.config.json').appid,'wx3e3065ae28a94a11')
assert.equal(get('preview-start'),0)
console.log('Checked scope of changes',changed.length)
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
  for(const n of [0,4,6,7,9,12,16,19,24,28,29]){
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
  assert.equal(view.hit(g,W/2-70,safe+135),'leaveCross')
  assert.equal(view.hit(g,W/2+70,safe+135),'repeat')
  for(const [x,y] of [[W/2,safe+135],[W/2,H*.5],[W/2,H*.8],[42,safe+27],[W/2+140,safe+135]])assert.equal(view.hit(g,x,y),null)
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


for(let city=4;city<=8;city++){
 const g=get('model').trial('A',0,city,1)
 for(let n=0;n<52;n++){
  g.n=n;g.time=10;g.landed=9;g.phase='air';g.jump={age:1,t:1,ok:false}
  const start=skyLevel(g)
  g.jump.ok=true;const contact=skyLevel(g)
  g.n++;g.phase='ready';g.landed=g.time
  assert(Math.abs(skyLevel(g)-contact)<1e-6,city+' / '+n)
  g.time+=.4;assert(start<contact&&contact<skyLevel(g))
 }
}
for(const city of [1,2,3]){
 const g=get('model').trial('A',0,city,1,2)
 for(let n=0;n<39;n++){
  if(n===42)continue
  g.n=n;g.time=10;g.landed=9;g.phase='air';g.jump={age:1,t:1,ok:false}
  assert.equal(skyLevel(g),n)
  g.jump.ok=true;const contact=skyLevel(g)
  g.n++;g.phase='ready';g.landed=g.time
  assert(Math.abs(skyLevel(g)-contact)<1e-6)
  g.time+=.32;assert.equal(skyLevel(g),n+1)
 }
}
const {camera}=get('vista')
const options=[{},...['changan','lake','bund','brooks','valley','karst'].map(k=>get(k).view),get('gorge')(false).view,get('gorge')(true).view]
let poses=0,mainDraws=0
for(const [w,h] of [[320,568],[360,780],[390,844],[430,932]]){
 for(const view of options){
  let last
  for(let i=0;i<=600;i++){
   const n=i*.05,a=camera(n,w,h,view,view!==options[0]),p=a.point
   const dx=p(80,0)[0]-p(0,0)[0],dz=p(0,80)[1]-p(0,0)[1]
   if(i===0)assert(dz/dx<.16)
   if(i===600)assert(dz/dx>.9)
   if(last){
    assert(a.turn>=last.turn&&a.scale<=last.scale)
    for(const [x,z,l] of [[0,0,0],[-150,20,120],[140,-70,46],[0,-850,0]]){
     const [u,v]=p(x,z,l),[X,Y]=last.point(x,z,l)
     assert(Math.hypot(X-u,Y-v)<.011*w,'camera jump '+[n,x,z])
    }
   }
   last=a;poses++
  }
 }
 const pen=createCanvas(w,h).getContext('2d'),bg=get('ground')(pen,w,h,{})
 for(const id of [1,2,3]){
  for(const i of id===1?[0,1,2,3]:[null]){
   for(const n of [0,5,6,6.7,7.25,8.99,9,10,16,20,24,27,30,33,39,44,48,51.95]){
    pen.clearRect(0,0,w,h)
    bg(n,2,id,n===10?2:-1,i)
    const {a,b,c,d,e,f}=pen.getTransform();assert.deepEqual([a,b,c,d,e,f],[1,0,0,1,0,0]);assert.equal(pen.globalAlpha,1)
    const data=pen.getImageData(0,0,w,h).data
    for(let y=0;y<h;y+=29)for(let x=0;x<w;x+=41)assert.equal(data[(y*w+x)*4+3],255)
    mainDraws++
   }
  }
 }
}
console.log({poses,mainDraws})
// Mix palettes and cities at one altitude. A different renderer cannot
// borrow the pixels of the last one, even after pause or a failed jump.
for(const mode of ['ok','throw']){
 let created=0
 global.wx={createOffscreenCanvas({width,height}){
  created++;if(mode==='throw')throw Error('no surface')
  return createCanvas(width,height)
 }}
 const ctx=createCanvas(W,H).getContext('2d')
 const trial=city.view(ctx,screen,get('sprites')(ctx)),bg=get('ground')(ctx,W,H,{})
 const draw=(id,n,t,slot=1)=>{
  if(id<10){const g=city.start(null,false,id);g.time=t;g.n=n;trial.place(g).scene(g,n)}
  else bg(n,t,id-10,-1,slot)
  return ctx.getImageData(0,0,W,H).data
 }
 const delta=(a,b)=>{
  let d=0
  for(let j=0;j<a.length;j+=11)d+=Math.abs(a[j]-b[j])
  return d*11/a.length
 }
 let worst=0
 for(const id of [7,4,5,6,8,3,11,12,13]){
  for(const n of [6.5,9,17.6,24,30]){
   const fresh=draw(id,n,2),cached=draw(id,n,2),moving=draw(id,n,3)
   worst=Math.max(worst,delta(fresh,cached))
   assert(delta(cached,moving)>.002,'frozen '+id+' at '+n)
   if(n!==24)continue
   const other=draw(id===11?11:id===8?4:8,n,2,3)
   assert(delta(other,cached)>7)
   draw(id,n,2);assert(delta(cached,draw(id,n,2))<.65)
  }
 }
 assert(worst<.65,worst);console.log(mode,{created,worst})
 delete global.wx
}


