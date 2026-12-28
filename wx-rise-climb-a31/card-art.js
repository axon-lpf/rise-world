// 360 × 480 logical pixels. The in-game preview and 3x print share this composition.
const {identity,labels}=require('./card')
const {places,encounters,feats}=require('./planet')
const {stages}=require('./planet-growth')
const art=require('./art')
const tau=Math.PI*2,cream='#fff7d9',gold='#ffd389',ink='#122943'
function medals(c){
 const {oval,line,star,poly}=art(c)
 const light=require('./starlight')(c,{W:360,H:480,safe:0})
 const {badge}=require('./gallery-art')(c,light)
 const {stamp}=require('./landmarks')(c,360,480)
 const souvenir=require('./souvenir-art')(c)
 return function icon(pick,x,y,r,seed){
  c.save();c.translate(x,y);c.scale(r/32,r/32)
  const {id,n,group}=pick
  oval(0,0,32,32,'#193960')
  if(group===0&&n===420){
   star(-19,-17,4,cream);star(18,16,2.6,cream)
   c.rotate(-.38)
   function ring(a,b,color,w){
    c.save();c.scale(1,.31);c.beginPath();c.arc(0,0,26,a,b)
    c.lineWidth=w;c.strokeStyle=color;c.stroke();c.restore()
   }
   ring(Math.PI,tau,'#81cbe4',6)
   const light=c.createLinearGradient(0,-17,0,17)
   ;['#fff6c2','#ffc47a','#e79170','#ffcb8b','#965272','#583e76'].forEach((v,i)=>light.addColorStop(i/5,v))
   oval(0,0,17,17,light)
   ring(0,Math.PI,'#9ceaf4',6);ring(0,Math.PI,cream,2)
   star(-18,6,4,cream)
  }else if(group===0&&(n===160||n===360)){
   if(n===160){
    oval(0,21,21,6,'#9598b8');oval(-5,20,6,2,'#676b99')
   }
   for(let j=0;j<2;j++){
    const x=16-j*10,y=-7-j*9
    poly([x,y-2,x-20,y+17,x,y+2],j?'#9cebf6':gold)
    star(x,y,5,cream)
   }
  }else if(group===0)stamp(n,0,0,32,seed)
  else if(group===4) souvenir.draw(id,pick.record,0,0,.39,2,false)
  else if(id==='rainbow'){
   ;['#ff886c',gold,'#80edba','#66bdea','#be9aff'].forEach((color,i)=>{
    c.beginPath();c.arc(0,8,21-i*3,Math.PI,tau);c.strokeStyle=color;c.lineWidth=3.3;c.stroke()
   })
   for(const x of [-16,16])art(c).cloud(x,11,.22,cream)
   star(11,-20,4,gold)
  }else if(id==='fireworks'){
   for(const d of [-1,1]){
    const x=d*10,y=d*6,r=d===1?12:16
    for(let j=0;j<10;j++){
     const a=j*tau/10,dx=r*Math.cos(a),dy=r*Math.sin(a)
     line(x+dx*.3,y+dy*.3,x+dx,y+dy,d===1?gold:'#fc96b4',1.75)
     oval(x+dx*1.18,y+dy*1.18,1.27,1.27,cream)
    }
    star(x,y,4,cream)
   }
  }else if(group===2||group===3)badge(id,0,0,32)
  else if(group===1){
   for(let j=0;j<4;j++)line(-22,-3+j*5,22,-10+j*5,'#87cfff57',1.1)
   const col=[gold,'#ffb4cf','#78f3e6'][id%3]
   poly([-11,-12,14,-18,14,-11,-11,-5],col)
   for(const d of [-1,1]){
    const x=d===1?12:-12,y=d===1?8:13
    line(x+1,y-1,x+1,y-25,col,3)
    oval(x-4,y,7,5.7,col)
   }
   star(-18,-15,5,cream);star(17,16,3,cream)
  }else require('./sprites')(c).star(0,0,20,1)
  c.restore()
 }
}
function print(c,g,data){
 const {state,records,pick}=data
 const {name,city,origin}=identity(g)
 const {box,oval,poly,line,star,label}=art(c)
 const {gradient,dust}=require('./gallery-art')(c)
 const sprite=require('./sprites')(c),decor=require('./planet-art')(c)
 const style=g.homeStyle||{},peak=state.peak
 const levels={}
 for(const e of stages)if(e.n<=peak)levels[e.n]=1
 function rule(x,y,x2,col){line(x,y,x2,y,col,1)}
 function circle(x,y,r,w,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function text(value,x,y,size,w,col,bold=true,align='center'){
  c.font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
  const width=c.measureText?.(value)?.width||value.length*size
  c.font=(bold?'bold ':'')+(size*Math.min(1,w/Math.max(1,width)))+'px "PingFang SC","Microsoft YaHei",sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(value,x,y)
 }
 c.save()
 c.fillStyle='#08152e';c.fillRect(0,0,360,480)
 if(style.sky)require('./garden-sky')(c)(style.sky,2.35,360,369)
 else{
  c.fillStyle=gradient(0,0,60,380,'#071535','#193c70','#5651a2','#167c98','#112a53')
  c.fillRect(0,0,360,374)
  decor.glow(55,156,158,'#1e91ac92');decor.glow(312,217,198,'#d679caab')
 }
 dust(360,335,3.7,134)
 const active=pick.group>=0&&pick.group<4?pick.group:0
 const index=active===0?state.groups[0].findIndex(id=>places[id]===pick.n):
   active===1?state.groups[1].indexOf(pick.id):
   state.groups[active].findIndex(id=>(active===2?encounters:feats)[id].id===pick.id)
 const tall=peak>=900&&(style.roof===2||style.plant===2)
 const size=tall?.708:.737
 c.save();c.translate(180,207);c.scale(size,size)
 decor.draw(state,3.1,5,active,index,3.72,null,levels,style.sky)
 c.restore()
 const veil=gradient(0,0,0,126,'#040f2cdb','#0717349b','#09153769','#0c154100')
 c.fillStyle=veil;c.fillRect(0,0,360,126)
 for(let i=0;i<2;i++){
  const x=35+i*238,y=i?163:208
  poly([x,y-1.6,x+57,y-30,x,y+1.6],gradient(x,y,57,-30,'#fff4c8','#ffdfa600'))
  star(x,y,4.7,cream)
 }
 c.save();c.translate(180,324);c.scale(.905,.905)
 require('./home-garden')(c)(2.13,state.seed,5,g.photos.home?.city,levels,records,style)
 if(peak>=999)sprite.hero(-61,-3,1.4,1,0,false,0,0,true,false)
 c.restore()
 // A tiny city illustration and the departure line stay independent of the chosen memory.
 rule(78,29,119,gold);rule(241,29,282,gold)
 for(const x of [72,288])star(x,29,4,gold)
 label('星 海 歪 歪 塔',180,29,13,gold)
 text(name,180,63,32,284,'#081837')
 text(name,180,61,32,284,cream)
 const route=origin+'    ·    '+(peak?'最高 '+peak+' 阶':'即将启程')
 text(route,180,90,14,254,'#091631')
 text(route,180,89,14,254,'#e4fff7')
 if(city!=null){
  c.save();c.translate(50,132);c.rotate(-.14)
  box(-18,-19,36,38,5,'#fbe7b1')
  box(-16,-17,32,34,4,gradient(0,-17,0,34,'#3b91b3','#f9c876'))
  require('./city-art')(c).lamp(city,0,12,.58,2)
  for(let i=0;i<4;i++)line(6,1+4*i,32,-3+4*i,'#fff4ce9c',1.3)
  c.restore()
 }
 // The lower panel is a tear-off travel ticket, with its own illustrated seal.
 const teal=style.sky===1?'#9e4153':style.sky===2?'#14676c':'#275584'
 c.fillStyle=gradient(0,366,0,114,'#fff8df','#f8e6bb')
 c.fillRect(0,366,360,114)
 for(let i=0;i<36;i++)oval(i*10,366,3.1,3.1,'#fff8df')
 const cx=58,cy=420
 circle(cx,cy,37,1.4,teal);circle(cx,cy,33,2,teal)
 medals(c)(pick,cx,cy,31,state.seed)
 for(let i=0;i<28;i++){
  const a=tau*i/28
  oval(cx+40*Math.cos(a),cy+40*Math.sin(a),.95,.95,teal)
 }
 const tag=pick.group<0?'旅途的起点':'旅途记忆   /   '+labels[pick.group]+(pick.n?'   ·   第 '+pick.n+' 阶':'')
 text(tag,111,392,12.5,219,teal,true,'left')
 text(pick.title,111,419,23,219,ink,true,'left')
 text(pick.note,111,445,12.7,222,'#35475b',false,'left')
 star(319,413,8,teal);star(330,405,4,teal)
 for(let i=0;i<2;i++){
  const inset=6+3*i
  c.beginPath();c.rect(inset,inset,360-2*inset,480-2*inset)
  c.strokeStyle=gradient(0,364,0,8,gold+'c9',teal+'b0');c.lineWidth=i?.6:1.5;c.stroke()
 }
 for(const x of [12,348])for(const y of [12,468])star(x,y,5,y>400?teal:gold)
 c.restore()
}
module.exports={print,medals}
