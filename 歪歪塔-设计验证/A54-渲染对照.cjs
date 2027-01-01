// node A54-渲染对照.cjs <baseline> [candidate]. Probe renderer only, no clock lock or game logic substitution.
// In memory files, no user saves. COUNT=1 instruments Canvas calls instead of wall time.
const path=require('node:path'),fs=require('node:fs'),a=require('node:assert/strict')
const {createCanvas,loadImage}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const dirs=process.argv.slice(2).map(x=>path.resolve(x)),noop=()=>{}
const W=390,H=844,dpr=+(process.env.DPR||1),count=!!process.env.COUNT,N=+(process.env.FRAMES||30)
const screen={W,H,safe:47,bottom:34,dpr}
let calls=0
function context(cv){
 const c=cv.getContext('2d')
 if(count)for(const op of ['fill','stroke','fillText','strokeText','drawImage','fillRect','clearRect','strokeRect']){
  const fn=c[op].bind(c);c[op]=(...v)=>{calls++;return fn(...v)}
 }
 return c
}
global.wx={createOffscreenCanvas({width,height}){
 if(process.env.DIRECT)throw Error('offscreen unavailable')
 const cv=createCanvas(width,height);context(cv);return cv
},getStorageSync:noop}
async function instance(dir){
 const get=f=>require(path.join(dir,f))
 const cv=createCanvas(W*dpr,H*dpr),ctx=context(cv),side={},space={}
 const files=get('spaceway/render').assetFiles
 for(const name of fs.readdirSync(path.join(dir,'assets')).filter(f=>!['moon.jpg','io.jpg','europa.jpg'].includes(f)))side[name.split('.')[0]]=await loadImage(path.join(dir,'assets',name))
 for(const [id,file] of Object.entries(files))space[id]=await loadImage(path.join(dir,'spaceway/assets',file))
 for(const key of ['dust','mars','galaxy','neptune','jupiter','titan'])space[key]=side[key]
 const r=get('render')(cv,ctx,side,screen),orb=get('spaceway/render').makeRenderer(ctx,screen,space)
 const main=get('model'),seg=get('spaceway/segment'),flight=get('spaceway/model')
 return function test([name,id,n,air]){
  const menu=name==='选城'||name==='首次打开'&&dir===dirs[0],g=main.trial('A',n,id,menu||name==='首次打开'?0:1)
  if(!menu&&name!=='首次打开')get('city').depart(g,true)
  if(id===1)g.daylight=1
  g.time=9;g.homeSeed=22
  const jump=seg.inFlightSegment(g)
  if(air){
   const ms=Math.round(jump?flight.landingWindow(seg.sceneFor(g)).center*flight.CHARGE_MS:g.zone.center*get('route').duration)
   seg.begin(g);seg.charge(g,ms,noop);seg.release(g,ms,noop)
   a.equal(g.phase,'air',name)
  }
  const scene=jump?seg.sceneFor(g):g
  return function frame(i,read=false){
   const t=air?(i+.5)/N*(jump?scene.jump.duration:g.jump.t):i/60
   g.time=scene.time=9+t
   if(air)scene.jump.age=t
   calls=0
   const start=performance.now()
   if(jump)orb.draw(scene,g,null,{mix:0})
   else r.draw(g,menu?'city':'',g.time,{selectedCity:null,changing:false})
   if(!menu&&!jump)r.opening.coach(g)
   ctx.getImageData(0,0,1,1)
   const cost=count?calls:performance.now()-start
   if(process.env.SHOTS&&i===Math.floor(N/2)){
    const out=path.resolve(process.env.SHOTS)
    fs.mkdirSync(out,{recursive:true})
    fs.writeFileSync(path.join(out,name+'-'+dirs.indexOf(dir)+'.png'),cv.toBuffer('image/png'))
   }
   return [cost,read?ctx.getImageData(0,0,cv.width,cv.height).data:null]
  }
 }
}
const scenes=[['首次打开',0,0],['街角等待',0,0],['火星',1,200,1],['木卫一',1,320,1],['冥王星',1,650,1],['黑洞待机',1,722],['选城',0,0],['上海静候',1,4],['上海起跳',1,6,1],['杭州起跳',2,12,1],['重庆起跳',3,9,1],['兰州起跳',4,7,1],['西安起跳',5,14,1],['成都起跳',6,5,1],['武汉起跳',7,8,1],['贵阳起跳',8,13,1],['云海',1,57,1],['近地',1,85,1],['月面',1,120,1],['木星',1,305,1],['土星环',1,419,1],['天王星',1,505,1],['侧视浮岛',1,532,1],['海王星',1,612,1],['星风',1,712,1],['黑洞',1,720,1],['银河',1,752,1],['回弹',1,825,1],['绕月',1,920,1],['归家',1,993,1]]
// For geometry and transition checks, compare a fresh mid-jump frame
// without a warm-up. A sweep is deliberately excluded from the timer suite.
if(process.env.SWEEP){
 a.equal(N,1)
 scenes.length=0
 for(let id=1;id<=8;id++)for(let n=0;n<=52;n++)scenes.push(['city'+id+'-'+n,id,n,1])
 for(const n of [119,120,127,240,300,305,310,418,419,420,498,505,609,669,715,717,718,720,721,723,735,739,740,741,745,746,747,749,751,752,753,754,757,758,759,775,799,825,919,920,921,972,973,980,989,990,993,997,998])scenes.push(['space-'+n,1,n,1])
}
const round=x=>+x.toFixed(3)
async function run(){
 const create=await Promise.all(dirs.map(instance)),rows=[]
 for(const scene of scenes){
  if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(scene[0]))continue
  const t=create.map(f=>f(scene)),d=t.map(()=>[])
  if(!process.env.SWEEP)for(let j=0;j<5;j++)for(const f of t)f(j)
  let maxMAE=0,peak=0,ratio=0
  for(let j=0;j<N;j++){
   const imgs=[],read=!!process.env.SWEEP||(count||process.env.COMPARE)&&j%5===1
   for(let k=0;k<t.length;k++){
    const i=(j+k)%t.length
    const [value,pixels]=t[i](j,read);d[i].push(value);imgs[i]=pixels
   }
   if(read&&imgs.length===2){
    const [x,y]=imgs;let total=0,changed=0
    for(let h=0;h<x.length;h++){
     const diff=Math.abs(x[h]-y[h]);total+=diff
     if(diff>12)changed++
     if(diff>peak)peak=diff
    }
    ratio=Math.max(ratio,changed/x.length);maxMAE=Math.max(maxMAE,total/x.length)
   }
  }
  const stats=d.map(arr=>{
   arr.sort((a,b)=>a-b)
   return [round(arr.reduce((s,v)=>s+v,0)/N),round(arr[Math.floor(N*.50)]),round(arr[Math.ceil(N*.95)-1])]
  })
  const row={scene:scene[0],stats,maxMAE:round(maxMAE),peak,above12pct:round(100*ratio)}
  rows.push(row);if(!process.env.SWEEP||row.maxMAE>.1||row.above12pct>.05)console.log(row.scene,...stats.map(s=>s.join('/')),row.maxMAE,row.above12pct)
 }
 if(process.env.SWEEP){
  console.log('sweep',rows.length,'worst',Math.max(...rows.map(r=>r.maxMAE)),Math.max(...rows.map(r=>r.above12pct)))
  a.equal(dirs.length,2)
  for(const r of rows)if(r.scene.startsWith('city'))a(r.maxMAE<.15&&r.above12pct<.2,JSON.stringify(r))
 }
 if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify({builds:dirs.map(dir=>path.basename(path.dirname(dir))),dpr,N,count,rows},null,2))
}
run().catch(e=>{console.error(e);process.exitCode=1})
