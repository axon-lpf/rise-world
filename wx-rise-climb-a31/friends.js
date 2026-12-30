const {tracks,savedMask}=require('./score')
const {stages}=require('./planet-growth')
const {cleanName}=require('./planet')
const {style}=require('./home-style')
const title=require('./edition').visit

// The guest renderer receives only the visible growth tier and approved fields.
function invitation(g,name,song){
 const tier=stages.filter(e=>g.peak>=e.n).pop()
 return {peak:tier?.n||0,seed:g.homeSeed||0,style:style(g.homeStyle),
  name:name?cleanName(g.homeName):'',
  song:Number.isInteger(song)&&tracks[song]&&(savedMask(g)&(1<<song))?song:-1}
}
module.exports=function friends(c,{W,H,dpr,safe,bottom},fx){
 const yard=require('./yard-view')(c,{W,H,safe,bottom},require('./home-garden')(c),require('./sprites')(c))
 const {box,label,star,oval}=require('./art')(c)
 const m=W/2,w=Math.min(366,W-28),x=m-w/2,top=safe+40,foot=H-bottom-15
 const compact=foot-top<565,bh=compact?39:46,gap=7
 const mint='#92f4dc',cream='#fff5db',gold='#ffdb88',navy='#102947'
 let page='',draft,pass,options,index,showName,playing=-1,buttons=[],note=''
 function open(g){
  const mask=savedMask(g)
  options=[-1,...tracks.map((_,i)=>i).filter(i=>mask&(1<<i)).reverse()]
  draft=invitation(g,true,-1)
  showName=false;index=0;page='edit';buttons=[]
  yard.open(draft,false)
 }
 function finish(text){
  pass=null;playing=-1;page='end';note=text;buttons=[]
  yard.close()
 }
 function hide(){
  if(page!=='end')finish('已切到后台，本次参观已结束')
 }
 function close(){
  finish('');draft=options=null;page=''
  return true
 }
 function draw(t){
  c.setTransform(dpr,0,0,dpr,0,0)
  buttons=[]
  const text=(s,y,size=14,color=cream)=>label(s,m,y,size,color)
  function button(title,y,fn,color=navy,i=0,n=1){
   const width=(w-(n-1)*gap)/n,left=x+i*(width+gap)
   box(left,y,width,bh,bh/2,color)
   label(title,left+width/2,y+bh/2,compact?13:15,color===navy?cream:navy)
   buttons.push({left,y,width,fn})
  }
  const row=i=>foot-i*(bh+gap)+gap
  if(page==='edit'||page==='visit'){
   const owner=page==='edit',a=owner?draft:pass
   const pose=yard.landscape(a.style,a,t)
   const v=c.createLinearGradient(0,0,0,H)
   v.addColorStop(0,'#071637db')
   v.addColorStop(Math.min(.33,(top+(owner?98:76))/H),'#071637a6')
   v.addColorStop(.43,'#07163700')
   v.addColorStop(.61,'#07163700');v.addColorStop(1,'#061632fa')
   c.fillStyle=v;c.fillRect(0,0,W,H)
   text(title+(owner?'  ·  主人预览':'  ·  访客只读'),top+9,13,mint)
   text((!owner||showName)&&a.name?a.name:'小芽的院子',top+39,22)
   if(owner){
    text('朋友只能在这台手机上参观，不能改动进度',top+68,compact?12:14)
    text('城市、成绩与信物已隐藏',top+90,compact?12:13,mint)
    button(!a.name?'未命名':showName?'已显示岛名':'显示岛名',row(2),()=>{showName=!showName},showName&&a.name?mint:navy,0,2)
    button(options.length===1?'暂无收藏曲':index?'♫ '+tracks[options[index]].title+'  ›':'选一首歌  ›',row(2),()=>{index=(index+1)%options.length},index?mint:navy,1,2)
    button('返回',row(1),close,navy,0,2)
    button('把手机递给朋友',row(1),()=>{
     pass={...draft,name:showName?a.name:'',song:options[index]}
     yard.close();page='offer'
    },gold,1,2)
   }else{
    const hint=pose.wave>.16?'小芽也在向你挥手':playing<0?'轻触天空，放飞蝴蝶或划过流星':fx.options.musicMuted?'音乐已静音':fx.options.listening.failed?'暂时无法播放':'♫  '+tracks[a.song].title
    text(hint,top+68,14)
    button('挥挥手',row(2),()=>yard.pick({kind:'hello'}),mint,0,3)
    button('看星星',row(2),()=>yard.pick({kind:'stars'}),navy,1,3)
    button(a.song<0?'未选歌':playing<0?'听一首':'暂停',row(2),()=>{playing=playing<0?a.song:-1},a.song<0?navy:gold,2,3)
    button('结束参观',row(1),()=>finish('谢谢来访，参观已结束'),navy,0,2)
    button('主人收回',row(1),()=>finish('主人已结束参观'),navy,1,2)
   }
   return
  }
  const bg=c.createLinearGradient(0,0,0,H)
  bg.addColorStop(0,'#141837');bg.addColorStop(.65,'#303676');bg.addColorStop(1,'#12667b')
  c.fillStyle=bg;c.fillRect(0,0,W,H)
  for(let i=1;i<94;i++)star(i*131%W,i*89%H,1.6+Math.sin(i+t*2),'#fff6ddaa')
  const cy=top+(foot-top)*.34
  c.save();c.translate(m,cy);c.rotate(-.14)
  oval(0,0,70,70,'#709affe0');oval(-3,-5,66,66,'#273166')
  c.beginPath();c.ellipse(0,0,99,24,0,0,Math.PI);c.strokeStyle=gold;c.lineWidth=3;c.stroke()
  const h=Math.sin(t*2)*4
  box(-46,h-30,92,60,9,cream)
  c.beginPath();c.moveTo(-43,h-26);c.lineTo(0,h+5);c.lineTo(43,h-26)
  c.lineWidth=3;c.strokeStyle='#e6a867';c.stroke()
  star(0,h+4,15,'#f98c51');star(0,h+4,9,gold);star(85,-35,9,mint);star(-78,38,6,gold)
  c.restore()
  text(title+(page==='offer'?'  ·  朋友接手':'  ·  已结束'),top+19,15,mint)
  if(page==='offer'){
   text('小芽邀你来院子里坐坐',cy+106,compact?19:23)
   text('仅限本次参观，离开后请交还手机',cy+141,14)
   button('暂不参观',row(2),()=>finish('下次再来玩吧'),navy,0,2)
   button('进院看看',row(2),()=>{page='visit';yard.open(pass,false)},gold,1,2)
   button('主人收回',row(1),()=>finish('主人已收回手机'))
  }else{
   text(note,cy+106,20)
   text('请把手机交还给主人',cy+141,14,mint)
   button('主人返回院子',row(1),close,gold)
  }
 }
 function tap(x,y){
  const hit=buttons.find(b=>x>=b.left&&x<=b.left+b.width&&y>=b.y&&y<=b.y+bh)
  if(hit){
   buttons=[]
   fx.play(['visit','offer'].includes(page)?'star':'press',1,.32)
   return hit.fn()===true
  }
  if(page==='visit'&&y>top+88&&y<foot-2*(bh+gap)){
   const a=yard.hit(x,y)
   if(a?.kind==='hello'||a?.kind==='sky')yard.pick(a)
  }
 }
 return {open,draw,tap,hide,song:()=>playing}
}
module.exports.invitation=invitation
