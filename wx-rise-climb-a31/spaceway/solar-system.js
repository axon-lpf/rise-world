// A look back from Neptune. Distances and sizes compressed for a phone.
const {span}=require('../home-world')
const colors=['#c2bac1','#ffcf73','#4fbffe','#ed865f','#ffce9b','#ffe2aa','#91ede8','#527cfa']
const tau=Math.PI*2
const windowAt=(n,a,b)=>span(n,a+.21,a+.79)*(1-span(n,b-1.6,b))
module.exports=function system(c,W,H,glow){
 const {oval,label}=require('./art')(c)
 function orbits(n,t,sun){
  const alpha=span(n,601,616)*(1-span(n,660,681))
  if(!alpha)return
  const reveal=span(n,637,638)*(1-span(n,639,642))
  const scale=W*(.014+.397*Math.exp(-Math.max(0,n-637)/26))
  c.save();c.rotate(-.27);c.globalAlpha*=alpha
  for(let i=0;i<8;i++){
   const a=scale*(.24+i*.108)+sun*.67
   const angle=[2.87,.41,2.11,5.16,3.64,.65,2.95,5.83][i]+.18*Math.sin(t*.34+i)
   const x=a*Math.cos(angle),y=a*.46*Math.sin(angle)
   c.beginPath();c.ellipse(0,0,a,a*.46,0,0,tau)
   c.strokeStyle=i%2?'#b4eeff48':'#ffe8b554';c.lineWidth=1+reveal*.65;c.stroke()
   const r=(1+.28*reveal)*Math.max(1,scale*[.022,.029,.026,.02,.053,.043,.032,.031][i])
   glow(x,y,r*2.7,colors[i]+'88')
   oval(x,y,r,r,colors[i])
   if(r>2)oval(x+Math.sign(x)*r*.22,y+r*.14,r*.76,r*.8,'#20193c69')
   if(i===5){
    c.beginPath();c.ellipse(x,y,r*1.88,r*.33,-.21,0,tau)
    c.strokeStyle='#ffe4b0';c.lineWidth=r*.24;c.stroke()
   }
  }
  c.restore()
 }
 function globe(x,y,r,type,t){
  const gold=type===1,ice=type===2
  const tint=gold?'#ffb14f':ice?'#ffc7af':'#bacdea'
  glow(x,y,r*1.48,tint+'98')
  c.save();c.translate(x,y);c.rotate(gold?-.36:.24)
  oval(0,0,r,r,gold?'#eb9142':ice?'#b8816c':'#93919c');c.clip()
  if(gold){
   for(let i=0;i<23;i++){
    const v=(i-11)*r*.092
    c.beginPath()
    for(let j=-12;j<=12;j++){
     const px=j/11
     c.lineTo(px*r,v+r*(.16*px*px+.045*Math.sin(px*5+t*.44+i*.36)+.025*Math.sin(px*9+i)))
    }
    c.lineWidth=r*(.05+i%3*.036);c.strokeStyle=['#ffe29a','#ffe5ab95','#b54e294d','#fff7d2ab'][i%4];c.stroke()
   }
  }else{
   for(let i=1;i<=62;i++){
    const d=r*Math.sqrt(i/62),a=i*2.4,px=d*Math.cos(a),py=d*Math.sin(a)
    const s=r*(.025+.13*((i*.372)%1)**3)
    oval(px,py+s*.23,s,s,'#fff1d881');oval(px,py,s,s,'#41344675')
   }
   if(ice){
    oval(0,0,r,r,'#efb58777')
    oval(-r*.2,-r*.86,r*.95,r*.25,'#fce9d6')
    for(const sign of [-1,1]){
     c.save();c.translate(r*(.18+sign*.19),r*.29);c.rotate(sign*.64)
     oval(0,0,r*.24,r*.42,'#ffebd3');c.restore()
    }
   }
  }
  const shade=c.createRadialGradient(.6*r,-.52*r,.09*r,.6*r,-.52*r,1.58*r)
  shade.addColorStop(0,gold?'#fff5c5de':'#fff6de83')
  shade.addColorStop(.47,'#fff5e009');shade.addColorStop(.72,'#291f4275');shade.addColorStop(1,'#090f32f7')
  oval(0,0,r,r,shade)
  c.beginPath();c.arc(0,0,r,3.94,6.97);c.lineWidth=2.7;c.strokeStyle='#fffae3d4';c.stroke()
  c.restore()
 }
 function near(n,t,busy){
  if(busy)return
  const pluto=n>649,venus=n<624
  const alpha=pluto?windowAt(n,650,651):venus?windowAt(n,619,624):windowAt(n,626,630)
  if(!alpha)return
  const x=W*(pluto?.133:.18),y=H*(pluto?.295:.327),r=Math.min(W*.124,H*.067)*(venus?1:pluto?.76:.81)*(.86+.14*alpha)
  c.save();c.globalAlpha*=alpha
  globe(x,y,r,venus?1:pluto?2:0,t)
  if(pluto){
   const a=.32*Math.sin(t*.63)
   globe(x+r*1.51,y-r*(.69+a),r*.48,3,t)
  }
  const name=venus?'回望 · 金星':pluto?'冥王星与卡戎':'回望 · 水星'
  const base=pluto?y-r-(H>=740?10:27):y+r+15
  const tx=pluto?W*.136:x
  glow(tx,base,49,'#0b103afa')
  label(name,tx,base,Math.min(14,W*.039),'#fff6d9')
  c.restore()
 }
 return {orbits,near}
}
