// The path is drawn over the front lawn. Feet, bridge and touch marks
// use the same height at every point along it.
const {span}=require('./home-world')
const path=(x,bridge)=>22-6*(x/108)**2-(bridge?8*(1-span(Math.abs(x+12),0,38)):0)
const frac=x=>x-Math.floor(x)
module.exports=function yardPath(c,glow){
 const {oval,line,poly,box,star}=require('./art')(c)
 function draw(s,peak){
  const {t,night:n}=s,water=peak>=780,green=peak>=10
  if(green)for(let i=0;i<59;i++){
   const x=-139+4.8*i,y=path(x,water)
   if(water&&Math.abs(x+12)<36)continue
   oval(x,y,8,6,'#bd965b')
   oval(x,y-1,8,5,'#ffe39b')
   if(i%3)oval(x,y+Math.cos(i*4)*2,2.5,1.2,'#dda260')
   line(x+4,y+6,x+6+2*Math.cos(t*2+i),y+2,'#44995d',1.6)
  }
  if(water){
   for(let x=-51;x<27;x+=6){
    const y=path(x,true)
    box(x,y-5,6.7,9,1,'#623945')
    box(x+.2,y-5,6,6,1.4,'#eb9f61')
    line(x+1,y-3,x+5,y-3,'#ffe6a8',1.6)
   }
   for(const x of [-43,19]){
    box(x-2,12,5,14,1,'#753e41');oval(x+.5,12,3,1.7,'#ffc36d')
   }
   for(let i=0;i<12;i++){
    const u=frac(t*.72+i*.63),x=-12+(i-5.5)*(2.4+1.4*u)
    c.save();c.globalAlpha*=1-u*u
    oval(x,53+49*u,1.6,2.2,'#9bf4ff');c.restore()
   }
  }
  if(green)for(let i=0;i<45;i++){
   const x=i*6.6-145,y=40-.0013*x*x
   if(water&&Math.abs(x+12)<18)continue
   const d=2.8*Math.sin(t*2+i)
   line(x,y,x+d,y-7,'#2fa374',2.2)
   oval(x+d-2,y-5,2.8,1.8,'#8cd955')
   if(peak>=60&&i%4===0)for(let j=0;j<5;j++){
    const a=j*1.257
    oval(x+d+2.2*Math.cos(a),y-7+2.2*Math.sin(a),1.85,1.85,i%3?'#fff2ae':'#ff9db1')
   }
  }
  if(n){
   c.save();c.globalAlpha*=n
   for(let i=0;i<20;i++){
    const x=Math.sin(i*6.77+t*.2)*149,y=-18+56*Math.cos(i*4.22+t*.42)
    const r=1+.6*Math.sin(t*3+i)
    glow(x,y,r*7,'#d4ff73');oval(x,y,r,r,'#feffb9')
   }
   c.restore()
  }
  if(s.mark){
   const {x,at}=s.mark,u=span(t-at,0,1.2),y=path(x,water)
   c.save();c.globalAlpha*=1-u
   glow(x,y,19,'#fff89a');star(x,y-5-10*u,7,'#fffcca')
   c.restore()
  }
 }
 function butterfly(x,y,t,size,night=false){
  c.save();c.translate(x,y);c.rotate(Math.cos(t*6)*.26)
  if(night)glow(0,0,26,'#8cffff')
  c.scale(size*(.3+.7*Math.abs(Math.cos(t*11))),size)
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   poly([0,2,3,-8,12,-12,13,-4,7,2,11,4,6,9,1,6],'#274979')
   poly([1,1,4,-7,11,-10,11,-5,6,1,8,4,5,7,2,5],night?'#7ffbed':'#58e1ff')
   oval(7,-5,1.6,1.9,'#fffdd2');line(0,0,3,-6,'#193e56',1.3)
   c.restore()
  }
  oval(0,1,1.5,5,'#213b58');c.restore()
 }
 return {draw,butterfly,path}
}
