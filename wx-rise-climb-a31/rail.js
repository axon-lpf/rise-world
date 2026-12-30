// Each window is contained in one rear-view segment. Never skip a checkpoint.
const orbit=require('./spaceway/model')
const {stops,scenes,visits}=require('./route')
const windows=[[160,195],[240,300],[420,440],[600,640],[670,715],[740,780],[790,860],[900,940],[950,975]]
const start=n=>windows.find(([a,b])=>n>=a&&n<b)?.[0]
// Unmarked saved flights always use the pre-A40 length.
function original(n){
 if(n===42||n===722)return 3
 if(start(n)==null)return 1
 for(let d=1;d<=3;d++){
  const k=n+d
  if(stops.includes(k)||scenes[k]||visits[k]||k===167||k===175||k===254||k===266)return d
 }
 return 3
}
// Open these five-step groups with the short leg, then bank into the stop.
const short=new Set([675,680,695,700,800,815,820,830,845,855,910,925,960,965])
// A40 also recorded two-step departures at 810 and 835.
const splitHistory=new Set([...short,810,835,920])
const step=(n,g)=>n===826&&g?.sling||n===696&&g?.beam?4:short.has(n)?2:original(n)
const changed=(n,d)=>d!==original(n)
function valid(d){
 const list=d.flights??[],power=d.rail??0
 if(!Array.isArray(list)||list.length>200||!Number.isInteger(power*2)||power<0||power>3)return false
 if(d.riftExit!=null&&(![740,755].includes(d.riftExit)||!list.includes(722)))return false
 if(d.relays!=null){
  if(typeof d.relays!=='object'||Array.isArray(d.relays))return false
  for(const k of Object.keys(d.relays)){
   const n=+k,len=d.relays[k]
   if(String(n)!==k||!list.includes(n))return false
   if(n===740||n===755){if(![5,8,12].includes(len))return false}
   else if(n===826||n===696?len!==4:!splitHistory.has(n)||len!==2)return false
  }
 }
 if(d.sling!=null&&(d.sling!==true||d.n!==826||power!==3||d.loss||!d.perfectHits))return false
 if(d.beam!=null&&(d.beam!==true||d.n!==696||power!==3||d.loss||!d.perfectHits))return false
 const c=d.carry
 const base=c?require('./stages')(c.n):d.from
 if(c&&(!['n','from','success','hits','extra','rail','prizes','stars'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0)||
  c.n<600||c.n>1200||base>d.n||base<d.from||c.rail%4||c.success+c.rail/4!==c.n-c.from||
  c.hits>c.success||c.hits>d.perfectHits||d.perfectHits-c.hits>d.success-c.success||
  c.extra>(d.extra||0)||c.extra%2||c.extra>2*Math.max(0,c.hits-10)||c.prizes>20000||
  c.stars!==c.success+c.rail+2*c.hits+c.extra+c.prizes))return false
 let cursor=base,extra=0,previous=-1
 const credit=n=>previous>=0&&start(n)!=null&&start(previous)===start(n)?3:0
 for(const n of list){
  const special=n===42||n===722||(n===740||n===755)&&d.relays?.[n]
  if(!Number.isInteger(n)||n<(special?cursor:Math.max(cursor,start(n))+3-credit(n))||original(n)<2)return false
  previous=n;cursor=n===722&&d.riftExit?d.riftExit:n+(d.relays?.[n]||original(n))
  extra+=cursor-n-1
 }
 const bonus=d.railBonus??0
 if(!Number.isInteger(bonus)||bonus<0||bonus>extra*4||bonus%4)return false
 if(power&&(d.loss||(d.n===722?power!==3:start(d.n)==null||d.n<Math.max(cursor,start(d.n))+power-credit(d.n))))return false
 if(list.length&&(d.sling&&cursor===826||d.beam&&cursor===696))return false
 return (!list.length||d.n>=cursor)&&d.success-(c?c.success:0)+extra===d.n-base
}
const enabled=(g,n=g.n)=>(start(n)!=null||n===722&&g.rail===3)&&!g.tour&&!g.daily&&!g.sprint
const carries=(g,n)=>enabled(g,n)&&start(n)!==n
const ready=g=>enabled(g)&&g.rail===3&&step(g.n,g)>1
function points(g,s,W,H,paint=false){
 const cam=require('./spaceway/terrain').attach(orbit.pose(s),s),path=orbit.pathFor(s)
 const project=require('./spaceway/render').project
 const pad=k=>{const p=path[s.n+k];return project(p.x,p.z,cam,W,H,cam.deck?.(p.index))}
 const d=paint&&g.n===920?fork(g,s,(g.hold||0)*orbit.CHARGE_MS).d:step(g.n,g),far=pad(d),foot=project(s.x,s.z,cam,W,H)
 const dir=foot.x<W/2?1:-1
 const near={x:foot.x+dir*W*.285,y:foot.y-H*.052}
 const aim=pad(1)
 near.x=dir>0?W-35:35
 near.y=Math.min(H*.81,Math.max(foot.y-H*.04,aim.y+H*.17))
 // The ordinary star can sit in front of the far rim. Leave its bobbing
 // range clear, keeping the far touch point on the actual deck.
 let star
 if(paint&&Math.abs(aim.x-far.x)<W*.19){
  const poly=require('./spaceway/render').projectedPad(path[s.n+1],cam,W,H)
  let l=W,r=0,top=H
  for(const p of poly){l=Math.min(l,p.x);r=Math.max(r,p.x);top=Math.min(top,p.y)}
  const w=r-l
  star={x:aim.x,y:top-w*.19,r:w*.148+2}
 }
 return {near,far,foot,pad,d,star}
}
// The label follows the deck, including any shift to avoid the foreground star.
function marker(W,far,gem,shift=0){
 const x=Math.max(42,Math.min(W-42,far.x+shift))
 let y=far.y-W*.04-15
 if(gem&&gem.y-gem.r<far.y+W*.04&&Math.abs(x-gem.x)<38+gem.r)y=Math.min(y,gem.y-gem.r-13)
 return {x,y}
}
const rimX=.082,rimY=.038
function select(g,s,W,H,x,y){
 if(!ready(g))return false
 const {near,far,pad,d}=points(g,s,W,H)
 if(Math.hypot(x-near.x,y-near.y)<=25)return true
 const dist=p=>Math.hypot(x-p.x,(y-p.y)*1.25)
 if(g.n===920){
  const remote=Math.min(dist(pad(2)),dist(pad(3)))
  return remote<=Math.min(30,W*.077)&&remote+5<dist(pad(1))
 }
 if(g.beam&&Math.hypot((x-far.x)/(W*rimX+2),(y-far.y)/(W*rimY+2))<=1&&
  Math.hypot(x-pad(1).x,y-pad(1).y)>W*.07)return true
 return dist(far)<=Math.min(28,W*.071)&&[1,2,3].every(k=>k===d||s.n+k>=orbit.pathFor(s).length||dist(far)+4<dist(pad(k)))
}
// A selected flight should read like its destination. Keep the original
// near-pad release range as a safety net, including off-centre starts.
const byDepth=n=>n>=600&&n<640||n>=670&&n<715||n>=790&&n<860||n>=900&&n<940||n>=950&&n<975
// At the moon only the selected rail splits. Bridge the gap between the
// two blue ranges so even a frame skipping the switch gets a valid flight.
function choiceY(H,bottom){return H-Math.max(10,bottom)-32}
function pickMoon(g,W,H,bottom,x,y){
 if(g.n!==920||!ready(g)||Math.abs(y-choiceY(H,bottom))>23)return 0
 if(Math.abs(x-W/2)<5)return null
 return Math.abs(Math.abs(x-W/2)-61)<=56?(x<W/2?2:3):0
}
function fork(g,s,ms){
 const lock=g.moonChoice
 const path=orbit.pathFor(s),a=depth(s,path[s.n+2]),b=depth(s,path[s.n+3])
 const d=lock||(ms<(a+b)/2?2:3)
 const limit=lock?aim(g,s,3).hi*orbit.CHARGE_MS:0
 return {d,a,b,lock,limit,between:ms>=a&&ms<=b}
}
const depth=(s,p)=>Math.round(100+100*(p.z-s.z))
function moonSafe(m,ms,z){
 if(m?.lock)return ms>=m.a-70&&ms<=m.limit
 return m&&(m.between||ms>m.b&&ms<=z.hi*orbit.CHARGE_MS)
}
function aim(g,s,d=step(g.n,g)){
 const z=orbit.landingWindow(s)
 if(!byDepth(g.n))return z
 const target=orbit.pathFor(s)[s.n+d]
 const center=depth(s,target)/orbit.CHARGE_MS
 const shift=center-z.center
 return {center,lo:z.lo+Math.min(0,shift),hi:z.hi+Math.max(0,shift)}
}
function travel(g,s,ms){
 if(!g.remote||!byDepth(g.n)||!ready(g))return ms
 const moon=g.n===920?fork(g,s,ms):null
 const z=orbit.landingWindow(s),a=aim(g,s,moon?.d),unit=orbit.CHARGE_MS
 let delta=ms-a.center*unit
 if(moon?.lock&&ms>moon.limit)return unit // Overcharge must never fall back to the other flight.
 if(moonSafe(moon,ms,a))delta=Math.max(-70,Math.min(70,delta))
 const side=delta<0?'lo':'hi'
 let distance=Math.abs(delta)
 if(distance>70){
  const outer=Math.abs(a[side]-a.center)*unit
  const inner=Math.abs(z[side]-z.center)*unit
  distance=distance>outer?inner+distance-outer:70+(distance-70)*(inner-70)/(outer-70)
 }
 return z.center*unit+Math.sign(delta)*distance
}
function launch(g,s,ms){
 if(!g.remote||!ready(g))return
 const j=s.jump,z=orbit.landingWindow(s)
 if(Math.abs(j.power-z.center)*orbit.CHARGE_MS>70+1e-8)return
 const d=g.n===920?fork(g,s,ms).d:step(g.n,g),p=orbit.pathFor(s)[s.n+d]
 if(g.n===920&&d===2)Object.assign(j,{glide:'moon',bend:.65})
 Object.assign(j,{ok:true,step:d,targetX:p.x,targetZ:p.z,endZ:p.z,touchdown:{x:p.x,z:p.z},duration:j.glide==='moon'?1.16:d===2?1.02:d===4?1.35:1.16})
}
const canLight=g=>g.n===695&&enabled(g)&&g.rail>=2
function markLight(g,s,W,H,x,y){
 if(!canLight(g))return
 const p=points(g,s,W,H).pad(1)
 if(Math.hypot(x-p.x,(y-p.y)*1.36)<=Math.min(42,W*.102))g.lightTap={x,y}
}
const wave=g=>g.n===615&&ready(g)
function markWave(g,s,W,H,x,y){
 if(!wave(g))return
 const {far,pad,star}=points(g,s,W,H,true),p=pad(1)
 const tag=marker(W,far,star)
 const label=Math.abs(x-tag.x)<=38&&Math.abs(y-tag.y)<=12
 const r=Math.hypot(x-far.x,(y-far.y)*1.25)
 if((!label&&r>Math.min(46,W*.122))||Math.hypot(x-p.x,y-p.y)<W*.104)return
 g.lightTap={x,y,wave:true,label,perfect:!label&&r<=W*.045}
}
const canBank=g=>g.n===825&&enabled(g)&&g.rail>=2
function finish(g,d,relay=false,light=false){
 g.beam=!!(g.n===696&&!d&&light&&g.reward.perfect&&g.rail>=2)
 g.sling=false
 if(!enabled(g)&&!d){g.rail=0;return}
 if(d){g.reward.leap=d;g.rail=g.reward.perfect?3:relay?0:2}
 else if(g.rail!==3)g.rail=Math.min(3,(g.rail||0)+(g.reward.perfect?1:.5))
 if(!carries(g,g.n))g.rail=0
 // Count the charge earned by the landing itself.
 g.sling=g.n===826&&!d&&g.rail===3&&g.reward.perfect
 if(g.rail!==3)delete g.railIntroAt
 else if(ready(g)&&g.railIntroAt==null)g.railIntroAt=g.n
}
// One rebound after a clean approach. Keep the regular hold available.
function spring(g){
 return (g.n===847||g.n===813)&&g.phase==='ready'&&ready(g)&&g.reward?.perfect&&g.reward.leap===(g.n===847?2:3)
}
function tapIsland(g,s,W,H,x,y){
 if(!spring(g)&&!(g.beam&&ready(g)))return
 const {foot}=points(g,s,W,H)
 if(Math.abs(x-foot.x)<W*.212&&Math.abs(y-foot.y-H*.025)<H*.058)
  g.footTap={x,y,age:g.time-g.landed}
}
const boost=age=>age>=.14&&age<=1.46
function rebound(g,ms,scene){
 const key=g.footTap
 g.footTap=null
 if(!key)return
 // The mark expires. A shortfall on its island still cancels until takeoff.
 const live=g.beam||spring(g)&&key.age<=1.8
 if(ms>200){
  if((g.beam||spring(g))&&orbit.fallsShort(scene,ms))return false
  return
 }
 if(!live||key.moved)return false
 if(g.beam){g.remote=true;return}
 return {perfect:boost(key.age)}
}
function paint(c,g,s,W,H,bottom){
 if((!enabled(g)&&!g.reward?.leap)||g.phase==='lost')return
 const {box,line,oval,label,star}=require('./art')(c),m=W/2,y=H-Math.max(10,bottom)-29
 const cyan='#88fff8',gold='#ffe192'
 function hint(msg,col=cyan,cy=y){box(m-117,cy-17,234,34,17,'#0a2248f5');label(msg,m,cy,14,col)}
 const flight=g.phase==='air'&&s.jump
 const bankIn=flight?.step&&flight.ok&&g.n+flight.step===825&&enabled(g)
 if(flight){
  if(flight.step)hint((s.jump.spring?(g.n===813?'借势跃向 ':'借势穿环  ·  '):g.beam?'乘光飞向 ':s.jump.step===4?'借力飞向 ':s.jump.glide==='moon'?'绕月飞向 ':'星轨飞跃  ·  飞往 ')+(g.n+s.jump.step)+' 阶')
  if(!bankIn)return
 }
 // Trace the spring's destination once, before the player commits.
 if(g.lightTap?.wave&&g.hold!==null){
  const a=g.lightTap,ms=g.hold*orbit.CHARGE_MS
  if(ms>200){
   if(orbit.fallsShort(s,travel(g,s,ms))){hint('已收力  ·  续按蓄力',cyan,y-38);return}
  }else{
   hint(a.moved||!g.remote&&!a.label?'未点中  ·  松手站稳':a.label?'点中标记  ·  松手落稳':a.perfect?'点中浪心  ·  松手飞跃':'点中外沿  ·  松手落稳',a.perfect?gold:cyan,y-38)
   return
  }
 }
 const light=canLight(g)
 if(bankIn||(canBank(g)||light)&&g.phase==='ready'&&(g.hold===null||!g.remote)){
  const {pad}=points(g,s,W,H),d=bankIn?flight.step:0,a=pad(d+1),b=pad(d+5)
  const age=bankIn?flight.age-flight.duration:Math.max(0,g.time-g.landed)
  const tip=Math.min(1,Math.max(0,light?(age-.13)*2.75:(age+.31)*1.85))
  if(!tip&&bankIn)return
  const k=Math.max(.45,1-Math.max(0,age-1)*.7)
  c.save()
  for(let i=0;i<=24;i++){
   const v=tip*i/24
   const x=a.x*(1-v)+b.x*v+W*(.072*(1-v)+.133*Math.sin(v*Math.PI))*(light?-1:1)
   const y=a.y+(b.y-a.y)*v
   c.globalAlpha=k*(.48+.52*(i/24)**3)
   if(i===24)star(x,y,6,gold)
   else oval(x,y,1.45,1.45,'#ffe29a')
  }
  if(!light&&tip===1&&g.rail<3){
   c.globalAlpha=.94
   box(b.x+9,b.y-11,57,22,10,'#482950ed')
   label('830 阶',b.x+37,b.y,13,gold)
  }
  c.restore()
 }
 if(bankIn)return
 if(light&&g.hold===null&&g.rail<3){hint('按住近岛  ·  踩准可乘光',gold);return}
 if(light&&g.lightTap&&!g.lightTap.moved&&g.hold!==null){hint('踩准近岛  ·  接住弧光',gold,y-29);return}
 if(canBank(g)&&g.rail<3&&g.hold===null){hint('踩准 826  ·  补满借力',gold);return}
 const landed=g.hold===null&&g.reward?.leap&&g.time-g.landed<1.2
 if(landed&&!ready(g)){
  hint('跨 '+g.reward.leap+' 阶  ★ +'+g.reward.gain+(g.rail===2?' · 保留两格星轨':' · 第 '+g.n+' 阶'),gold)
  return
 }
 if(g.footTap&&g.hold!==null){
  const ms=g.hold*orbit.CHARGE_MS
  if(ms<=200)hint(!g.beam&&g.footTap.age>1.8?'回弹结束  ·  续按跳近岛':g.footTap.moved?'已移出星纹':ms>150?'续按转为普通跳':g.beam?'松手乘光  ·  700 阶':'轻点回弹  ·  '+(g.n+step(g.n))+' 阶',gold,y-29)
  else if(orbit.fallsShort(s,ms))hint('已收力  ·  续按跳近岛',cyan,y-29)
  return
 }
 if(g.rail!==3||g.hold!==null&&!g.remote)return 
 if(!ready(g)){if(g.hold===null)hint(carries(g,g.n+1)?'先落在 '+(g.n+1)+' 阶 · 保留星轨':'跳到 '+(g.n+1)+' 阶 · 本段结束');return}
 const {near,far,foot,pad,d,star:gem}=points(g,s,W,H,true)
 const ms=(g.hold||0)*orbit.CHARGE_MS
 const moon=g.n===920?fork(g,s,ms):null
 const turn=moon&&(moon.a+moon.b)/2
 const fade=moon&&!moon.lock?orbit.smooth((ms-turn+95)/95):0
 const change=moon&&!moon.lock&&d===2&&ms>=turn-68
 const excess=moon&&ms>=aim(g,s,3).hi*orbit.CHARGE_MS-68
 const t=g.time
 const forkLight=(canBank(g)||light)&&g.hold===null
 c.save()
 const reboundReady=g.hold===null&&spring(g)&&t-g.landed<=1.8
 if(reboundReady){
  const phase=(t-g.landed-.12)/.72
  if(phase>0&&phase<1)for(let j=0;j<9;j++){
   const f=phase-j*.024
   if(f<=0)break
   const x=foot.x+(far.x-foot.x)*f+(near.x<m?1:-1)*W*.225*Math.sin(f*Math.PI)
   const y=foot.y+(far.y-foot.y)*f+W*.075*(1-f)
   c.globalAlpha=(1-j/9)*Math.min(1,(1-f)*6)
   if(!j)star(x,y,6,gold)
   else oval(x,y,2,2,gold)
  }
  c.globalAlpha=.23
 }else if(forkLight)c.globalAlpha=.55
 if(g.beam){
  for(let j=0;j<=26;j++){
   const v=(j+t*6%1)/27
   const px=foot.x+(far.x-foot.x)*v-W*.21*Math.sin(Math.PI*v)
   const py=foot.y+(far.y-foot.y)*v
   c.globalAlpha=.45+.55*Math.sin(Math.PI*v)
   if(j%8===1)star(px,py,4,gold)
   else oval(px,py,1.65,1.65,'#b1fffc')
  }
  c.globalAlpha=1
 }
 const tide=wave(g)&&g.hold===null
 if(tide){
  const age=t-g.landed
  c.save()
  c.lineCap='round'
  for(let i=0;i<6;i++){
   const f=Math.min(1,Math.max(0,age*2.05-i*.039)),k=Math.sin(Math.PI*f)
   const x=foot.x+(far.x-foot.x)*f+W*.235*k
   const y=foot.y+(far.y-foot.y)*f
   c.globalAlpha=(1-i/6)*(f===1?.64:1)
   c.lineWidth=i?2:3
   c.strokeStyle=i?cyan:'#f7ffff'
   c.beginPath();c.moveTo(x-W*.061,y)
   c.quadraticCurveTo(x-W*.028,y+W*.017,x,y-W*.004)
   c.quadraticCurveTo(x+W*.028,y-W*.024,x+W*.061,y)
   c.stroke()
  }
  c.globalAlpha=1
  star(far.x,far.y,7+Math.sin(t*6),gold)
  c.restore()
 }
 if(moon&&d===2&&!moon.lock){
  const b=pad(3)
  c.save()
  c.globalAlpha=(g.hold===null?.4*orbit.smooth((g.time-g.landed-.14)*3):.32)+.56*fade
  for(let i=1;i<18;i++){
   const v=i/18
   oval(near.x+(b.x-near.x)*v,near.y+(b.y-near.y)*v,1.45,1.45,gold)
  }
  c.restore()
 }
 for(let i=0;!g.beam&&!tide&&i<23;i++){
  const f=(i+(t*3)%1)/23
  let x=near.x+(far.x-near.x)*f+(near.x<m?-1:1)*Math.sin(f*Math.PI)*W*.16
  let y=near.y+(far.y-near.y)*f
  if(g.n===920){
   const bend=d===2?4*f*(1-f)*(1-fade):0
   x=near.x+(far.x-near.x)*f-W*.16*bend
   y-=H*.075*bend
  }
  if(!gem||Math.hypot(x-gem.x,y-gem.y)>gem.r+3)oval(x,y,i%5?1.6:3,i%5?1.6:3,i%5?cyan:'white')
 }
 c.strokeStyle=cyan;c.lineWidth=2
 const {x:tx,y:ty}=marker(W,far,gem,forkLight?(light?1:-1)*.119*W:0)
 c.save()
 if(gem&&gem.y-gem.r<far.y+W*.04){
  c.beginPath();c.rect(0,0,W,H)
  c.moveTo(gem.x+gem.r,gem.y);c.arc(gem.x,gem.y,gem.r,0,Math.PI*2,true);c.clip()
 }
 c.beginPath();c.ellipse(far.x,far.y,W*rimX,W*rimY,0,0,Math.PI*2);c.stroke()
 c.restore()
 if(reboundReady)c.globalAlpha=1
 else if(forkLight)c.globalAlpha=.91
 box(tx-38,ty-12,76,24,12,'#123868')
 star(tx-25,ty,7,gold);label(change?'换线中':excess?(d===2?'绕月':'直飞'):(g.n+d)+' 阶',tx+8,ty,14,cyan)
 if(reboundReady)c.globalAlpha=.64
 const radius=25+(reboundReady?0:Math.sin(t*4))
 oval(near.x,near.y,radius,radius,g.beam?gold:cyan)
 oval(near.x,near.y,22,22,'#123868');star(near.x,near.y-6,8,gold)
 label(g.beam?'乘光':d===4?'借力':g.reward?.leap?'接力':'飞跃',near.x,near.y+9,13,'#ffffff')
 if(g.beam){
  hint(g.hold===null?'轻点脚下或乘光  ·  到 700 阶':g.lightTap?.moved?'已移出  ·  松手取消':'松手乘光  ·  飞到 700 阶',gold)
  c.restore();return
 }
 if(g.hold===null){
  // Show the first instruction immediately. On a chain let the gain
  // register before repeating the caption. Both targets remain live.
  if(reboundReady)c.globalAlpha=1
  const intro=g.n===722||g.railIntroAt==null||!g.reward?.leap&&g.railIntroAt===g.n
  if(reboundReady)hint('轻点脚下星纹  ·  弹到 '+(g.n+d)+' 阶',boost(t-g.landed)?gold:cyan)
  else if(tide)hint('轻点远岛浪心  ·  到 '+(g.n+d)+' 阶',gold)
  else if(moon){
   const y=choiceY(H,bottom)
   for(const side of [-1,1]){
    const x=m+side*61,col=side<0?gold:cyan
    box(x-56,y-23,112,46,16,col)
    box(x-54,y-21,108,42,14,'#102745')
    label(side<0?'绕月 922':'直飞 923',x,y-7,16,col)
    label('按住蓄力',x,y+11,11,'#e0f2ff')
   }
  }
  else if(light)hint('按住近岛  ·  踩准可乘光',gold)
  else if(g.n===825)hint('踩准 826  ·  借力到 830',gold)
  else if(d===4)hint('借力已就绪  ·  按住飞到 830 阶',gold)
  else if(byDepth(g.n)&&g.reward?.leap&&t-g.landed<2.2){
   if(t-g.landed<.85&&g.reward.leap===4&&g.n===830)hint('借力成功  ·  跨过 4 阶',gold)
  }
  else if(intro||g.reward?.leap&&t-g.landed>=.34){
   hint(g.n===722?'引力星轨 · 按住飞跃到 725 阶':'按住'+(g.reward?.leap?'接力':'飞跃')+'到 '+(g.n+d)+' · 别处跳到 '+(g.n+1))
  }
 }
 else{
  if(moon?.lock&&g.lightTap?.moved){hint('已移出  ·  松手取消',gold,y-56);c.restore();return}
  const z=aim(g,s,d),power=g.hold
  const delta=Math.abs(power-z.center)*orbit.CHARGE_MS
  const ok=moonSafe(moon,power*orbit.CHARGE_MS,z)||delta<=70+1e-8,perfect=delta<=.09*orbit.CHARGE_MS/2.2
  const next=g.n+d,again=carries(g,next)&&step(next)>1
  const x=m-100,cy=moon?.lock?choiceY(H,bottom)-58:H-bottom-38
  box(m-114,cy-25,228,48,16,'#0b203ffa')
  const nearOK=!moon?.lock&&power>=z.lo&&power<=z.hi
  const warning=change?'续按直飞':excess?(ok?'即将过头':'蓄力过长'):moon&&!ok&&nearOK?'续按绕月':''
  const msg=warning||(ok||nearOK?'松手到 '+(g.n+(ok?d:1))+' 阶':power<z.center?'再按一会儿':'蓄力过长')
  label(msg,m-40,cy-10,15,perfect?gold:cyan)
  label(moon?.lock&&!ok?(d===2?'绕月':'直飞'):warning?(change?'弧线转直':excess?(ok?'快松手':'已越界'):'近台'):moon&&ok?(d===2?'绕月':'直飞')+(perfect?' · 完美':' · 两格'):ok?(perfect?(again?'金心可接力':'金心完美'):'青区飞跃'):nearOK?'近台':power<z.center?'青区飞跃':'',m+66,cy-10,12,gold)
  box(x,cy+4,200,8,4,'#485a76')
  if(byDepth(g.n)&&!moon?.lock)box(x+z.lo*200,cy+4,200*(z.hi-z.lo),8,4,'#8093b5')
  if(moon){
   const k=200/orbit.CHARGE_MS,zMoon=aim(g,s,3).hi*orbit.CHARGE_MS
   box(x+(moon.a-70)*k,cy+4,(zMoon-moon.a+70)*k,8,3,'#3e96a8')
   if(!moon.lock){
    line(x+(moon.a+moon.b)*.5*k,cy+4,x+(moon.a+moon.b)*.5*k,cy+12,'#102645',2)
    const xx=x+(d===2?moon.b:moon.a)*k
    box(xx-8.18,cy+4,16.36,8,2,'#bdac83')
   }
  }
  box(x+200*z.center-14.89,cy+4,29.78,8,3,cyan)
  box(x+200*z.center-8.18,cy+4,16.36,8,2,gold)
  line(x+power*200,cy+1,x+power*200,cy+15,'white',3)
 }
 c.restore()
}
module.exports={wave,markWave,pickMoon,canLight,markLight,spring,tapIsland,rebound,boost,windows,canBank,byDepth,paint,select,points,launch,finish,enabled,ready,step,valid,aim,travel,changed}





