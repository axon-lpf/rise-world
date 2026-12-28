// Cosmetic main-route feedback. Golden flare owns the entire reward window.
function land(g,charged){
 if(g.daily||g.sprint||g.tour)return false
 if(charged||g.flare||g.phase==='won'){
  g.sparks=g.ripple=0
  return false
 }
 if(g.ripple)g.ripple--
 if(g.perfect&&++g.sparks===5){
  g.sparks=0
  g.ripple=2
  return true
 }
 return false
}
function restore(g,d){
 if(d.loss||g.flare||g.n===999)return
 if(Number.isInteger(d.sparks)&&d.sparks>=0&&d.sparks<=Math.min(4,g.perfectHits))g.sparks=d.sparks
 if((d.ripple===1||d.ripple===2)&&g.perfectHits>=5+g.sparks&&g.sparks<=2-d.ripple)g.ripple=d.ripple
}
function view(c,W,H){
 const {box,star,label,oval}=require('./art')(c)
 function glow(g,x,y,k){
  const t=g.time,age=t-g.landed
  c.save();c.translate(x,y);c.scale(k,k)
  const flash=g.reward?.ripple&&g.phase==='ready'&&age<.65
  const r=62+5*Math.sin(t*6)
  const glow=c.createRadialGradient(0,-24,6,0,-24,r)
  glow.addColorStop(0,'#ffffffcc');glow.addColorStop(.55,'#40ffe6a6');glow.addColorStop(1,'#35ccff00')
  c.fillStyle=glow;c.fillRect(-r,-24-r,r*2,r*2)
  for(let i=0;i<2;i++){
   c.save();c.translate(0,-22);c.rotate(i?.4:-.4);c.scale(1,.32)
   c.beginPath();c.arc(0,0,43,0,Math.PI*2)
   c.strokeStyle=i?'#82fff7':'#e0ffff';c.lineWidth=3;c.stroke()
   c.restore()
  }
  for(let i=0;i<6;i++){
   const a=t*3+i*Math.PI/3,dx=46*Math.cos(a),dy=-22+29*Math.sin(a)
   star(dx,dy,8,'#1489ba');star(dx,dy,6,'#befff5')
  }
  if(flash){
   const u=age/.65
   c.globalAlpha*=1-u*u
   for(let i=0;i<10;i++){
    const angle=i*Math.PI/5+t*.55,dist=28+73*(1-(1-u)**3)
    const x=dist*Math.cos(angle),y=-24+dist*.65*Math.sin(angle)
    star(x,y,11-4*u,'#08bed7');star(x,y,8-4*u,'#edffff')
   }
  }
  c.restore()
 }
 function badge(g,x,y){
  if(g.sprint||g.daily||g.tour||g.flare||g.reward?.charged||g.phase!=='ready'||g.perfect>=8||g.n<2||g.time-g.landed>1.5)return false
  if(!g.ripple&&!g.sparks)return false
  const active=g.ripple>0,age=g.time-g.landed
  const cx=Math.max(87,Math.min(W-87,x)),cy=Math.min(H-86,y)
  c.save();c.translate(cx,cy)
  c.globalAlpha*=Math.min(1,age*10,(1.5-age)*4)
  if(active&&g.reward?.ripple){
   box(-55,-13,110,26,13,'#103553ed')
   star(-40,0,7,'#89fff1');star(40,0,7,'#89fff1')
   label('星涟 · 2 跳',0,0,13,'#bdfff6')
  }else if(!active){
   box(-39,-9,78,18,9,'#103553bf')
   for(let i=0;i<5;i++){
    const x=(i-2)*14
    if(i<g.sparks)star(x,0,7+(i===g.sparks-1&&g.perfect&&age<.3?2*Math.sin(age*10):0),'#75ffec')
    else oval(x,0,3,3,'#6186a5')
   }
  }
  c.restore()
  return true
 }
 return {glow,badge}
}
module.exports={land,restore,view}
