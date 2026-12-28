const {groups,style}=require('./home-style')
const {span,colours}=require('./home-world')
const cream='#fff4d8',mint='#84f2d9',snow='#e6f3ff',dim='#a8cce4',ink='#12314d'
module.exports=function styleView(c,{W,H,safe,bottom},garden,decor,sprite,background){
 const {box,oval,star,label,line,poly}=require('./art')(c)
 const {roof,lantern}=require('./trim')(c)
 const top=safe+39,foot=H-bottom-12,mid=W/2,compact=foot-top<580
 const w=Math.min(W-24,404),left=mid-w/2
 const h=compact?43:48,save=foot-h
 const y=save-(compact?124:154),cards=y+(compact?40:49),ch=save-cards-(compact?13:17)
 const cardW=(w-36)/3,tabW=(w-16)/4
 const base=y-(compact?38:48),r=Math.min(W*.21,(base-top-60)*.212)
 const cy=top+54+(base-top-54)*.324
 let draft=null,tab=0,previous=0,since=null,focus=0,failed=false
 function open(g){
  draft=style(g.homeStyle)
  tab=g.peak>=900?0:g.peak>=3?1:3
  previous=focus=0;since=null;failed=false
 }
 function pick(a){
  if(a.planet==='cancelStyle')draft=null
  if(a.planet==='resetStyle')draft=style()
  if(a.planet==='tabStyle'&&tab!==a.index){
   previous=focus;tab=a.index;since=null
  }
  if(a.planet==='swatch')draft[groups[tab][0]]=a.index
 }
 function scene(state,t){
  if(since===null)since=t
  const k=span(t-since,0,.55)
  const aim=[1,-1,0,0][tab]
  focus=previous+(aim-previous)*k
  const s=Math.min((W-16)/342,(base-cy-r-3)/116,1.24)
  const zoom=s*(1+.41*Math.abs(focus))
  const offset=focus*s*57
  background(t,draft.sky,base+s*44)
  c.save();c.translate(mid-offset*.19,cy+Math.sin(t*1.3)*2)
  const scale=r/100*(1-.13*Math.abs(focus))
  c.scale(scale,scale);decor.draw({...state,arrival:-1,skip:true},t,5,0,-1,5,null,null,1);c.restore()
  c.save();c.translate(mid-offset,base);c.scale(zoom,zoom)
  garden(t,state.seed,4,state.origin,null,state.records,draft)
  if(state.peak>=999)sprite.hero(-61,-3,t,1,0,false,0,0,true,false)
  c.restore()
  const g=c.createLinearGradient(0,base+8,0,y)
  g.addColorStop(0,'#07173300');g.addColorStop(1,'#071733')
  c.fillStyle=g;c.fillRect(0,base+8,W,H-base-8)
 }
 function sample(i,x,sy,seed,t){
  c.save();c.translate(x,sy)
  const size=compact?.83:1
  c.scale(size,size)
  if(tab===0){
   c.scale(.42,.42);c.translate(0,65)
   poly([-37,-28,0,-78,37,-28],'#ffda91')
   roof(i,colours(seed)[4],t)
   oval(0,-39,8,8,ink);oval(0,-39,5,5,'#fffbac')
  }else if(tab===1){
   line(0,14,1,-8,'#cf8864',4)
   const p=[['#159982','#a4ec74'],['#d95592','#ffb6cf'],['#f16d37','#ffcd48']][i]
   for(const [x,y] of [[-9,0],[9,0],[0,-8]]){
    oval(x,y,11,9,p[0]);oval(x,y-3,10,7,p[1])
    if(i===1)star(x,y-3,4,cream)
    if(i===2)poly([x-6,y-6,x,y-14,x+7,y-6],p[1])
   }
  }else if(tab===2){
   decor.glow(0,0,23,['#ffbd5399','#ff725e99','#81ffff99'][i])
   line(0,-17,0,-5,cream,1.1);lantern(i,0,i?-4:1,t,i===2?1.18:1.57)
  }else{
   const g=c.createLinearGradient(0,-16,0,16)
   g.addColorStop(0,['#101443','#824783','#13498f'][i]);g.addColorStop(1,['#657adb','#ffb25d','#4ed4b7'][i])
   box(-24,-15,48,30,8,g)
   if(i===1)oval(9,4,7,7,'#fff4bb')
   if(i===2)for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(-23,-3+j*3);c.bezierCurveTo(-8,12+j*2,3,-18+j*2,22,-9+j*3)
    c.strokeStyle=['#78ffba','#b8fffd','#bc98ff'][j];c.lineWidth=2;c.stroke()
   }
   for(let a=0;a<4;a++)star(-15+9*a,-6+Math.sin(4*a)*4,a?1.8:3.7,cream)
   poly([-23,11,-14,4,-6,10,0,6,21,14,-18,14],'#19386d')
  }
  c.restore()
 }
 function draw(state,t){
  scene(state,t)
  const ty=top+19
  box(left,top,62,38,19,'#213b63df');label('取消',left+31,ty,14,snow)
  label('星球装扮',mid,ty,compact?19:22,cream)
  box(left+w-77,top,77,38,19,'#213b63df');label('恢复原样',left+w-38.5,ty,13,mint)
  const tip=state.peak>=999?'装扮现在的家，保留初次归家的纪念照':
   state.peak<900?'预览长大后的家  ·  第 900 阶小屋落成':'预览回家时的模样  ·  第 999 阶亮灯'
  label(tip,mid,top+(compact?51:56),compact?11:12,dim,false)
  box(left,y,w,save-y-7,19,'#365879')
  box(left+1,y+1,w-2,save-y-9,18,'#102641')
  const row=groups[tab],sel=draft[row[0]]
  groups.forEach((group,i)=>{
   const x=left+8+(i+.5)*tabW
   label(group[1],x,y+(cards-y)/2,compact?14:16,i===tab?mint:dim)
   if(i===tab)box(x-14,cards-6,28,2.8,1.4,mint)
  })
  for(let i=0;i<3;i++){
   const x=left+11+(cardW+7)*i,cx=x+cardW/2,on=i===sel
   box(x,cards,cardW,ch,13,on?mint:'#28486b')
   box(x+1.6,cards+1.6,cardW-3.2,ch-3.2,11,on?'#225064':'#183754')
   sample(i,cx,cards+(ch-21)*.5,state.seed,t)
   label(row[i+2],cx,cards+ch-(compact?14:17),compact?13:15,on?cream:snow)
   if(on){
    const px=x+cardW-12,py=cards+12
    oval(px,py,8,8,mint)
    line(px-4,py,px-1,py+3,ink,2);line(px-1,py+3,px+4,py-3,ink,2)
   }
  }
  box(left,save,w,h,h/2,cream)
  label(failed?'保存失败，点此重试':'保存装扮',mid,save+h/2,17,ink)
 }
 function hit(x,py){
  if(py>=top-4&&py<=top+41){
   if(x>=left-4&&x<=left+66)return {planet:'cancelStyle'}
   if(x>=left+w-81&&x<=left+w+4)return {planet:'resetStyle'}
  }
  if(x<left||x>left+w||py<y)return null
  if(py>=save&&py<=foot)return 'saveStyle'
  if(py<cards)return {planet:'tabStyle',index:Math.min(3,Math.max(0,Math.floor((x-left-8)/tabW)))}
  if(py<=cards+ch)for(let i=0;i<3;i++){
   const dx=x-left-11-(cardW+7)*i
   if(dx>=0&&dx<=cardW)return {planet:'swatch',index:i}
  }
  return null
 }
 function apply(g,saveRun){
  if(!draft)return false
  const before=g.homeStyle
  g.homeStyle=style(draft)
  if(!saveRun()){g.homeStyle=before;failed=true;return false}
  draft=null;return true
 }
 return {open,draw,hit,pick,apply,close:()=>{draft=null},active:()=>!!draft}
}
