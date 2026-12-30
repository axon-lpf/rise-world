const {route,cap}=require('./route')
const pads={}
for(const i of [34,81,312,366,452,513,572,663,862,944,982])pads[i]=1
for(const i of [49,97,206,349,472,532,592,644,781,882])pads[i]=2
for(const i of [64,224,331,384,491,554,653,786,877,949])pads[i]=3
// One decision per fork. Both outcomes advance exactly one stage.
// Retain the original far-pad geometry and payout for existing saves.
const gold={title:'黄金',width:52,bonus:4,ink:'#ffb825',light:'#fff4a6'}
const rainbow={title:'彩虹',width:44,bonus:6,ink:'#e764b6',light:'#ffdeff'}
const secret={title:'星门',width:36,bonus:10,ink:'#7852ef',light:'#b8fffa'}
const forks={}
for(const i in pads)if(pads[i]===3)forks[i]=gold
for(const [type,targets] of [
 [gold,[17,209,352,463,523,645,731,941]],
 [rainbow,[33,79,237,314,369,444,481,506,542,571,661,739,867,945,990]],
 [secret,[46,582,668,892]]
]){
 for(const n of targets){pads[n]=3;forks[n]=type}
}
const branch=n=>forks[n]
const radius=n=>branch(n).width/2-11
const kindFor=(g,n)=>n===17&&g.sprint?0:pads[n]
const far=n=>route[n].x+96*Math.sign(route[n].x-route[n-1].x)
const phase=(g,t)=>(g.padPhase||0)+t*2.7
const expansion=46
const width=g=>route[g.n+1].width+expansion*.5*(1-Math.cos(phase(g,g.time)))
const narrow=(n,w)=>w<=route[n].width+10
function pausePads(g,dt){
 g.padPhase=(phase(g,-dt)+2*Math.PI)%(2*Math.PI)
}
function apply(g,j){
 const n=g.n+1,kind=kindFor(g,n)
 if(kind===1){
  j.span=width(g)
  j.ok=Math.abs(j.delta)<=j.span/2+5
  if(j.ok&&narrow(n,j.span))j.prize=2
 }
 if(kind===2&&Math.abs(j.delta)<=10)j.prize=2
 const spec=branch(n)
 if(kind===3&&!j.ok&&Math.abs(j.end-far(n))<=spec.width/2+5){
  j.alt=j.ok=true
  j.delta=j.end-far(n)
  j.perfect=Math.abs(j.delta)<=Math.round(spec.width*.19)
  j.prize=spec.bonus
 }
}
function view(c,paint){
 const {box,label,star,line,oval,poly}=require('./art')(c)
 const widths={}
 function tag(x,y,s,gold=false,pan){
  const w=pan==null?s.length*13+12:widths[s]||(widths[s]=Math.ceil(textWidth(s))+18)
  pan=pan||0
  x=cap(x,pan+w/2+7,pan+383-w/2)
  box(x-w/2,y-13,w,26,13,gold?'#552864ed':'#103554ed')
  label(s,x,y,13,gold?'#ffdf7e':'#d2fff9')
 }
 function textWidth(s){
  c.font='bold 13px "PingFang SC", "Microsoft YaHei", sans-serif'
  return c.measureText(s).width
 }
 function deck(n,x,y,t){
  const spec=branch(n),w=spec.width,a=x-w/2
  const grad=c.createLinearGradient(a,0,a+w,0)
  const colors=spec===rainbow?['#ff757e','#ffc44e','#fdff93','#74ffc9','#69deff','#bf82ff']:
   spec===secret?['#539fff','#b4fffb','#9a7aff']:['#ff912c','#fff68c','#ffb02f']
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
  if(n>=200){
   c.save();c.translate(0,y)
   poly([a,0,a+7,-5,x+6,-6,a+w,0,a+w-6,13,x-3,22,a+7,14],grad)
   c.lineJoin='round';c.strokeStyle='#41346a';c.lineWidth=2;c.stroke()
   poly([a,0,x-6,6,x-3,22,a+7,14],'#61256369')
   poly([x-6,6,x+7,5,x-3,22],'#ffffff88')
   poly([x+7,5,a+w,0,a+w-6,13,x-3,22],'#31206266')
   poly([a,0,a+7,-5,x+6,-6,a+w,0,x,6],'#fffffa55')
   line(a+2,0,a+w-2,0,'#fffde7',2)
   star(x+8,4,3+Math.sin(t*4),'#fffedf')
   c.restore();return
  }
  box(a,y-5,w,17,7,'#493067')
  box(a+1,y-4,w-2,12,6,grad)
  box(a+4,y-3,w-8,3,2,'#ffffffe0')
  for(let j=-1;j<2;j++)star(x+j*9,y+7,2.6,'#fffcea')
 }
 function emblem(n,x,y,t){
  const spec=branch(n),color=spec.light
  c.save();c.translate(x,y-31+Math.sin(t*3)*2)
  if(spec===secret){
   c.rotate(.7854)
   box(-15,-15,30,30,7,color);box(-13,-13,26,26,6,'#483092')
   c.rotate(-.7854)
   star(0,0,13+2*Math.sin(t*4),color);star(0,0,6,'white')
  }else if(spec===rainbow){
   const colors=['#ff799e','#ffe18b','#67ffe1']
   for(let i=0;i<3;i++){
    c.beginPath();c.arc(0,5,19-i*4,Math.PI,Math.PI*2)
    c.lineWidth=4;c.strokeStyle=colors[i];c.stroke()
   }
   star(0,5,10,'#fff8b7');star(0,5,6,'white')
  }else{
   poly([-17,-7,-8,0,0,-15,8,0,17,-7,12,10,-12,10],'#e88020')
   poly([-16,-10,-8,-2,0,-16,8,-2,16,-10,11,6,-11,6],color)
   star(0,0,6,'#ffac13')
  }
  c.restore()
 }
 function celebrate(g,x,y){
  if(!g.alt||!g.reward?.prize||g.phase!=='ready')return
  const spec=branch(g.n),u=(g.time-g.landed)/1.05
  if(!spec||u<0||u>1)return
  c.save();c.globalAlpha*=1-u*u
  const colors=spec===secret?['#c9faff','#b5a2fc','#fffbd3']:['#ff86b4','#ffec81','#67ffda','#90d7ff']
  if(spec===secret){
   c.save();c.translate(x,y-29);c.rotate(Math.PI/4)
   for(let j=0;j<3;j++){
    const h=26+u*44+6*j
    c.strokeStyle=colors[j];c.lineWidth=3
    c.beginPath();c.rect(-h,-h,h*2,h*2);c.stroke()
   }
   c.restore()
  }
  if(spec===rainbow){
   for(let i=0;i<4;i++){
    c.beginPath();c.arc(x,y+2,39+i*6+u*38,Math.PI,2*Math.PI)
    c.strokeStyle=colors[i];c.lineWidth=5;c.stroke()
   }
  }
  for(let j=0;j<12;j++){
   const theta=j*.285,r=23+Math.sin(u*2)*(45+j%3*15)
   star(x+Math.cos(theta)*r,y-8-Math.sin(theta)*r-u*16,6-3*u,spec===gold?spec.light:colors[j%colors.length])
  }
  c.restore()
 }
 function guide(x,y,w,px,far,wide){
  const a=w/2,hit=Math.abs(px-x)<=a+5
  if(hit){
   const glow=c.createRadialGradient(x,y,1,x,y,a)
   glow.addColorStop(0,far?'#dea0ffde':wide?'#95fff9bd':'#ffdf72df')
   glow.addColorStop(1,'#fffde200')
   c.save();c.translate(x,y);c.scale(1,17/a)
   oval(0,0,a,a,glow);c.restore()
   poly([x-a,y,x-a*.69,y-4,x+a*.68,y-4,x+a,y,x+a*.6,y+5,x,y+7,x-a*.68,y+4],far?'#dbafff':wide?'#abfff5':'#fff9a8')
   line(x-a+2,y,x+a-2,y,'white',2)
   for(const d of [-1,1])star(x+d*(a-4),y,6,'#fffef0')
  }
  return hit
 }
 function draw(g,r,t,plan,pan=0){
  const n=g.n+1,kind=kindFor(g,n),{x,y,w}=r
  if(!kind)return
  const space=n>=200,tagY=y+(space?60:45)
  const spec=branch(n),a=spec?far(n):x
  const fade=space&&g.phase==='air'&&g.jump.ok?1-cap((g.jump.age/g.jump.t-.28)/.38):1
  if(!space)pan=null
  if(kind===2||kind===3){
   c.save();c.globalAlpha*=fade
   const glow=c.createRadialGradient(a,y,3,a,y,46)
   glow.addColorStop(0,space?'#fff7b752':'#fff7b7');glow.addColorStop(.35,'#b479ff7a');glow.addColorStop(1,'#904aff00')
   c.fillStyle=glow;c.fillRect(a-46,y-46,92,92)
   for(let i=0;i<5;i++){
    const u=(g.time*.66+.2*i)%1
    star(a+27*Math.sin(i*5+u),y-47*u,5*Math.sin(u*Math.PI),'#fffce9')
   }
   c.restore()
  }
  if(spec)deck(n,a,y,t)
  const other=plan&&spec&&Math.abs(plan.end-a)<=spec.width/2+5
  const near=kind===1&&narrow(n,w)
  const hit=space&&plan&&guide(other?a:x,y,other?spec.width:w,plan.end,other,kind===1&&!near)
  c.save();c.globalAlpha*=fade
  if(kind===1){
   if(space){
    const s=(w-route[n].width)/expansion
    for(const d of [-1,1]){
     const edge=x+d*w/2
     poly([edge,y,edge-d*12,y+5,edge-d*(17+13*s),y+17,edge-d*7,y+12],near?'#ffb241':'#ffffff80')
     star(edge-d*(7+9*s),y+5,near?7:3,'#fffddd')
    }
   }else{
    box(x-w/2+2,y-4,w-4,12,6,near?'#ff8934':'#0ecbb7')
    for(const d of [-1,1]){
     const px=x+d*(w/2-8)
     for(let i=0;i<2;i++){
      const a=px-d*i*7
      line(a,y+2,a-d*4,y-2,'white',2)
      line(a,y+2,a-d*4,y+6,'white',2)
     }
    }
   }
   tag(x,tagY,n<40?(near?'窄台 +2':'呼吸台 · 窄时加分'):near?'窄时松手 +2':space?'收窄时 +2':'窄时松手有奖励',near,pan)
  }else if(kind===2){
   if(space){
    const hot=plan&&Math.abs(plan.end-x)<=10
    star(x,y,hot?21:17,'#7a3861')
    star(x,y,hot?17:14,'#ffbd27')
    star(x,y,hot?13:8,'#fffede')
   }else{
    box(x-13,y-7,26,21,6,'#43236a')
    star(x,y+2,12,'#ffce39');star(x,y+2,7,'#ffffcf')
   }
   tag(x,tagY,'踩中星心 +2',true,pan)
  }else{
   const reveal=spec!==secret||g.hold!=null||g.phase==='air'||g.retryAt===g.n
   if(reveal)emblem(n,a,y,t)
   else{
    oval(a,y-30,17,17,'#422570')
    label('?',a,y-30,21,'#bdfff7')
   }
   c.save()
   if(hit&&!other)c.globalAlpha*=.6
   tag(a,tagY,(reveal?spec.title:'隐藏')+' +'+spec.bonus,true,pan)
   c.restore()
   if(space&&other)c.globalAlpha*=.6
   tag(x,tagY,'近 · 稳',false,pan)
   if(!space&&plan){
    const onFar=Math.abs(plan.end-a)<=spec.width/2+5
    if(plan.ok||onFar){
     const px=onFar?a:x,half=(onFar?spec.width:w)/2
     line(px-half,y+18,px+half,y+18,'#082442',6)
     line(px-half,y+18,px+half,y+18,onFar?'#d6afff':'#fff5a3',3)
    }
   }
  }
  c.restore()
  if(space&&plan){
   oval(plan.end,y-5,5,5,hit?'#583370':'#203657')
   oval(plan.end,y-5,3.4,3.4,hit?'#fff':'#adc9de')
  }else if(plan){
   const px=plan.end
   oval(px,y-5,10,6,'#32205a')
   oval(px,y-5,7,4,'#fff')
  }
 }
 draw.deck=deck;draw.celebrate=celebrate
 return draw
}
function valid(d){
 if(d.alt!=null&&typeof d.alt!=='boolean')return false
 const caught=d.meteors==null?0:require('./meteor').total(d.meteors,d.from,d.n)
 if(caught<0)return false
 if(!require('./lucky').valid(d))return false
 const v=(d.prizes??0)-caught-(d.luckyPoints||0)
 if(!v)return v===0&&!d.alt
 if(!Number.isInteger(v)||v<0||v%2)return false
 let max=0
 for(const i in pads)if(i>d.from&&i<=d.n)max+=pads[i]===3?branch(i).bonus:2
 return v<=max&&(!d.alt||pads[d.n]===3&&v>=branch(d.n).bonus)
}
module.exports={valid,pads,branch,kindFor,radius,far,width,expansion,narrow,apply,view,pausePads}
