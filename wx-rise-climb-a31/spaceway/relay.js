const {CHARGE_MS,MIN_PRESS_MS}=require('./model')
const gate=n=>n===740||n===755
const enabled=g=>gate(g.n)&&!g.daily&&!g.tour&&!g.sprint
const maxAt=512
const tier=ms=>ms>=maxAt?12:ms>=414?8:5
const select=(g,x,y,{W,H,bottom})=>enabled(g)&&Math.abs(x-W/2)<=124&&Math.abs(y-H+bottom+38)<=26
function launch(g,s,path,ms){
 const d=tier(ms),j=s.jump,p=path[s.n+d]
 const stops=d===5?[0,2,4,5]:d===8?[0,2,4,6,8]:[0,2,5,7,10,12]
 const nodes=stops.map((k,i)=>!i?{x:s.x,z:s.z}:path[s.n+k])
 Object.assign(j,{nodes,step:d,ok:true,perfect:Math.abs(ms-564)<=52,duration:(nodes.length-1)*.72,
  targetX:p.x,targetZ:p.z,endZ:p.z,touchdown:{x:p.x,z:p.z}})
}
function pose(j,t){
 const count=j.nodes.length-1,u=count*t,i=Math.min(count-1,Math.floor(u))
 const f=u-i,a=j.nodes[i],b=j.nodes[i+1],h=Math.sin(f*Math.PI),k=f*f*(3-2*f)
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,lateralScale:.67,
  lift:1.22*h,thrust:h,lean:(b.x-a.x)*h*.72,beat:i,f}
}
function field(c,s,cam,W,H,project){
 const {nodes,age,duration}=s.jump
 const {line,star,oval}=require('./art')(c)
 c.save()
 const k=Math.min(1,age*4,(duration-age)*4)
 c.globalAlpha=k
 const grad=c.createLinearGradient(0,H*.25,0,H)
 grad.addColorStop(0,'#120d4100');grad.addColorStop(1,'#070928e8')
 c.fillStyle=grad;c.fillRect(0,0,W,H)
 for(let i=0;i<68;i++){
  const u=(i*.618+age*.72)%1,dx=Math.sin(i*12.37)*W*.85
  const x=W*.5+dx*u,y=H*(.24+.8*u*u)
  line(x,y,x+dx*.038*u,y+H*.065*u*u,i%3?'#90ebff88':'#fff2c3ae',1.5)
 }
 let prev
 for(let i=cam.beat;i<nodes.length;i++){
  const p=nodes[i],v=project(p.x,p.z,cam,W,H,cam.deck?.(p.index??s.n))
  if(prev)line(prev.x,prev.y,v.x,v.y,'#b7f9ffad',2)
  prev=v
  const r=W*(.013+.052*v.size)
  const glow=c.createRadialGradient(v.x,v.y,0,v.x,v.y,r*2.8)
  glow.addColorStop(0,'#ffffed');glow.addColorStop(.24,'#ffd688aa');glow.addColorStop(1,'#f4a8ff00')
  oval(v.x,v.y,r*2.8,r*2.8,glow)
  star(v.x,v.y,r,'#fff4c1')
  if(i===cam.beat){
   c.save();c.globalAlpha*=1-cam.f
   for(let n=0;n<16;n++){
    const a=n*Math.PI/8,b=r*(1+cam.f*3)
    star(v.x+Math.cos(a)*b,v.y+Math.sin(a)*b*.42,r*.17,'#fff6c3')
   }
   c.restore()
  }
 }
 c.restore()
}
function paint(c,g,{W,H,bottom,safe=0}){
 const {box,label,line,star}=require('../art')(c),m=W/2,y=H-bottom-38
 const j=g.spaceway?.jump,air=g.phase==='air'
 if(air&&!j?.nodes||!air&&g.hold!==null&&!g.relayAim)return
 const gold='#ffe190',blue='#9aefff'
 c.save()
 if(!air&&g.hold!==null&&g.hold>=MIN_PRESS_MS/CHARGE_MS){
  // The thumb covers the button during a hold. Show the destination up in the sky.
  const d=tier(g.hold*CHARGE_MS+1e-6),lit=d===12,cy=Math.max(safe+139,H*.285)
  box(m-104,cy-18,208,36,18,lit?gold:'#102742ef')
  star(m-82,cy,lit?10:7,lit?'#bf6207':blue)
  label('跨 '+d+' 阶  ·  到 '+(g.n+d)+' 阶',m+11,cy,16,lit?'#442709':blue)
  c.restore()
  return
 }
 box(m-125,y-26,250,52,24,gold);box(m-123,y-24,246,48,22,'#211747')
 if(!air){
  label('按住银河接力 · 星亮松手',m,y-9,15,gold)
  label('跨 5～12 阶 · 别处跳到 '+(g.n+1)+' 阶',m,y+10,13,blue)
 }else{
  const count=j.nodes.length-1,t=j.age/.72
  const x=i=>m+24*(i-(count-1)/2),v=i=>y-11+(i%2? -3:2)
  for(let i=0;i<count;i++){
   if(i)line(x(i-1),v(i-1),x(i),v(i),'#bdaaf3',1.4)
   star(x(i),v(i),i<=t?7:4,i<=t?gold:'#927fb7')
  }
  label('银河接力  ·  飞往 '+(g.n+j.step)+' 阶',m,y+10,14,gold)
 }
 c.restore()
}
module.exports={maxAt,gate,enabled,select,launch,pose,field,paint}
