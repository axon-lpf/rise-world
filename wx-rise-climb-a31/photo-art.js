// One 3:4 design in 360 x 480 logical pixels for both preview and album.
const {byId}=require('./city')
const {ids}=require('./photos')
const {snapshot}=require('./planet')
const tau=2*Math.PI,ivory='#fff8e5',honey='#ffdf88'
const frac=x=>x-Math.floor(x)
module.exports=function print(c,g,i,assets){
 const {star,box,oval,label,gameTitle,line,poly}=require('./art')(c)
 const sprite=require('./sprites')(c),decor=require('./planet-art')(c)
 const record=g.photos[ids[i]],ink=['#1667a3','#a9475c','#117d73'][i]
 const shade=(y,h,...colors)=>{
  const v=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>v.addColorStop(i/(colors.length-1),col))
  return v
 }
 function sky(...colors){
  c.fillStyle=shade(8,378,...colors)
  c.fillRect(0,0,360,400)
  for(let j=0;j<172;j++){
   const x=frac(.618*j)*360,y=frac(.8373*j)*390
   if(j%12===0)star(x,y,1+frac(.271*j)*3,ivory)
   else oval(x,y,.33+frac(.333*j),.65,j%4?'#d5faff8c':honey)
  }
 }
 function streak(x,y,len){
  const v=c.createLinearGradient(x,y,x+len,y-len*.48)
  v.addColorStop(0,ivory);v.addColorStop(1,'#fff3ff00')
  poly([x,y-1.2,x+len,y-len*.48,x,y+1.2],v)
  star(x,y,4,ivory)
 }
 function arc(x,y,r,start,end,color,width){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function title(str,y,size,color=ivory){
  label(str,180,y+2,size,'#080e4059')
  label(str,180,y,size,color)
 }

 function orbit(){
  const {earth,hero}=assets
  if(earth?.width){
   const h=earth.height*362/earth.width
   c.drawImage(earth,-1,204-.47*h,362,h)
   c.fillStyle=shade(0,182,'#07183bdb','#07183ba1','#07183b00');c.fillRect(0,0,360,182)
  }else{
   sky('#0a1a43','#184698','#60e0f0')
   oval(76,600,391,391,'#a3faff');oval(76,615,402,402,'#2966c3')
   decor.glow(70,208,120,'#ffc36dfd')
  }
  streak(287,122,60)
  title('第一次飞入太空',84,32)
  label('第 100 阶   ·   回望蓝星',180,119,14,'#c2edff')
  c.save();c.translate(214,232);c.rotate(.22)
  for(const dx of [-18,18]){
   const tail=shade(3,144,'#fffbdb','#aef6ff89','#7fa3ff00')
   poly([dx-6,10,dx+9,10,dx+1,146],tail)
   decor.glow(dx,28,21,'#b4fffdec')
  }
  if(hero?.width){
   const w=190
   c.drawImage(hero,-w/2,-90,w,w*hero.height/hero.width)
  }else{
   c.scale(1.9,1.9);sprite.hero(0,15,1,1,0,true,0,-.17,true,false)
  }
  c.restore()
  c.fillStyle=shade(274,115,'#0c2a6100','#082253dc')
  c.fillRect(0,274,360,115)
  label('回头看，整座城都在云下。',180,357,15,ivory)
 }
 function crown(){
  sky('#281337','#542564','#ab5069','#f59e57')
  const v=c.createRadialGradient(180,248,9,180,248,172)
  v.addColorStop(0,'#fffba7ff');v.addColorStop(.5,'#fda54462');v.addColorStop(1,'#fe4e3200')
  c.fillStyle=v;c.fillRect(0,54,360,340)
  for(let j=0;j<30;j++){
   c.save();c.translate(180,240);c.rotate(tau*j/30)
   poly([0,0,4,-174,-11,-174],shade(-174,169,'#ffcb5c00','#ffde7235','#fff9bb00'))
   c.restore()
  }
  for(let k=0;k<2;k++){
   c.save();c.translate(180,250);c.rotate(k?-.29:.28);c.scale(1,.33)
   arc(0,0,161,0,tau,'#ffa53385',9)
   arc(0,0,157,0,tau,'#ffefaa',2.5)
   for(let j=0;j<30;j++){
    const a=tau*j/30,x=157*Math.cos(a),y=157*Math.sin(a)
    if(j%6===2)star(x,y,6,ivory)
    else oval(x,y,1.9,4,honey)
   }
   c.restore()
  }
  for(let j=0;j<49;j++){
   const x=15+frac(j*.638)*330,y=100+frac(j*.419)*236
   if(Math.abs(x-180)<89)continue
   c.save();c.translate(x,y);c.rotate(j*.753)
   box(-1.8,-4,3.6,8,.8,[honey,'#fff7c6','#ff9793','#82f7ef'][j%4])
   c.restore()
  }
  title('百跳星冠',85,35,honey)
  label('连续落稳 100 次',180,119,15,ivory)
  c.save();c.translate(185,257);c.rotate(-.13);c.scale(2.12,2.12)
  sprite.hero(0,23,1.8,1,0,true,0,0,true,false);c.restore()
  c.save();c.translate(175,153);c.scale(1.3,1.3);decor.crown(0,2,1);c.restore()
  sprite.star(73,188,1.02,2);sprite.star(289,308,.8,3)
  c.fillStyle=shade(296,95,'#44102b00','#621f3ee6');c.fillRect(0,296,360,95)
  label('一百次起跳，接住了一颗星。',180,357,15,ivory)
 }
 function house(){
  sky('#081438','#183960','#176577')
  if(record.homeStyle?.sky)require('./garden-sky')(c)(record.homeStyle.sky,1.7,360,399)
  else{
   decor.glow(103,208,212,'#287bccad')
   decor.glow(304,252,157,'#8a6bdd8c')
  }
  streak(34,144,72);streak(267,107,76)
  const state=snapshot(g)
  c.save();c.translate(180,221);c.scale(.84,.84)
  decor.draw(state,4.3,4,0,-1,8,null,null,record.homeStyle?.sky)
  c.restore()
  c.fillStyle=shade(0,133,'#0619335c','#081634cc','#08163400');c.fillRect(0,0,360,133)
  if(!assets?.moment)title('小芽，到家啦',75,29)
  c.save();c.translate(180,351);c.scale(.85,.85)
  const gifts=typeof record.moonRock==='boolean'?require('./souvenirs').collection(g):null
  if(gifts&&!record.moonRock)gifts[1]=null
  require('./home-garden')(c)(1.7,state.seed,4,record.city,null,gifts,record.homeStyle)
  sprite.hero(-58,-3,2.3,1,0,false,0,0,true,false);c.restore()
 }
 function stamp(x,y){
  c.save();c.translate(x,y);c.rotate(-.20);c.globalAlpha=.82
  for(let j=0;j<3;j++){
   const dy=j*6
   c.beginPath();c.moveTo(-61,-6+dy);c.bezierCurveTo(-51,-14+dy,-39,1+dy,-28,-7+dy)
   c.strokeStyle=ink;c.lineWidth=1.1;c.stroke()
  }
  arc(0,0,31,0,tau,ink,1.6);arc(0,0,27.5,0,tau,ink,.8)
  for(const dir of [-1,1])star(dir*22,0,3.2,ink)
  const n=i===1?'100':String(record.n)
  label(n,0,-2,15,ink)
  label(i===1?'连跳':'阶',0,13,8,ink)
  for(let j=0;j<5;j++)star((j-2)*6,-17+Math.abs(j-2)*1.4,j===2?3:1.7,ink)
  c.restore()
 }
 function footer(){
  c.save();c.translate(22,0);c.textAlign='left';c.textBaseline='middle'
  function text(s,y,size,col,bold){
   c.font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
   c.fillStyle=col;c.fillText(s,0,y)
  }
  const from=record.city==null?'':byId(record.city).name
  const destination=i===0?'地球轨道':i===1?(record.n?'第 '+record.n+' 阶':'百跳星冠'):(g.homeName||'我的星球')
  const path=(from?from+'  →  ':'')+destination
  c.font='bold 19px "PingFang SC","Microsoft YaHei",sans-serif'
  const width=c.measureText?.(path)?.width||19*path.length
  text(path,412,Math.min(19,207*19/width),'#1b3053',true)
  const counts=Number.isInteger(record.stars)?'完美 '+record.perfect+' 次   ·   '+record.stars+' 分':
   ['第 100 阶   ·   初入太空','连续跳跃 100 阶',record.legacy?'旧航线 1200 阶 · 抵达新家':'第 999 阶   ·   抵达新家'][i]
  text(counts,440,13,ink,true)
  c.restore()
  stamp(302,426)
  for(let k=0;k<34;k++)box(11+k*10,465,6,3,1,k%2?ink:'#f5ac78')
 }
 c.save()
 c.fillStyle='#fff6df';c.fillRect(0,0,360,480)
 c.save()
 c.beginPath();c.rect(9,9,342,374);c.clip()
 if(i===0)orbit()
 if(i===1)crown()
 if(i===2)house()
 if(assets?.moment){c.restore();c.restore();return}
 star(30,31,7,honey)
 gameTitle(77,31,13,ivory)
 label('NO.  0'+(i+1)+' / 03',294,31,12,ivory)
 line(24,48,336,48,'#fcf2c75e',1)
 c.restore()
 footer()
 c.restore()
}
