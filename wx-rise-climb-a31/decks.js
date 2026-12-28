// Each theme supplies a dark underside, a lit facet, a cap and a seam.
const materials={
 port:['#173864','#487eac','#bcf0ff','#78ffff'],
 mars:['#792536','#bf5038','#ffa36b','#ffd392'],
 storm:['#58395f','#b96858','#ffcc86','#fff3bb'],
 sea:['#142977','#346acb','#67faff','#70edff'],
 void:['#321c59','#853f9a','#c397fa','#ffbb78'],
 mist:['#472686','#736acc','#dda6ff','#abfaff'],
 cloud:['#877ea9','#c1c7e9','#fff9ef','#bbefff'],
 grove:['#28424c','#5c805b','#9fe477','#f4ffd0'],
 moon:['#354364','#8899bb','#d0d8ed','#ecf9ff'],
 rock:['#35244f','#785175','#b68b99','#ffd19d'],
 ice:['#194188','#489fdb','#98efff','#ecffff']
}
function region(n){
 if(n<100||n>=999)return null
 if(n<120)return 'port'
 if(n<180)return 'moon'
 if(n<240)return 'mars'
 if(n<300)return 'rock'
 if(n<400)return 'storm'
 if(n<540)return 'ice'
 if(n>=616&&n<=625)return 'storm'
 if(n>=626&&n<=632)return 'moon'
 if(n<668)return 'sea'
 if(n<735)return 'void'
 if(n<960)return 'mist'
 if(n<970)return 'cloud'
 if(n<976&&n%2)return 'rock'
 return 'grove'
}
module.exports=c=>{
 const {poly,line,oval,star}=require('./art')(c)
 function hull(n,x,y,w,t,age,side=false){
  const k=region(n)
  if(!k||w<20)return
  const [deep,mid,cap,light]=materials[k]
  c.save();c.translate(x,y);c.scale(w/100,w/100)
  if(side){c.translate(0,8);c.scale(1,1.28)}
  if(k==='cloud'){
   for(let i=-3;i<=3;i++){
    const r=10+3*Math.cos(i*3+t*1.6)
    oval(i*13,5,14,r,mid);oval(i*13,1,13,r*.91,cap)
   }
   c.restore();return
  }
  if(k==='sea'){
   for(let j=-2;j<=2;j++){
    const u=j*14,v=side?16:7,b=14+9*Math.cos(n+j*3)
    poly([u-9,v,u+9,v,u+3,v+b+7],deep)
    poly([u,v,u+8,v,u+3,v+b+7],mid)
    line(u-7,v+2,u+3,v+b+5,light+'aa',1)
   }
  }
  const ice=k==='ice',h=k==='rock'?29:ice?25:19
  const lip=side?12:4
  if(k==='port'||k==='storm'||k==='sea'||k==='void'||k==='mist'){
   const dy=side?12:0
   poly([-45,dy-3,45,dy-3,36,dy+12,15,dy+20,-15,dy+20,-36,dy+12],deep)
   for(let i=0;i<3;i++){
    const y=dy+7+i*4,a=39-i*8
    if(k==='port')line(-a,y,a,y,i===1?light:mid,2)
    else{
     c.beginPath()
     for(let j=-12;j<=12;j++){
      const u=j/12
      c.lineTo(u*a,y+Math.cos(5*u+t*2+i)*2-u*u*4)
     }
     c.lineWidth=2;c.strokeStyle=i===1?light:mid;c.stroke()
    }
   }
   if(k==='void'||k==='mist'||k==='storm'){
    c.save();c.translate(0,dy+16);c.rotate(.11*Math.sin(t+n))
    if(k==='void'){oval(0,0,13,9,light);oval(0,0,11,8,'#100c2c');line(-22,0,20,0,light,1)}
    if(k==='storm'){oval(11,-2,10,4,'#fc9056');oval(11,-2,6,2,deep)}
    for(let j=0;j<6;j++)star(Math.sin(j*9+n)*40,8+Math.cos(t*2+j)*5,1.5+Math.cos(j+t*4),light)
    c.restore()
   }else for(const d of [-1,1]){
    oval(d*23,dy+15,7,2.5,light)
    oval(d*23,dy+16,3,1.4,'#ffffff')
   }
  }else{
  const points=[-47,lip,-35,h*.73,-23,h*.92,-3,h+3,17,h,32,h*.7,47,lip,40,-6,-40,-6]
  poly(points,deep)
  for(let j=0;j<6;j++){
   const a=j*2,u=points[a],v=points[a+2]
   const d=h*(.48+.33*Math.sin(n*37+j*11)**2)
   poly([u,lip-5,v,lip-5,(u+v)/2,d+lip*.27,u,points[a+1]],j%2?mid:cap)
   poly([u,lip-5,(u+v)/2,d+lip*.27,v,points[a+3]],'#12234f6e')
   if(ice){
    const end=d+10+8*Math.cos(n+j*8)
    poly([u,lip-2,v,lip-2,u+3,end],mid)
    poly([u,lip-2,(u+v)/2,lip,u+3,end],cap)
    line(u+1,lip,u+3,end-2,light,.85)
   }
  }
  if(!ice)for(let j=0;j<5;j++){
   const dx=(j-2)*14,dy=lip+h*(.33+.12*Math.cos(n+j))
   oval(dx,dy,3.1,1.7,deep);oval(dx,dy-1,2.5,1.1,mid)
  }
  for(let j=0;j<3;j++){
   const dx=(j-1)*31+Math.sin(t+j)*2,dy=h+7+Math.cos(t*2+j)*3
   if(ice)star(dx,dy,2+Math.sin(t*3+j),light)
   else poly([dx,dy-2,dx+3,dy,dx,dy+2,dx-2,dy],mid)
  }
  if(k==='grove')for(let i=-3;i<=3;i++){
   const x=i*12,b=lip+6+4*Math.cos(i*7)
   oval(x,b,8,4,'#66ae70')
   oval(x+3,b-2,6,3,'#bef792')
   line(x,b,x+Math.sin(t+i)*2,b+9+4*Math.sin(i*2),'#80ce77',1.5)
   if(i%2)star(x,b+2,2.5,'#fff2b0')
  }
  }
  if(age>=0&&age<.45){
   const u=age/.45;c.globalAlpha*=1-u
   for(let j=0;j<10;j++){
    const dx=(j%2?1:-1)*(25+u*(14+j)),dy=-Math.sin(u*Math.PI)*(8+j)
    if(ice)star(dx,dy,2,light)
    else if(k==='moon')oval(dx,dy-u*12,3+3*u,1.7,'#edf8ffab')
    else if(k==='mars'||k==='rock')poly([dx-2,dy,dx,dy-3,dx+3,dy+2],cap)
    else if(k==='mist'||k==='grove')star(dx,dy,3.2,light)
    else oval(dx,dy,1.8,1.3,cap)
   }
  }
  if(k==='grove'&&n>=943){
   for(let j=-1;j<=1;j++){
    const u=j*25,v=lip+10+Math.sin(n+j)*4,a=Math.sin(t*2+n+j)*2
    line(u,v,u+a,v+11,'#97e79d',1.5)
    oval(u+a-3,v+11,4,2,'#b6ef87')
    oval(u+a+3,v+9,3,2,'#50ce96')
    if(n>=975)star(u+a,v+14,3.5,j?'#fff0ac':'#ffbad9')
   }
  }
  c.restore()
 }
 function face(n,x,top,front,w,t,gold,island=false){
  const k=region(n)
  if(!k||w<30)return
  const [deep,mid,cap,light]=materials[k],h=front-top
  c.save();c.translate(x,top);c.scale(w/100,h/60)
  if(island&&k==='moon'){
   for(let j=0;j<6;j++){
    const u=(j%2?1:-1)*(24+12*Math.sin(n+j*4)),v=11+j*7,r=j<2?7:3.3
    oval(u,v+1,r,r*.74,'#fffaffaa')
    oval(u,v,r,r*.72,deep+'80')
    oval(u+1,v+1,r*.78,r*.51,cap+'88')
   }
   }else if(island&&k==='mist'){
   for(let i=0;i<2;i++){
    c.beginPath()
    for(let j=0;j<32;j++){
     const a=j*.121+Math.PI*i+t*.13,r=j*1.65
     c.lineTo(r*Math.cos(a),30+r*.47*Math.sin(a))
    }
    c.lineWidth=2;c.strokeStyle='#f8ceff8f';c.stroke()
   }
   for(let j=0;j<6;j++)star(36*Math.cos(n+j*4),29+18*Math.sin(j*6.9),2.6+.8*Math.sin(t+j),'#eeffff')
  }else if(island&&k==='void'){
   for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(0,30,14+12*j,6+6*j,-.22,t*.3+j,t*.3+j+4.8)
    c.strokeStyle=j===1?'#ffcc997a':'#2c16576b';c.lineWidth=2;c.stroke()
   }
  }else if(island&&(k==='mars'||k==='rock')){
   for(let j=0;j<4;j++){
    const y=8+13*j
    poly([-52,y,-13,y-6,19,y,52,y-8,12,y+4,-11,y-2,-52,y+4],j%2?deep+'55':light+'66')
   }
  }else if(k==='ice'||k==='port'){
   for(let j=0;j<6;j++){
    const u=-48+j*18
    poly([u,0,u+9,0,u-14,60,u-23,60],'#ffffff36')
    line(u+15,11,u-3,50,light+'77',.9)
   }
  }else if(k==='sea'||k==='storm'||k==='mist'||k==='void'){
   for(let j=0;j<3;j++){
    c.beginPath()
    for(let u=-48;u<=48;u+=4)c.lineTo(u,15+j*14+Math.sin(u*.09+t+j)*6)
    c.lineWidth=j===1?4:1.5;c.strokeStyle='#ffffff50';c.stroke()
   }
   if(k==='mist'||k==='void')for(let j=0;j<9;j++)star(36*Math.cos(n+j*4),29+18*Math.sin(j*6.9),2+Math.sin(t+j),'#fffacc')
  }else if(k==='grove'){
   for(let j=0;j<9;j++)oval(35*Math.cos(n+j*4),30+16*Math.sin(j*7),4,2,'#e4ffa699')
  }else for(let j=0;j<8;j++){
   const dx=34*Math.sin(j*4.6+n),dy=30+17*Math.cos(n*7+j*1.6),r=2.5+(j%4)*1.3
   oval(dx,dy+1,r,r*.66,'#ffffff74')
   oval(dx,dy,r,r*.65,deep+'77')
   oval(dx,dy+1,r*.74,r*.4,mid+'a0')
  }
  c.restore()
 }
 return {hull,face,region,palette(n){const p=materials[region(n)];return p&&[p[0],p[1],p[2],p[1]]}}
}
