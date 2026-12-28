// Contact and spring recovery use the animation clock only. A new press wins.
function spring(age,perfect){
 if(age<=0||age>=.35)return 0
 const u=Math.min(1,age/(perfect?.29:.35))
 return Math.sin(u*9.6)*(1-u)**2*(perfect?1.12:.94)
}
const rates=[1,1,1.06,1.12,1.19,1.26,1.32,1.38,1.44,1.5]
// Use a rising set of pitch ratios on the existing landing sample.
const steps=[1,1.0595,1.1225,1.1892,1.2599,1.3348,1.4142,1.4983,1.5874,1.6818]
function pitch(count){
 if(count>=20)return steps[count%10]*(count>=100?1.1:count>=50?1.06:count>=30?1.03:1)
 return rates[Math.min(9,count)]
}
function tier(n){return n>=10?3:n>=5?2:n>=3?1:0}
const hues=['#ffda70','#ffbd38','#61fff1','#e3b0ff']
const shadows=['#603c23','#773313','#12485a','#4c2868']
function make(c,W,H){
 const ripple=require('./ripple').view(c,W,H)
 const flow=require('./flow').make(c,W,H)
 const {oval,line,star,box,label,poly}=require('./art')(c)
 // Both views place the light behind the character and the callout below the pad.
 function launch(g,x,y){
  const a=g.jump.age/.22
  if(a>=1)return
  const color=g.perfect>=3?'#ffbc36':'#54fada'
  c.save();c.translate(x,y);c.globalAlpha*=1-a*a
  for(const d of [-1,1]){
   const r=d*(11+36*a)
   line(r*.52,0,r,-3-a*6,color,4*(1-a))
   line(r*.52,0,r,-3-a*6,'#ffffef',1.6*(1-a))
   oval(r,-3-a*6,3-2*a,3-2*a,'#fffbe3')
  }
  c.restore()
 }
 function burst(g,x,y,k=1){
  const age=g.time-g.landed
  if(!g.reward||g.phase!=='ready'||g.hold!==null||age<0||age>=.62)return
  if(g.n>=990)return
  const n=g.perfect,i=tier(n),p=g.reward.perfect
  const heavy=g.n>300&&g.n<400
  const accent=p?hues[i]:'#87fff6',major=n===3||n===5||n===10||n===20
  c.save();c.translate(x,y);c.scale(k,k)
  const u=Math.min(1,age/(major?.61:p?.47:.31)),a=1-(1-u)**3
  c.globalAlpha*=1-u*u
  if(u<1){
   if(heavy){
    // Dense, low dust wave. Stop the instant a new charge begins.
    const life=Math.min(1,age/.34),spread=1-(1-life)**3
    c.save();c.globalAlpha*=1-life
    for(const d of [-1,1])for(let j=0;j<6;j++){
     const dx=d*(14+(38+10*j)*spread),dy=-3-(j%3+1)*5*Math.sin(Math.PI*life)
     oval(dx,dy,9+5*spread,4+j%3,j%2?'#ffd084cc':'#fff1c4c9')
    }
    c.restore()
   }
   c.save();c.scale(1,heavy?.135:.22)
   const ring=(r,w,col)=>{
    c.beginPath();c.arc(0,0,r,0,Math.PI*2)
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   ring(13+(p?56+i*7:40)*a,5-3*a,accent)
   if(i)ring(9+(39+i*5)*a,2.3,'#fff9c7')
   c.restore()
   for(const side of [-1,1]){
    const count=p?major?4+i:3:2
    for(let j=0;j<count;j++){
     const d=(j+.5)/count,dx=side*(10+(1-d*.61)*(58+i*8)*a)
     const dy=-5-(12+d*(p?74:34))*(heavy?.64:1)*u+(p?56:37)*u*u
     const r=(1-u*.72)*(j%2?4:6)
     if(p)star(dx,dy,r+1.6,'#7e451f77')
     if(p)star(dx,dy,r,j%2?'#fffdea':accent)
     else oval(dx,dy,r*.62,r*.43,'#cafffa')
    }
    if(major){
     // Curving fans trace the path of the brightest stars.
     for(let j=0;j<3;j++){
      const t=Math.max(0,(u-j*.065)/(1-j*.065))
      let px=side*10,py=0
      for(let f=1;f<=12;f++){
       const v=t*f/12
       const tx=side*(10+(116-21*j)*(1-(1-v)**2))
       const ty=-(106+49*j)*v+116*v*v
       if(f>6){
        line(px,py,tx,ty,shadows[i]+'77',(f-6)*.6+1.7)
        line(px,py,tx,ty,j===1?'#ffcf42':accent,(f-6)*.6)
       }
       px=tx;py=ty
      }
      star(px,py,12-5*t,shadows[i]+'bc')
      star(px,py,10-5*t,j===1?'#ffdb52':accent)
      star(px,py,6-4*t,'#fffde6')
     }
    }
   }
  }
  c.restore()
 }
 function aura(g,x,y,k=1){
  if(!g||g.n>=990||g.hold!=null||g.phase==='won')return
  if(g?.ripple&&g.phase!=='lost')return ripple.glow(g,x,y,k)
  if(!g||g.phase==='lost'||(!g.flare&&g.perfect<3&&!g.reward?.charged))return
  const t=g.time,age=t-g.landed,hot=g.flare>0,near=g.perfect%10>=8
  c.save();c.translate(x,y);c.scale(k,k)
  if(g.phase==='air')c.globalAlpha*=.34
  if(hot||near){
   const r=(hot?63:45)+6*Math.sin(9*t)
   const halo=c.createRadialGradient(0,-30,6,0,-30,r)
   halo.addColorStop(0,'#fffce1');halo.addColorStop(.45,hot?'#ffbc29c4':'#ffde5977');halo.addColorStop(1,'#ff911100')
   c.fillStyle=halo;c.fillRect(-r,-30-r,2*r,2*r)
  }
  if(hot&&g.phase==='ready'&&age<.48){
   c.save();c.translate(0,-29);c.rotate(t*.68)
   for(let i=0;i<12;i++){
    c.rotate(Math.PI/6)
    poly([27,-6,54+9*Math.sin(i*3+t*5),0,27,6],'#fff5ad9e')
   }
   c.restore()
   star(0,-76+3*Math.cos(t*6),12,'#ff8926')
   star(0,-76+3*Math.cos(t*6),9,'#fff8ba')
  }
  if(g.perfect<50&&(hot||g.perfect>=3)){
   const count=hot?9:near?6:g.perfect>=5?4:2
   for(let i=0;i<count;i++){
    const a=t*3+i*6.283/count,px=Math.cos(a)*(hot?49:39),py=-29+Math.sin(a)*28+px*.35
    const size=4+(hot?6:2)*Math.abs(Math.sin(4*t+i))
    star(px,py,size,'#f58116');star(px,py,size*.69,'#fffbd6')
   }
  }
  if(g.phase==='ready'&&age<.54&&(g.reward?.charged||g.flare===5)){
   const u=age/.54
   c.globalAlpha*=(1-u)**2
   for(let i=0;i<2;i++){
    c.save();c.scale(1,.26);c.beginPath();c.arc(0,0,17+(i?125:165)*u,0,6.284)
    c.strokeStyle=i?'#ffbe36':'#fffac0';c.lineWidth=9-i*3;c.stroke();c.restore()
   }
  }
  c.restore()
  if(!hot&&g.phase==='ready'&&age>.38)flow.orbit(g,x,y,k)
 }
 function rain(g,mapAlpha=0){
  if(!g||g.rainAt==null||g.n>=990||g.hold!=null)return
  const age=g.time-g.rainAt
  if(age<0||age>1.85)return
  c.save()
  for(let i=0;i<(g.perfect>=30?10:20);i++){
   const u=(age-i%9*.095)/(.7+i%5*.07)
   if(u<0||u>1)continue
   const x=W*((i*.618)%1+.12-.24*u),y=H*(.08+u*.65),r=4+i%5
   const overlap=mapAlpha&&Math.min(1,Math.max(0,(.55-x/W)*8),Math.max(0,(.51-y/H)*9))
   c.globalAlpha=.91*Math.sin(Math.PI*u)*(1-.94*mapAlpha*overlap)
   line(x+15,y-48,x,y,'#ffb63199',3);line(x+14,y-45,x,y,'#fffbd2',1.3)
   star(x,y,r*1.22,'#ff9425');star(x,y,r*.71,'#fffcd1')
  }
  c.restore()
 }
 function badge(g,x,y){
  if(g.n>=990||g.reward?.windRide||g.reward?.moon)return
  const note=require('./rewards').notice(g)
  if(note&&note.kind!=='score')return
  if(require('./spaceway/relay').enabled(g)||g.rift||g.n===722&&!g.daily&&!g.sprint&&!g.tour)return
  if(g.reward?.leap||g.rail===3||g.hold!=null||g.reward?.moon&&g.reward?.charged||require('./meteor').active(g)||g.n===100||g.n===3&&g.reward?.newLamp||g.ribbon?.t===g.landed&&g.time-g.landed>.74)return
  if(g.time-g.landed>=.7&&require('./lucky').kind(g)===2)return
  if(ripple.badge(g,x,y)||flow.badge(g,x,y))return
  const age=g.time-g.landed
  if(g.phase==='ready'&&(g.flare||g.reward?.finale&&age<1.25||g.perfect%10>=8&&g.perfect%10<=9&&age<1.25)){
   const cx=Math.max(78,Math.min(W-78,x)),cy=Math.min(H-77,y+3)
   const msg=g.reward?.finale?'星雨降临':g.flare===5?'星光爆发 · 5 跳':g.flare?'爆发还剩 '+g.flare+' 跳':'再完美 '+(10-g.perfect%10)+' 次爆发'
   box(cx-75,cy-17,150,34,17,'#ffe08a')
   box(cx-73,cy-15,146,30,15,'#45235a')
   label(g.reward?.charged&&age<.69?((g.reward.perfect?'完美 +':'落稳 +')+g.reward.gain)+' · '+(g.flare?'余 '+g.flare+' 跳':'星雨降临'):msg,cx,cy,14,'#fff3ab')
   return
  }
  if(!g.reward?.perfect||g.perfect<2||g.phase!=='ready'||g.hold!==null)return
  const t=g.time-g.landed
  if(t<.045||t>=.98)return
  const n=g.perfect,i=tier(n),edge=hues[i],r=n>999?69:n>99?63:58
  const a=Math.min(1,(t-.045)/.18)
  const size=Math.min(1,W/360)*(.74+.26*a+.25*Math.sin(a*Math.PI))
  const margin=(r+17)*size+2
  c.save()
  c.translate(Math.max(margin,Math.min(W-margin,x)),Math.min(H-65,y)-9*a)
  c.scale(size,size);c.globalAlpha*=Math.min(1,a*3,(.98-t)/.25)
  if(i)for(const d of [-1,1]){
   c.save();c.scale(d,1)
   for(let j=0;j<i;j++){
    const h=-7+j*6
    poly([r-7,h,r+15-j*4,h-6,r+8-j*4,h+1,r-6,h+4],edge)
   }
   c.restore()
  }
  box(-r,-15,2*r,30,15,edge)
  box(-r+1.6,-13.4,2*r-3.2,26.8,14,shadows[i])
  star(12-r,0,6,edge)
  label((n===3?'星火 · ':n===5?'星轨 · ':'')+'完美 '+n+' 连',5,0,n===3||n===5?11:16,'#fffbea')
  c.restore()
 }
 return {launch,burst,badge,aura,rain}
}
module.exports={make,spring,pitch}
