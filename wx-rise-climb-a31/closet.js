const {names,silk,available,goals}=require('./scarf')
module.exports=function closet(c,{W,H,safe,bottom,dpr}){
 const {box,oval,label,star,line}=require('./art')(c),sprite=require('./sprites')(c)
 const m=W/2,w=Math.min(366,W-26),l=m-w/2,top=safe+48,end=H-bottom-12
 const h=end-top,row=Math.min(64,Math.floor((h-232)/4)),grid=end-66-4*row
 const mint='#99ffe6',cream='#fff9e8',gold='#ffdc83',ink='#10274e'
 let i=0
 function draw(g,t){
  c.setTransform(dpr,0,0,dpr,0,0)
  const sky=c.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#101539');sky.addColorStop(.52,'#22587e');sky.addColorStop(1,'#091731')
  box(0,0,W,H,0,sky)
  const cy=(top+grid)/2-8,s=Math.min(2.6,(grid-top-85)/77)
  for(let k=1;k<=48;k++)star((k*137)%W,top+k*67%(grid-top),1.9+1.3*Math.sin(k+t*2),'#adf3ff88')
  label('小芽的成长',m,top+14,21,cream)
  const [a]=silk[i]
  const halo=c.createRadialGradient(m,cy,0,m,cy,s*52)
  halo.addColorStop(0,a+'b0');halo.addColorStop(1,a+'00')
  oval(m,cy,s*52,s*52,halo)
  oval(m,cy+32*s,36*s,4*s,'#081e4e80')
  c.save();c.translate(m,cy+28*s+3*Math.sin(t*3));c.scale(s,s)
  sprite.hero(0,0,t,1,0,false,0,0,false,false,null,false,i)
  c.restore()
  const open=available(g,i)
  label(names[i]+(i===g.scarf?'  ·  穿戴中':open?'  ·  已获得':'  ·  试穿'),m,grid-39,17,gold)
  const why=i===0?'最初的红，也是出发的颜色':i<5?'主线连续完美 '+goals[i]+' 次':i===5?'抵达月面 · 120 阶':'回到家园 · 999 阶'
  label(why+(open?'':i<5?'    最高 '+g.threadBest+' 次':'    最高 '+g.peak+' 阶'),m,grid-16,13,cream)
  let count=0
  for(let k=0;k<7;k++){
   const x=l+(k%2)*(w/2+4),y=grid+Math.floor(k/2)*row,v=w/2-4,j=y+row/2
   const ok=available(g,k)
   if(ok)count++
   box(x,y+3,v,row-6,13,k===i?mint:'#183963')
   box(x+1.5,y+4.5,v-3,row-9,12,k===i?'#195369':ok?'#173858':'#152947')
   const [p,q,r]=silk[k]
   line(x+17,j-3,x+21,j+11,q,6)
   line(x+21,j-3,x+29,j+7,p,6)
   box(x+9,j-9,24,9,4,p);star(x+16,j-5,4,r)
   label(names[k],x+v/2+7,j,13,ok?cream:'#adc4d9')
   if(k===g.scarf)star(x+v-12,j,6,gold)
   else if(!ok){oval(x+v-12,j-2,4,5,'#8baac5');oval(x+v-12,j-2,2,3,ink);box(x+v-17,j-1,10,7,2,'#8baac5')}
  }
  label('已收集  '+count+' / 7',m+w/4,grid+3.5*row,14,mint)
  box(l,end-51,w*.34,48,24,'#23456a');label('返回',l+w*.17,end-27,16,cream)
  const ready=open&&i!==g.scarf
  box(l+w*.37,end-51,w*.63,48,24,ready?gold:'#314966')
  label(ready?'穿上围巾':open?'正在穿戴':'尚未解锁',l+w*.685,end-27,16,ready?ink:cream)
 }
 function hit(g,x,y){
  if(x<l||x>l+w)return
  if(y>=end-51&&y<=end)return x<l+w*.34?'back':x>=l+w*.37&&available(g,i)&&g.scarf!==i?i:null
  const k=Math.floor((y-grid)/row)*2+Number(x>m)
  if(k>=0&&k<7&&Math.abs(x-m)>4)i=k
 }
 function toast(g){
  const r=g.ribbon
  if(!r||g.time-r.t>2.1||g.phase!=='ready'||g.hold!=null||g.landed!==r.t||require('./home-glimpse').current(g)||g.time-r.t<(g.n===100?1.2:.75))return
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.globalAlpha=Math.min(1,(2.1-g.time+r.t)*3)
  const y=H-Math.max(bottom,10)-29
  box(m-130,y-21,260,42,21,'#132b54f2')
  star(m-112,y,8,gold);label('获得'+names[r.i]+' · 回望中穿戴',m+8,y,15,cream)
  c.restore()
 }
 return {draw,hit,toast,open:g=>{i=g.scarf||0}}
}
