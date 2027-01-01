// Foreground details above the single projected river.
const frac=x=>x-Math.floor(x)
const cream='#fff8d6',ink='#214966'
module.exports=function bank(c,rect,glow){
 const {box,poly,line,oval}=require('./art')(c)
 function wake(t,w){
  oval(-2,2,w+9,3,'#10486461')
  for(let i=0;i<7;i++){
   const p=frac(i*.147+t*.57)
   c.save();c.globalAlpha*=1-p
   line(-w+5-46*p,3+9*p,-w+20-40*p,2+8*p,'#ffffeb',1.4);c.restore()
  }
  line(-w-6,1,w+4,1,'#f8ffe5',1.6)
 }
 function ferry(x,y,s,t,light){
  const lit=light?.night||light?.dusk
  c.save();c.translate(x,y+Math.sin(2*t)*.9);c.scale(s,s)
  wake(t,40)
  poly([-42,-10,46,-10,33,0,-35,0],ink)
  poly([-41,-11,47,-12,40,-6,-39,-6],'#ff6b48')
  box(-33,-23,65,13,3,lit?'#455680':cream);box(-28,-32,48,10,2,lit?'#5890ac':'#fffefa')
  box(-36,-14,72,3,1,'#d19063');rect(-31,-25,56,2,'#d15745')
  for(let i=-4;i<=4;i++)box(i*7-3,-21,5.5,6,1,lit?'#ffd364':'#227494')
  for(let i=-4;i<3;i++)box(i*6-2,-30,4.8,5,1,lit?'#fff5b7':'#286781')
  rect(-9,-39,8,7,ink);rect(-9,-37,8,3,'#fa5c47')
  line(11,-32,11,-45,ink,1.4)
  poly([11,-45,0,-44+Math.sin(t*6)*2,11,-39],'#fa5341')
  if(lit){glow(11,-45,7);glow(38,-10,8);line(-29,-24,27,-24,'#fff0ad',1)}
  for(const x of [-28,28]){oval(x,-9,3,3,cream);oval(x,-9,1.7,1.7,ink)}
  c.restore()
 }
 function willow(x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s)
  c.beginPath();c.moveTo(25,-32);c.quadraticCurveTo(-20,-23,-97,8)
  c.lineWidth=4;c.strokeStyle='#385649';c.stroke()
  for(let j=0;j<12;j++){
   let px=3-j*8.5,py=-26+j*3
   for(let i=0;i<6+j%5;i++){
    const oldX=px,oldY=py
    px+=Math.sin(t*1.58+j*.38+i*.25)*1.65-1;py+=9.6
    line(oldX,oldY,px,py,'#58974f',.85)
    const side=i%2?1:-1
    poly([px,py-6,px+side*6,py,px+side*8,py+8,px+side*2,py+3],(i+j)%3?'#4d9e53':'#9ecc4c')
   }
  }
  c.restore()
 }
 return {ferry,willow}
}
