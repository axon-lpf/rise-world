const {cap,route}=require('./route')
const {notice}=require('./rewards')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
const {level}=require('./flow')
const tau=2*Math.PI

// All distances are in logical pixels. The two views supply projected points,
// so the light follows the same flight and landing as the character.
module.exports=function starlight(c,{W,H,safe}){
 const {box,oval,star,poly,line,label}=require('./art')(c)
 const flow=require('./flow').make(c,W,H)
 const k=W/390
 const palette=['#ffffec','#ffdb67','#8affed','#fff5ae']
 function glow(x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function crown(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  poly([-10,-5,-4,0,0,-8,4,0,10,-5,7,5,-7,5],'#ffce50')
  line(-6,7,6,7,'#fff5b3',2)
  for(const a of [-1,0,1])oval(a*10,a?-5:-8,1.6,1.6,'#fffbe4')
  star(0,1,3,'#fffbe4')
  c.restore()
 }
 function sky(g){
  if(g?.n>=350&&g.n<371||g?.n>=456&&g.n<472||g?.n>=535&&g.n<575){
   const n=g.n
   const near=(start,end)=>ease((n-start)/5)*(1-ease((n-end+5)/5))
   const dim=Math.max(near(350,371),near(456,472),near(533,575))
   c.save();c.globalAlpha*=1-.84*dim
   skyEffects(g)
   c.restore()
   return
  }
  // Keep the combo trail above Titan, including through the side-view turn.
  if(g?.n===499&&g.phase==='air'&&g.jump?.tilt!=null){
   c.save();c.globalAlpha*=1-.94*ease(g.jump.tilt/.38)
   skyEffects(g)
   c.restore()
  }else if(g?.n>=500&&g.n<535){
   c.save();c.globalAlpha*=.35+.65*ease((g.n-524)/11)
   skyEffects(g)
   c.restore()
  }else if(g?.n>=420&&g.n<456){
   const high=1-ease((g.n-445)/11)
   c.save()
   c.scale(1,1-.37*high)
   c.globalAlpha*=1-.59*high
   skyEffects(g)
   c.restore()
  }else skyEffects(g)
 }
 function skyEffects(g){
  if(g?.n>=990)return
  const e=g?.skyEvent
  // Share the sky with journey events. Never stack two full celebrations.
  const n=g?.perfect
  if(n>=30){
   const first=n===30||n===50||n===100
   if(first||!e||g.time-e.start>=e.duration||g.combo===n&&n<110){
    flow.sky(g,aurora)
    return
   }
  }else flow.sky(g,aurora)
  if(!e||g.phase==='lost'||g.phase==='won')return
  const t=g.time-e.start
  if(t<=0||t>=e.duration)return
  const power=ease(t/.34)*ease((e.duration-t)/.86)
  c.save()
  if(g.n>=300&&g.n<306&&e.kind==='crown'&&e.repeat){
   if(require('./spaceway/flights')(g.n)?.rear(g)){c.restore();return}
   const body=require('./spaceway/jupiter').placement(g,g.n,W,H)
   if(body){
    if(g.jump?.pass?.rear)c.globalAlpha*=1-ease((body.r/W-.39)/.22)
    const size=body.r/(W*.372)
    c.translate(body.x,body.y)
    c.scale(size,size)
    c.translate(-W*.5,-H*.27)
   }
  }
  c.globalAlpha*=power
  if(e.kind==='shower')shower(t)
  else if(e.kind==='aurora'){
   // Keep the curtain above the planetary silhouettes and distant Sun.
   const high=ease((g.n-386)/12)*(1-ease((g.n-446)/12))+
    ease((g.n-571)/12)
   c.scale(1,1-.46*high)
   c.globalAlpha*=1-.21*high
   aurora(t)
  }
  else if(e.repeat&&(g.n>=420&&g.n<423||g.n>=500&&g.n<503)){
   // The sky already marks the crossing. Retain just the glints.
   for(let i=0;i<9;i++)star(W*(.095+i*.1),H*(.39+.061*Math.sin(i*2+t)),k*(2+i%4),'#c7fcff')
  }else halo(t,e.kind==='crown',e.repeat)
  c.restore()
 }
 function shower(t){
  for(let i=0;i<14;i++){
   const u=(t*(.4+i%3*.085)+i*.618)%1
   const x=W*(1.23-u*1.58),y=H*(.04+i%6*.049+u*.34)
   const w=W*(.13+i%4*.046),h=w*.47
   c.save();c.globalAlpha*=Math.sin(u*Math.PI)
   const tail=c.createLinearGradient(x,y,x+w,y-h)
   tail.addColorStop(0,'#fffef1');tail.addColorStop(.36,i%2?'#ffce63dc':'#7ffffcda')
   tail.addColorStop(1,'#fbffff00')
   poly([x,y-2*k,x+w,y-h,x,y+2*k],tail)
   glow(x,y,14*k,i%2?'#ffb130d9':'#3bdcffea')
   star(x,y,(4+i%3)*k,'#fffde0');c.restore()
  }
 }
 function aurora(t,soft=false){
  const shade=c.createLinearGradient(0,0,0,H*.70)
  shade.addColorStop(0,'#15185ba6');shade.addColorStop(1,'#15185b00')
  c.fillStyle=shade;c.fillRect(0,0,W,H*.70)
  for(let band=0;band<3;band++){
   const tint=['#62ffe0','#b19aff','#ffcb84'][band]
   const h=H*(.20+band*.085)
   const wave=x=>h+H*(.064*Math.sin(x*5.1+t*.95+band)+.018*Math.cos(x*10-t*.8+band))
   const light=c.createLinearGradient(0,h-H*.21,0,h+H*.08)
   light.addColorStop(0,tint+'00');light.addColorStop(.72,tint+'66');light.addColorStop(1,tint+'df')
   c.beginPath();c.moveTo(0,wave(0))
   for(let i=1;i<=48;i++)c.lineTo(W*i/48,wave(i/48))
   c.strokeStyle=tint+'bf';c.lineWidth=1.6*k;c.stroke()
   c.lineTo(W,h-H*.21);c.lineTo(0,h-H*.21);c.closePath();c.fillStyle=light;c.fill()
   if(!soft)for(let i=0;i<46;i++){
    const u=i/45,y=wave(u)
    line(u*W,y,u*W+9*k,y-H*(.044+.05*Math.sin(u*21+t+band)**2),tint+'38',k*1.6)
   }
  }
 }
 function halo(t,isCrown,repeat){
  const x=W*.5,y=repeat?H*.27:H*.42
  const opening=.42+.58*ease(t/.78),pulse=Math.sin(t*2.6)
  if(!repeat){
   const veil=c.createRadialGradient(x,y,0,x,y,H*.66)
   veil.addColorStop(0,'#29246700');veil.addColorStop(.55,'#49329759');veil.addColorStop(1,'#202558ae')
   c.fillStyle=veil;c.fillRect(0,0,W,H)
   glow(W*.12,y,W*.36,'#76fff6a0');glow(W*.86,y-H*.16,W*.53,'#ffc9898f')
  }
  for(let ring=0;ring<(repeat?1:2);ring++){
   c.save();c.translate(x,y);c.rotate((ring?-.36:.21)+pulse*.06)
   if(repeat){c.scale(.91,.35);c.globalAlpha*=.58}
   const a=W*(.54+ring*.07)*opening,b=H*(.133+ring*.023)*opening
   c.beginPath()
   for(let i=0;i<=72;i++){
    const angle=i*tau/72
    c.lineTo(a*Math.cos(angle),b*Math.sin(angle))
   }
   c.strokeStyle=ring?'#fdeda85c':'#adffff73';c.lineWidth=5*k;c.stroke()
   c.strokeStyle=ring?'#fff5af':'#cefff9';c.lineWidth=1.3*k;c.stroke()
   for(let i=0;i<15;i++){
    const angle=i*tau/15+t*(ring?.64:-.78)
    const px=a*Math.cos(angle),py=b*Math.sin(angle)
    const r=k*(i%5?2.8:7)*(1+.3*Math.sin(t*4+i))
    if(i%5===0)glow(px,py,3*r,ring?'#ffb634d9':'#5ceffee6')
    star(px,py,r,i%5?palette[i%4]:'#fffde1')
   }
   c.restore()
  }
  for(let i=0;i<(repeat?12:38);i++){
   const d=(t*.33+i*.3819)%1,angle=i*2.4+t*.07
   const px=x+Math.cos(angle)*W*d*.79,py=y+Math.sin(angle)*H*d*.56
   const r=k*Math.sin(d*Math.PI)*(2+i%5)
   star(px,py,r,palette[i%4])
  }
  if(isCrown){
   const cy=Math.max(safe+164,H*.295)+pulse*3*k
   if(!repeat){
    glow(x,cy,61*k,'#ffab28e1')
    crown(x,cy,k*2.45*opening)
   }
  }
 }
 // Light travels outwards from the contact point along the visible rim.
 // At an edge the nearer side finishes first, without crossing the board.
 function landing(g,foot,left,right,y){
  if(!g?.reward||g.phase!=='ready'||g.hold!==null)return
  const t=(g.time-g.landed)/.36
  if(t<0||t>=1||right<=left)return
  const perfect=g.reward.perfect,w=right-left,x=cap(foot,left,right)
  const color=perfect?'#ffce54':'#92fff5',reach=w*(1-(1-t)**3)
  c.save()
  c.globalAlpha*=(1-t*t)*.94
  for(const side of [-1,1]){
   const distance=side===1?right-x:x-left
   if(distance<1||reach>distance+w*.33)continue
   const head=x+side*Math.min(distance,reach)
   const tail=x+side*Math.max(0,reach-w*.33)
   line(tail,y,head,y,color,perfect?4:3)
   line(tail,y,head,y,'#ffffec',1.4)
   glow(head,y,perfect?12:8,color)
   if(perfect)star(head,y,5*(1-t),'#ffffec')
  }
  c.restore()
 }
 function feet(g,x,y,scale=1){
  if(g.phase!=='ready'||g.combo<3||g.hold!=null||g.n>=990||g.time-g.landed<.36)return
  const gold=g.perfect>=3
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(let i=0;i<6;i++){
   const angle=tau*i/6+g.time*2.3
   const px=39*Math.cos(angle),py=-6-6*Math.sin(angle)
   const r=2.8+2.5*Math.cos(2*angle+.5)
   if(r>4)glow(px,py,r*2,gold?'#ffb324df':'#5be3ffdc')
   star(px,py,r,gold?'#ffe45a':'#aaffff')
   if(r>2)star(px,py,r*.68,'#ffffed')
  }
  c.restore()
 }
 function trail(g,age,sample,scale=1,depth=false,fade=1){
  if(!g||g.phase!=='air'||age<=0||fade<=0)return
  const flare=g.flare>0,long=flare||g.combo>=15,rare=g.auroraTail&&!flare,gold=flare||g.perfect>=3
  const comet=route[g.n]?.kind==='comet'
  const e=g.skyEvent,life=e?g.time-e.start:Infinity
  const boost=e&&e.kind!=='shower'?ease(life/.25)*ease((e.duration-life)/.5):0
  if(!comet&&!long&&!rare&&!gold&&!boost)return
  const stage=level(g.perfect)
  const quiet=g.n>=990,feature=g.jump?.leap||depth&&(g.spaceway?.jump?.step||g.spaceway?.jump?.moon)
  const pulse=depth&&g.perfect>=5&&g.perfect<10&&!flare&&!feature&&!comet&&g.spaceway?.jump?.ok
  const length=Math.min(age,pulse?.31:quiet?.16:feature?.45:flare?.34:long?.27:.2)
  const n=long?17:12,points=[]
  const radius=(quiet?3:flare?6:pulse?6.3:gold?4.6:3.5)*scale*(1+.32*boost)
  for(let i=0;i<=n;i++)points.push(sample(age-i*length/n))
  // Use the local normal so a steep ascent has the same ribbon width as
  // a shallow one. In the rear view the wake always spreads left/right.
  for(let i=0;i<=n;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(n,i+1)]
   const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
   points[i].nx=depth?1:-dy/len
   points[i].ny=depth?0:dx/len
  }
  const start=points[0],end=points[n]
  const light=c.createLinearGradient(start.x,start.y,end.x,end.y)
  light.addColorStop(0,'#fffde6')
  light.addColorStop(.38,gold?'#ffda43':rare?'#77ffe2':'#9cffff')
  light.addColorStop(.76,rare?'#ad8bffe8':gold?'#ff9626c9':'#5edcffbf')
  light.addColorStop(1,'#b8ebff00')
  c.save();c.globalAlpha*=fade*ease(age/.09)*(quiet?.44:feature?1:depth?.68:.82)
  function ribbon(offset,width,color){
   c.beginPath()
   for(const side of [1,-1]){
    for(let j=0;j<=n;j++){
     const i=side>0?j:n-j,p=points[i]
     const v=i/n,d=radius*(offset*Math.sin(v*2.2)+side*width*(1-v))
     c.lineTo(p.x+p.nx*d,p.y+p.ny*d)
    }
   }
   c.closePath();c.fillStyle=color;c.fill()
  }
  ribbon(0,1.75,gold?'#ffa12c40':'#47fdec4d')
  ribbon(0,1,light)
  ribbon(0,.27,'#fffbe9e0')
  if(quiet){c.restore();return true}
  if(pulse){
   const beat=1+.35*Math.sin(age*18)
   ribbon(0,1.85,"#ffab284d")
   ribbon(0,.96,"#ffc344de")
   ribbon(0,.38,"#fff9cb")
   ribbon(-1.95,.4*beat,'#ffbd3bea')
   ribbon(1.95,.4*beat,'#fff3a1ec')
  }else if(g.perfect>=20){
   const a=stage.a,b=stage.b
   ribbon(0,1.55,a+'70');ribbon(0,.83,a);ribbon(0,.29,'#fffde2')
   ribbon(-1.8,.48,b);ribbon(1.8,.48,g.perfect>=50?'#b798ff':b)
   for(let i=3;i<n;i+=3){
    const p=points[i],d=scale*(15+9*Math.sin(i+g.time*5))*(i%2?1:-1)
    star(p.x+p.nx*d,p.y+p.ny*d,scale*(8-i*.23),i%2?a:b)
   }
  }else if(flare){
   ribbon(0,1.38,"#ff981dd9");ribbon(0,.82,"#ffdf49");ribbon(0,.34,"#ffffd3")
   ribbon(-1.55,.64,"#ffd331ee");ribbon(1.55,.55,"#ff9661ee")
   for(let i=3;i<n;i+=2){
    const p=points[i],d=scale*(14+10*Math.sin(i+g.time*6))*(i%4===1?1:-1)
    star(p.x+p.nx*d,p.y+p.ny*d,scale*6,'#ff9a18')
    star(p.x+p.nx*d,p.y+p.ny*d,scale*4,'#fffbe3')
   }
   ribbon(-2.15,.24,"#fff7b9");ribbon(2.15,.24,"#fff7b9")
  }else if(comet){
   ribbon(-2.2,.72,'#94fcffec')
   ribbon(2.4,.64,'#c5a4ffe6')
   for(const s of [-1,1])for(let j=4;j<n;j+=4){
    const p=points[j],off=radius*s*(2.4*Math.sin(j*2.2/n)+.38*Math.sin(age*24+j))
    star(p.x+p.nx*off,p.y+p.ny*off,scale*(5-3*j/n),'#fffee9')
   }
  }else if(rare||boost){
   ribbon(-1.4,.42,'#8bfff6cc')
   ribbon(1.4,.38,'#eabaffcf')
  }
  if(!pulse&&!flare&&g.perfect>=5&&!rare&&!boost&&!comet){
   ribbon(-1.55,.32,'#70fff6da')
   if(g.perfect>=10)ribbon(1.55,.38,'#d1a0ffff')
  }
  if(g.perfect<20&&!flare&&(long||boost||g.perfect>=5)){
   for(let i=3;i<n;i+=3){
    const p=points[i],d=scale*(9+4*Math.sin(i+g.time*6))*(i%2?1:-1)
    star(p.x+p.nx*d,p.y+p.ny*d,scale*(i%4+2),palette[i%4])
   }
  }
  c.restore()
  return true
 }
 // A single cue for both keepsakes and lamps. Never cover a charge or jump.
 function beacon(g,x,y,w,h){
  if(g.phase!=='ready'||g.hold!==null||(!g.unseenLamp&&!g.reward?.photo))return
  const px=x+w-12,py=y+h/2,age=g.time-g.landed
  const fresh=g.reward?.newLamp&&g.unseenLamp
  const pulse=fresh?ease(age/.5)*(1-ease((age-1.4)/.8)):0
  if(pulse){
   c.save();c.globalAlpha*=pulse
   glow(px,py,20,'#ffb62bce')
   c.restore()
  }
  star(px,py,5+2*pulse,'#ffda76')
  star(px,py,2+pulse,'#fffee0')
 }
 function tourProgress(g,y){
  const length=g.tour.end-g.from
  box(10,y,99,31,16,'#0c2a4deb')
  label('重游',35,y+14,12,'#8ef1e6')
  label(g.success+' / '+length,78,y+14,12,'#fff4d2')
  box(26,y+25,67,2,1,'#476880')
  if(g.success)box(26,y+25,67*g.success/length,2,1,'#7ef4df')
 }
 function banner(g,y){
  if(g.hold!=null||g.phase!=='ready')return
  if(g.rift)return
  if(g.tour&&g.phase==='ready'&&g.hold===null&&!g.success&&g.time<3.4){
   c.save();c.globalAlpha*=1-ease((g.time-2.45)/.95)
   box(W/2-92,y-15,184,30,15,'#0c264ce8')
   label((g.tour.target?'寻找':'重游')+'  ·  '+g.tour.title,W/2,y,14,'#ffebae')
   c.restore()
   return
  }
  const note=notice(g)
  if(!note||note.kind==='bank'||g.reward?.leap&&!g.reward.windRide&&note.kind==='score')return
  // Early rewards share the island window, so fast jumpers see both at once.
  if(g.n<=30&&g.reward?.newLamp&&g.unseenLamp)return
  const {age,kind}=note,plain=kind==='score'
  if(plain&&g.perfect>=2&&!g.daily&&!g.sprint&&!g.tour)return
  if(plain&&!g.tour&&!g.daily&&!g.sprint&&(g.reward?.charged||g.reward?.ripple||g.n===100||g.trip?.fresh&&g.time-g.trip.start<1.3))return
  // The badge beside the hero already counts this exact streak.
  const same=g.combo===g.perfect&&g.perfect>=3&&!g.daily&&!g.sprint&&!g.tour&&g.n!==100&&
   (g.perfect>=20||g.perfect%10<8&&!g.flare)
  if(plain&&(same||g.n>30&&!g.daily&&!g.sprint&&!g.tour&&g.combo>3&&g.combo%10!==0))return
  const text=same&&g.perfect>=20?note.text.replace(/^\d+ 连跳 · /,''):note.text
  const big=!plain||g.combo>=3
  const w=big?Math.min(W-44,plain?170:text.length>12?266:228):96,h=plain?32:40
  const pop=Math.sin(Math.PI*cap(age/.28))*.07
  c.save();c.globalAlpha*=1-ease((age-(g.reward?.moon?1.19:.79))/.43)
  c.translate(W/2,y+(1-ease(age/.18))*6);c.scale(1+pop,1+pop)
  if(plain){
   box(-w/2,-h/2,w,h,h/2,'#093561d6')
   label(text,0,0,14,'#fff5cd')
  }else{
   const warm=kind==='heart',cool=kind==='guide'||kind==='sky'
   const edge=warm?'#ffa69c':cool?'#8bfff5':'#ffda76'
   const fill=c.createLinearGradient(-w/2,0,w/2,0)
   fill.addColorStop(0,warm?'#92354d':cool?'#094e74':'#633967')
   fill.addColorStop(1,'#0b2146')
   box(-w/2,-h/2,w,h,h/2,edge)
   box(-w/2+1.3,-h/2+1.3,w-2.6,h-2.6,h/2,fill)
   const x=-w/2+21
   glow(x,0,17,edge+'66')
   if(kind==='crown')crown(x,0,.86)
   else if(warm||kind==='music')label(warm?'♥':'♪',x,0,19,edge)
   else{
    star(x,0,10,edge);star(x,0,5,'#fffef0')
    star(x+8,-6,3,'#fffbe1')
   }
   label(text,11,0,Math.min(16,(w-40)/text.length),'#fffbea')
  }
  c.restore()
 }
 return {sky,feet,landing,trail,banner,crown,beacon,tourProgress}
}
