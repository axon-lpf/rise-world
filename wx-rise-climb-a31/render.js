const {worn,silk}=require('./scarf')
const magic=require('./magic')
const strata=require('./strata')
const landing=require('./landing')
const aerial=require('./aerial')
const destination=require('./destination')
const {padAt,MAX_STAGE,route,cap,point,projectY,shot}=require('./route')
const landmarks=require('./landmarks')
const sprites=require('./sprites')
const art=require('./art')
const makeSky=require('./sky')
const {arrival,gardenY}=require('./spaceway/home-sky')
const {isExit,isEntry}=require('./spaceway/model')
const {byId,cityChoices,daylight}=require('./city')
const souvenirs=require('./souvenirs')
const makeGallery=require('./gallery')
const levels=require('./music-levels')
const smooth=v=>{v=cap(v);return v*v*(3-2*v)}

module.exports=function render(canvas,ctx,images,screen,paint=sprites(ctx)){
 const {box,oval,label,star,line}=art(ctx)
 const {W,H,dpr,bottom,safe}=screen,mid=W/2
 const decks=require('./decks')(ctx)
 const shard=require('./spaceway/shard')(ctx)
 const fragment=require('./orbit-pad')(ctx,decks)
 const inSpace=n=>n>=200&&n<=MAX_STAGE
 function island(n,p,t,target=false,age=-1,perfect=false,load=0,city=0){
  const {x,y,w}=p
  if(inSpace(n)){
   if(decks.region(n)==='ice')return shard(n,x,y,w,t,target,age,perfect)
   return fragment(n,x,y,w,t,target,age,perfect,load)
  }
  if(target)oval(x,y+4,w*.56,14,'#ffe58a55')
  if(n===100)decks.hull(n,x,y,w,t,age,true)
  paint.pad(x,y,w,target?'target':'normal',t,false,n<=(city>=4?51:30)?city:0,n)
 }
 const crossing=require('./crossing').view(ctx,screen,paint)
 const meteor=require('./meteor').view(ctx)
 const lucky=require('./lucky').make(ctx,W,H,safe)
 const special=magic.view(ctx,paint)
 const touchDown=landing.make(ctx,W,H)
 const baseScale=Math.min(W/390,(H-24)/790)
 const sprint=require('./sprint').view(ctx,screen,paint)
 const horizon=require('./horizon')(ctx,screen)
 const opening=require('./opening')(ctx,screen,paint)
 const high=makeSky(ctx,W,H,images,screen)
 const garden=require('./home-garden')(ctx)
 const glimpse=require('./home-glimpse').glimpse(ctx,screen,garden)
 const town=require('./city-art')(ctx)
 const scenery=landmarks(ctx,W,H)
 const light=require('./starlight')(ctx,screen)
 const travel=require('./travel-art')(ctx)
 // Reserve headroom above the highest possible jump on shorter screens.
 const compression=cap(((H*.585-safe-110)/baseScale-72)/254,.5,.86)
 const jumpY=H-Math.max(bottom,10)-92
 const summit=require('./homecoming')(ctx,screen,jumpY)
 const topBar=require('./flight-hud')(ctx,screen,light),lookRect=topBar.rect
 const panelWidth=Math.min(W-24,Math.round(W*.91),410)
 const room=H-safe-bottom,cityCompact=room<630
 const cityTop=safe+Math.min(190,Math.max(102,Math.round(room*.235)))
 const pitch=Math.min(78,Math.floor((H-bottom-cityTop-163)/4))
 const tile=Math.min(178,(W-36)/2)
 const cityRect=i=>i===8?{x:mid-tile-5,y:cityTop+4*pitch,w:tile*2+10,h:42}:
  {x:mid+(i%2?5:-tile-5),y:cityTop+Math.floor(i/2)*pitch,w:tile,h:pitch-7}
 const listEnd=cityRect(8).y+42
 const cityResume={x:mid-142,y:listEnd+(cityCompact?10:16),w:284,h:44}
 const cityStart={...cityResume,y:cityResume.y+52}
 const panelButton=(second=false)=>({x:mid-panelWidth/2+16,y:Math.round(H*.515)-(H<620?10:0)+(second?70:0),w:panelWidth-32,h:60})
 const recovery=require('./recovery')(ctx,screen,panelButton)
 const showWin=g=>g.phase==='won'&&g.time-g.landed>=.6
 const homeY=safe+Math.max(213,Math.round((H-safe-bottom)*.46))
 const resume={x:mid-140,y:homeY+55,w:280,h:56}
 const journeyButton={...resume,y:homeY+46,h:70}
 const challenge={...resume,y:homeY+123,h:46}
 const swap={x:mid-140,y:homeY+184,w:138,h:44}
 const backup={...swap,x:mid+2}
 const backupTitle=require('./edition').backup
 const rescue=[resume,challenge,{...swap,w:280}]
 function rescueActions(g,confirm){
  return confirm?[['cancelSwap','返回，保留原记录'],['reset','确认从第 0 阶开始']]:
   [['reload','重新读取进度'],...g.readIssue==='bad'?[['guard','查看'+backupTitle],['swap','重新开始…']]:[['hub','先玩星际挑战']]]
 }
 const resumeText=g=>g.phase==='won'?'查看上次成绩':g.phase==='lost'?'返回第 '+g.n+' 阶结算':'继续第 '+g.n+' 阶'
 function lobby(g,t){
  opening.welcome(homeY,t,g)
  label((g.recovered?'已自动恢复 · ':'')+byId(g.city).name+'   ·   最高 '+g.peak+' 阶',mid,homeY+25,14,'#bef9ee')
  const next=destination(g)
  if(next){
   const cy=homeY+81
   roundedRect(journeyButton,27,'#ffda80')
   label(resumeText(g),mid,cy-11,20,'#183757')
   const y=cy+14
   label(next.text,mid,y,14,'#674219')
   const dx=ctx.measureText(next.text).width/2+14
   for(const d of [-1,1])star(mid+d*dx,y,4.5,'#a46320')
  }else{
   roundedRect(resume,28,'#ffda80')
   label(resumeText(g),mid,homeY+83,20,'#183757')
  }
  roundedRect(challenge,23,'#103763e8')
  label('星际挑战',mid,homeY+146,16,'#fff8de')
  for(const d of [-1,1])star(mid+52*d,homeY+146,7,'#99ffde')
  roundedRect({ ...swap,w:280 },22,'#092e50be')
  line(mid,swap.y+13,mid,swap.y+31,'#bad7ea70',1)
  label('换城重玩',mid-70,swap.y+22,14,'#dff7ff')
  label(backupTitle,mid+70,swap.y+22,14,'#dff7ff')
 }
 // Bake just the fixed portion of the list. The four moving landmarks
 // use the current clock on every frame, including while choosing a city.
 let tiles,previousPick,uncached=false
 function releaseTiles(){tiles=null;previousPick=undefined}
 function list(pen,icons,pending,t){
  const {box,label}=art(pen)
  const roundedRect=(r,radius,fill)=>box(r.x,r.y,r.w,r.h,radius,fill)
  cityChoices.forEach((id,i)=>{
   const rect=cityRect(i),city=byId(id),selected=pending===id
   const x=rect.x,y=rect.y+rect.h/2
   roundedRect(rect,16,selected?'#fff4bb':'#9bd9ff90')
   roundedRect({...rect,x:x+1,y:rect.y+1,w:rect.w-2,h:rect.h-2},15,selected?'#ffce63':'#0a335deF')
   const bright=selected?'#152f4b':'#fff9e5',dim=selected?'#664015':'#b9eff7'
   if(!id){
    label(city.name,mid-66,y,16,bright)
    label(city.sub,mid+39,y,13,dim,false)
   }else{
    if(t!==null||id!==3&&id!==4)icons.badge(id,x+27,y,t)
    const name=x+tile*.59
    label(city.name,name,y-9,17,bright)
    label(city.sub,name,y+10,12,dim,false)
   }
   label(selected?'✓':'›',x+rect.w-14,y,selected?14:19,dim)
  })
 }
 function cityTiles(pending,t){
  const pick=pending??-1
  if(uncached||previousPick!==pick||typeof wx==='undefined'||!wx.createOffscreenCanvas){
   previousPick=pick;list(ctx,town,pending,t);return
  }
  const y=Math.floor(cityTop*dpr)
  try{
   if(!tiles){
    const width=Math.ceil(W*dpr),height=Math.ceil(listEnd*dpr)-y
    const layer=wx.createOffscreenCanvas({type:'2d',width,height})
    const pen=layer.getContext('2d')
    pen.setTransform(dpr,0,0,dpr,0,-y)
    tiles={layer,pen,icons:require('./city-art')(pen)}
   }
   const {layer,pen,icons}=tiles
   if(tiles.pick!==pick){
    pen.clearRect(0,y/dpr,layer.width/dpr,layer.height/dpr)
    list(pen,icons,pending,null)
    tiles.pick=pick
   }
   ctx.drawImage(layer,0,y/dpr,layer.width/dpr,layer.height/dpr)
  }catch(e){
   uncached=true;releaseTiles();list(ctx,town,pending,t);return
  }
  cityChoices.forEach((id,i)=>{
   if(id<1||id>4)return
   const p=cityRect(i)
   town.motion(id,p.x+27,p.y+p.h/2,t)
  })
 }
 function cityPanel(g,pending,t,changing,fromMenu){
  if(g.readIssue||g.cityChosen&&!changing)releaseTiles()
  if(g.readIssue){
   opening.welcome(homeY-14,t)
   const bad=g.readIssue==='bad'
   label(changing?'要重新开始吗？':bad?'存档未通过校验':'暂时读不到进度',mid,homeY+2,21,'#fff6ce')
   label(changing?'将替换损坏的进度，保留手动备份':bad?'已暂停保存，可查看本机备份':'已暂停保存，原进度不会被覆盖',mid,homeY+30,14,'#dcffff')
   rescueActions(g,changing).forEach(([,text],i)=>{
    const b=rescue[i]
    roundedRect(b,22,i?'#103763ed':'#ffda80')
    label(text,mid,b.y+b.h/2,i?16:18,i?'#ecffff':'#163657')
   })
   return
  }
  if(g.cityChosen&&!changing){lobby(g,t);return}
  const choosing=pending!=null
  const titleY=cityTop-(cityCompact?69:83)
  const fresh=!g.cityChosen&&!choosing&&!g.recovered
  if(fresh)opening.welcome(cityTop,t)
  else{
   ctx.fillStyle='#062d4bce';ctx.fillRect(0,0,W,H)
   label('选择出发城市',mid,titleY,26,'#fff9e5')
   const intro=changing?'选好城市后，再确认是否重玩':'已从自动存档恢复旅程'
   label(choosing?'保留收藏和最高阶，分数和心重新累计':intro,mid,titleY+35,choosing?12:14,'#cfefff')
  }
  cityTiles(pending,t)
  if(g.cityChosen||fromMenu){
   roundedRect(cityResume,22,'#fff9e7')
   label(fromMenu?'取消，返回菜单':'取消，返回首页',mid,cityResume.y+22,16,'#16446a')
   if(choosing){
    roundedRect(cityStart,22,'#ff6738')
    label('从'+byId(pending).name+'重新出发 · 第 0 阶',mid,cityStart.y+22,15,'white')
   }
  }else opening.promise(t,listEnd+33)
  if(!choosing&&!g.cityChosen&&!fromMenu){
   roundedRect(cityStart,22,'#103766e8')
   ;[backupTitle,'星际挑战'].forEach((s,i)=>label(s,mid+70*(2*i-1),cityStart.y+22,14,'#a5f8ec'))
  }
 }
 const ground=require('./ground')(ctx,W,H,images,crossing.scenes,dpr)
 function roundedRect(r,radius,fill){box(r.x,r.y,r.w,r.h,radius,fill)}
 function pressure(g){
  if(g.hold===null)return 0
  const tap=cap((g.time-g.pressAt)/.11),tick=1-cap((g.time-g.tickAt)/.094)
  return cap(.08+.12*smooth(tap)+.8*g.hold+.115*Math.sin(tap*Math.PI)+.038*tick)
 }
 // Sample by destination so the airborne and landing views meet at the
 // exact same height. The pad camera and the physics stay independent.
 // Keep the railway moving through contact. The two small offsets meet
 // at .04 of a step with unit speed, and vanish with zero slope at ±.16s.
 function cityLift(g){
  const j=g.jump
  if(g.phase!=='air'||!j?.ok)return 0
  const f=smooth(j.age/j.t)
  if(g.city!==3||g.n>=30)return .23*f
  const u=cap(1-(j.t-j.age)/.16)
  return .35*f+.04*u*u*u*u
 }
 function citySettle(g){
  const t=g.time-g.landed,left=1-smooth(t/.32)
  if(g.city!==3||g.n>30)return .77*left
  const u=cap(t/.16)
  return .65*left-.04*(1-u)*(1-u)*(1+6*u)
 }
 function skyLevel(g){
  if(g.crossing||g.city>=4&&g.n<=30&&!g.sprint&&!g.daily&&!g.tour){
   // Follow the stage camera through takeoff and landing, including short rises.
   const here=padAt(g,g.n)
   // Meet the shared sky at 30 without snapping the last camera settle.
   const rise=g.n===30&&!g.crossing?route[30].y/30:padAt(g,g.n+1).rise
   const takeoff=g.phase==='air'?cityLift(g)*rise:0
   const settle=citySettle(g)*here.rise
   return (here.y+takeoff-settle)*30/route[30].y
  }
  if(g.n===42&&g.phase==='air'&&g.jump.leap)return 42+2.23*smooth(g.jump.age/g.jump.t)
  if(g.n>=580){
   if(g.phase==='air'&&g.jump?.ok&&!isEntry(g.n))return g.n+smooth(g.jump.age/g.jump.t)
   return g.n
  }
  if(isExit(g.n))return g.n
  if(byId(g.city).scene&&g.n<=52){
   const lead=g.n<52 ? cityLift(g) : 0
   return g.n+lead-(g.n>0 ? citySettle(g) : 0)
  }
  return g.n-(g.n>0?1-smooth((g.time-g.landed)/.48):0)
 }
 function background(g){
  const level=skyLevel(g)
  const street=level<52?ground(level,g.time,g.city,g.encounter?.step===10?g.time-g.encounter.start:-1,g.daylight,g):null
  if(level>=52)ground.release()
  if(level>74)require('./celestial').begin(ctx,screen,g)
  if(level>14)high(level,g.time,g.time-g.landed,g.phase==='air',1,g)
  return street
 }
 // Reserve both choices and the full expansion before a press. Only widen
 // the field of view if a sprout at the opposite edge also needs the room.
 function frame(i,x){
  const half=mid/baseScale
  let l=x-50,r=x+50
  if(inSpace(i)){
   const b=route[i+1]
   if(b){
    const h=b.width/2+(magic.pads[i+1]===1?magic.expansion/2+9:5)
    l=Math.min(l,b.x-h);r=Math.max(r,b.x+h)
    const fork=magic.branch(i+1)
    if(fork){
     const a=magic.far(i+1),w=fork.width/2+6
     l=Math.min(l,a-w);r=Math.max(r,a+w)
    }
   }
   if(magic.pads[i]===1){
    const a=route[i],h=(a.width+magic.expansion)/2+9
    l=Math.min(l,a.x-h);r=Math.max(r,a.x+h)
   }
  }
  const radius=Math.max(half,(r-l)/2)
  return [mid/radius,cap(195,r-radius,l+radius)-195]
 }
 function routeScene(g,t,turn=false){
  const n=g.n,age=g.time-g.landed,j=g.jump,flying=g.phase==='air'||g.phase==='lost'
  const progress=flying?cap(j.age/j.t):0
  const flight=flying?point(j,j.age):null
  const actorX=(flight?flight.x:g.x)+(g.landingX-g.x)*(1-smooth(age/.18))
  let [scale,pan]=frame(n,actorX)
  if(flying&&j.ok&&inSpace(n)){
   const [s,p]=frame(n+1,actorX),u=smooth((progress-.5)*2)
   scale+=(s-scale)*u;pan+=(p-pan)*u
  }
  const ride=flying&&n===42&&j.leap
  let view=padAt(g,n).y+(ride?(route[44].y-route[42].y)*smooth(progress):0)-padAt(g,n).rise*.77*(1-smooth(age/.32))+
   (flying?padAt(g,n+1).rise*.23*smooth(progress):0)
  // Let the camera settle during the glide, before the boots touch down.
  if(flying&&j.tilt!=null)view+=route[500].rise*.52*smooth((progress-.67)/.33)
  if(n===500&&!g.tour&&!g.sprint&&!g.daily)view+=route[n].rise*.52*(1-smooth(age/.32))
  if(ride){
   const clearance=(H*.585-safe-102)/scale-66
   const excess=(point(j,j.age).y-view)*compression-clearance
   if(excess>0)view+=excess*excess/(excess+20)/compression
  }
  const origin=H*.65-smooth(view/route[1].y)*H*.065
  const load=pressure(g)
  const pilot=!!route[n].kind
  const heavy=n>300&&n<400
  const bounce=g.hold===null&&!flying?(heavy?1.89:1.18)*landing.spring(heavy?age*.8:age,g.reward?.perfect):0
  const kick=flying&&j.age<.24?-(pilot?8:6)*Math.sin(j.age*33)*Math.exp(-j.age*12):0
  const deflect=flying?kick:load*10+bounce*(heavy?14:10)
  const at=i=>({x:padAt(g,i).x,y:projectY(padAt(g,i).y,view,compression)+(i===n?deflect:0),w:padAt(g,i).width})
  const here=at(n),dir=n%2?-1:1
  if(g.alt){here.x=magic.far(n);here.w=magic.branch(n).width}
  if(!flying&&g.jump?.span)here.w+=(g.jump.span-here.w)*(1-smooth(age/.35))
  // Use one ballistic sample for both axes. Follow overshoots with the
  // whole scene, so a miss stays visible without changing its landing test.
  const actorY=(flight?projectY(flight.y,view,compression):here.y)-2
  const left=mid-(195+pan)*scale
  if(flying&&j.tilt!=null){
   const target=at(n+1)
   return require('./spaceway/uranus').fly(ctx,screen,g,t,paint,drawTurnPad,scale,left,origin,here,target)
  }
  if(turn==='layout'){
   const target=at(n+1)
   return {actor:{x:left+actorX*scale,y:origin+actorY*scale},target:{x:left+target.x*scale,y:origin+target.y*scale,w:target.w*scale,stage:n+1,kind:route[n+1].kind},
    here:{x:left+here.x*scale,y:origin+here.y*scale,w:here.w*scale},scale,face:dir}
  }
  ctx.save();ctx.translate(left,origin);ctx.scale(scale,scale)
  if(g.sprint)sprint.shadow(g,view,compression,actorX,actorY)
  const trailFade=turn?1-smooth((progress-.09)/.30):1-smooth((progress-.72)/.28)
  const lit=flying&&light.trail(g,j.age,age=>{
   const pos=point(j,age)
   return {x:pos.x,y:projectY(pos.y,view,compression)-25}
  },1,false,trailFade)
  const settle=arrival(g)
  if(flying&&j.wind){
   ctx.save();ctx.globalAlpha*=Math.sin(Math.PI*progress)
   for(const d of [-1,1])for(let i=0;i<3;i++){
    const x=actorX+d*(16+9*i),y=actorY-13+i*6
    ctx.strokeStyle=i?'#fffef7':'#9fefef';ctx.lineWidth=3.5-i*.7
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+d*27,y+8,x+d*(34-4*i),y-17+i*4);ctx.stroke()
    star(x+d*(34-4*i),y-17+i*4,3,'#fffbd9')
   }
   ctx.restore()
  }
  if(!turn&&!settle)touchDown.aura(g,actorX,actorY)
  special.celebrate(g,here.x,here.y)
  if(!g.alt&&!g.reward?.meteor&&g.reward?.prize&&age<.86&&!flying){
   const u=age/.86
   ctx.save();ctx.globalAlpha*=1-smooth((u-.54)/.46)
   for(let i=0;i<7;i++){
    const a=i*.54-.05,r=22+56*Math.sin(1.8*u)
    const x=actorX+r*Math.cos(a),y=here.y-13-r*Math.sin(a)+26*u*u
    star(x,y,10-4*u,'#9d4bfc');star(x,y,7-3*u,'#fff5af')
   }
   ctx.restore()
  }
  if(!g.crossing&&n>0&&age<.64&&!(n===500&&!g.tour&&!g.daily&&!g.sprint)&&!require('./spaceway/flights')(g.n)?.departed(g)){
   const prev=at(n-1),fade=.58*(1-smooth(age/.64))
   if(g.reward?.leftAlt){prev.x=magic.far(n-1);prev.w=magic.branch(n-1).width}
   ctx.save();ctx.globalAlpha=fade
   if(g.reward?.leftAlt&&inSpace(n-1))special.deck(n-1,prev.x,prev.y,t)
   else island(n-1,prev,t,false,-1,false,0,g.city)
   ctx.restore()
  }
  ctx.save()
  const gardenLift=settle?(gardenY(screen)-origin)/scale-2-actorY:0
  const shiftX=settle*(130-actorX),shiftY=settle*gardenLift
  if(settle){
   ctx.translate(shiftX,shiftY)
   ctx.globalAlpha*=1-smooth((age-.15)/.38)
  }
  if(turn)ctx.globalAlpha=1-smooth((progress-.38)/.46)
  ctx.translate(0,here.y);ctx.scale(1,1-deflect/33)
  if(g.alt)special.deck(n,here.x,0,t)
  else island(n,{...here,y:0},t,false,age,g.reward?.perfect,load,g.city)
  lucky.pad(g,here.x,0,here.w,false,inSpace(n))
  ctx.restore()
  if(flying&&!turn)touchDown.launch(g,j.x,here.y)
  if(!turn&&!settle)light.landing(g,actorX,here.x-here.w/2+6,here.x+here.w/2-6,here.y+2)
  if(n<MAX_STAGE&&!turn&&(!g.crossing||n<g.crossing.end)){
   const target=at(n+1)
   if(magic.pads[n+1]===1)target.w=flying?j.span:magic.width(g)
   const holding=g.hold!==null
   ctx.save()
   if(g.crossing&&!holding&&!flying)ctx.globalAlpha=smooth(age/.16)
   else if(!g.crossing&&!flying&&!holding&&!lucky.goldTag(g))ctx.globalAlpha=smooth((age-.08)/.2)
   const wind=require('./route').breeze(g)
   if(wind){
    const far=at(45),tagY=far.y+(origin+far.y*scale<safe+116?35:-18)
    ctx.save();ctx.globalAlpha*=ride||g.hold>wind.lo?1:.78
    paint.pad(far.x,far.y,far.w,'normal',t)
    box(far.x-40,tagY-12,80,23,11,'#093b55')
    label('↑ 45 阶',far.x,tagY,14,'#77ffea')
    box(far.x-36,far.y-5,72,5,2,'#77ffea');ctx.restore()
   }
   const plan=!wind&&!flying&&holding&&g.guideActive?shot(n,g.x,g.hold,g):null
   const showFeet=g.crossing||n<3||(!g.tour&&g.from===0&&g.peak<10)
   if(plan){
    for(let i=2;i<14;i++){
     const p=point(plan,plan.t*i/14),r=2.2+.45*Math.sin(i*.6-t*4)
     const y=projectY(p.y,view,compression)-25+(showFeet?16*smooth((i-10)/4):0)
     oval(p.x,y,r+1,r+1,'#12658b55')
     oval(p.x,y,r,r,'#fffdf5ed')
    }
   }
   const space=inSpace(n+1)
   const kind=space&&magic.pads[n+1]
   island(n+1,target,t,kind!==1||magic.narrow(n+1,target.w),-1,false,0,g.city)
   lucky.pad(g,target.x,target.y,target.w,true,space)
   const gleam=space&&flying&&j.ok?1-smooth((progress-.36)/.39):1
   if(gleam&&kind!==2)paint.star(target.x,target.y-(30-Math.sin(t*3)*3)*gleam,(space?14:17)*gleam,t)
   special(g,target,t,plan,pan)
   if(plan&&showFeet){
    // Feet at the predicted contact plane. The marker never snaps to a pad.
    oval(plan.end,target.y-4,9,4.5,'#105b888c')
    oval(plan.end,target.y-4,7,3,'#fffdf5')
   }
   ctx.restore()
  }
  if(flying&&!lit){
   ctx.save()
   for(let i=1;i<=11;i++){
    const f=j.age-i*.016
    if(f<=0)break
    const trail=point(j,f),r=9-i*.6
    ctx.globalAlpha=(1-i/12)*.85*trailFade
    oval(trail.x,projectY(trail.y,view,compression)-25,r,r,'#fff7c5')
   }
   ctx.restore()
  }
  const scarf=worn.get(ctx)
  if(flying&&scarf&&!j.missed&&!lit&&n<990){
   ctx.save()
   for(let i=1;i<=7;i++){
    const f=j.age-i*.035
    if(f<0)break
    const v=point(j,f)
    ctx.globalAlpha*=.91*trailFade
    star(v.x,projectY(v.y,view,compression)-11+6*Math.sin(i*2+t*6),7-i*.6,silk[scarf][i%3])
   }
   ctx.restore()
  }
  const face=flying?(Math.sign(j.vx)||dir):dir
  if(turn){
   const target=at(n+1)
   ctx.restore()
   return {actor:{x:left+actorX*scale,y:origin+actorY*scale},target:{x:left+target.x*scale,y:origin+target.y*scale,w:target.w*scale},scale,face}
  }
  if(!turn&&!settle)meteor(g,view,compression,actorX,actorY)
  if(settle){
   // Start at the true contact point, then reframe the same sprout and pad.
   const x=actorX+shiftX,y=actorY+shiftY
   ctx.save();ctx.translate(x+65,y+2)
   garden(t,g.homeSeed||1,age,g.tour?g.tour.origin:g.city,null,souvenirs.collection(g),g.homeStyle);ctx.restore()
   oval(x,y,24,3,'#07586652')
   touchDown.burst(g,x,y+2)
   paint.hero(x,y,t,face,0,false,bounce,0,true,false,null,false,undefined,1-smooth((age-.16)/.65))
  }else if(!flying){
   oval(actorX,actorY,24+load*6,3,'#07586652')
   light.feet(g,actorX,actorY)
   touchDown.burst(g,actorX,here.y)
   if(g.city===8&&n>0&&n<52&&age>=0&&age<.39&&g.reward&&g.hold===null&&!g.alt)paint.spray(here.x,here.y,here.w,age)
   const stick=g.hold===null&&g.reward&&age<.4&&n<980?aerial.finish(age,g.reward.perfect,aerial.rotates(j?.move)||g.perfect%5===0):0
   const edge=stick&&!g.reward.perfect?(Math.sign(g.landingX-here.x)||1):0
   const lean=edge*stick*(.19-.28*smooth((age-.09)/.14))
   paint.hero(actorX,actorY,t,face,load,false,bounce,(n>=980&&!load?-.09*Math.sin(age*4):0)+face*load*.10+lean,age<.5||n>=980,false,null,false,undefined,n>=100?1:0,load?'':n>=980?'home':n>=35&&n<=65?'sky':'',0,0,0,0,0,0,stick,edge*face)
  }else{
   const stretch=1-smooth(j.age/.16)
   const wheel=j.move==='wheel'
   const roll=j.move==='tuck'?(ride?aerial.phase(progress):aerial.action(progress)):0
   const split=j.move&&j.move!=='tuck'?aerial.spread(progress):0
   const stride=j.missed||n>=990?0:(1-split)*(2*cap((Math.abs(j.end-g.x)-125)/132)-1)
   const pose=wheel?Math.PI*2*aerial.action(progress):j.move==='stag'?.32*split:j.move==='pike'?-.44*split:0
   const angle=(j.missed?.45:.22*Math.sin(2*Math.PI*progress))+pose
   paint.hero(actorX,actorY,t,face,0,true,-stretch*.64+.43*smooth((progress-.78)/.22),face*angle,!j.missed,j.missed,null,false,undefined,n>=100?1:0,progress>.29||n>=990?'coast':'',roll,stride,progress,0,0,split,0,0,j.move)
  }
  ctx.restore()
  if(!turn&&n>=31&&n<62){
   const level=skyLevel(g)
   ctx.save()
   for(let i=0;i<8;i++){
    const f=(level-31-i*3)/7
    if(f<=0||f>=1)continue
    const y=H*(1.26*f-.13) 
    const x=(i%2?.84:.15)*W+Math.sin(t*.38+i)*W*.095
    ctx.globalAlpha=.23*Math.sin(f*Math.PI)
    for(let j=-2;j<=2;j++)oval(x+j*21,y+Math.cos(j*3+i)*7,36,12+3*Math.cos(j),'#fffcec')
   }
   if(flying&&j.wind){
    ctx.globalAlpha=.54*Math.sin(Math.PI*progress)
    for(let i=0;i<8;i++)oval(left+actorX*scale+(i%2?1:-1)*(24+progress*63),origin+actorY*scale+i*3,11+i,5,'#fffcec')
   }
   ctx.restore()
  }
  if(!turn&&!flying&&!g.crossing){
   const gap=inSpace(n)&&!g.alt?Math.max(50,strata(n).h*Math.min(1,here.w/100)+(n>=980?22:16)):38
   touchDown.badge(g,left+actorX*scale,origin+(here.y+gap)*scale+14)
  }
  if(!turn&&!flying)opening.trail(g,left+actorX*scale,origin+(actorY-56)*scale,t)
  if(n<990&&!g.crossing&&!g.tour&&!flying&&g.hold==null&&g.reward&&g.reward.perfect&&age<.48){
   const u=smooth(age/.48),x=mid+(actorX-195-pan)*scale,y=origin+(actorY-65)*scale
   paint.star(x+(24-x)*u+Math.sin(Math.PI*u)*28,y+(safe+67-y)*u-38*Math.sin(Math.PI*u),14-6*u,t)
  }
 }
 function nowPlaying(ui){
  const levelsAt=levels[ui.file]
  if(!levelsAt)return
  const t=ui.seconds*10,tick=Math.floor(t),f=t-tick
  const read=i=>parseInt(levelsAt[(tick+i+levelsAt.length)%levelsAt.length],16)
  const level=i=>read(i)*(1-f)+read(i+1)*f
  const small=H<680,y=H-Math.max(bottom,10)-(small?37:45)
  const tint=ui.file==='sun'?'#ffd593':ui.file==='lamp'?'#c2bbff':'#84f2e5'
  ctx.save()
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.globalAlpha*=ui.mix
  // The near edge of a perspective pad can reach the bottom of the screen.
  // Fade it out above the title without moving the play field or the player.
  const skyTop=y-(small?64:88)
  const shade=ctx.createLinearGradient(0,skyTop,0,y-9)
  shade.addColorStop(0,'#07193300');shade.addColorStop(.26,'#07193326')
  shade.addColorStop(.76,'#071933df');shade.addColorStop(1,'#071933fa')
  ctx.fillStyle=shade;ctx.fillRect(0,skyTop,W,H-skyTop)
  ctx.translate(mid,y+7*(1-ui.mix))
  const size=small?16:18,prefix=small?55:62
  const half=ui.title.length*size/2
  label('正在播放',-half-4,0,small?12:13,tint)
  label(ui.title,prefix/2,0,size,'#fff8e3')
  const edge=half+prefix/2+12
  for(const d of [-1,1]){
   line(d*(edge+9),0,d*(edge+37),0,tint+'74',1)
   star(d*edge,0,3.2+level(0)*.16,tint)
  }
  // A short history of the music fans out from the present sample.
  const baseline=small?21:25
  for(let i=-14;i<=14;i++){
   const a=Math.abs(i),v=level(-a)
   const h=2+Math.pow(v/15,2)*(1-a/17)*(small?15:19)
   ctx.globalAlpha=ui.mix*(1-.044*a)
   box(i*5-1.3,baseline-h/2,2.6,h,1.3,a<=1?'#fff9d9':tint)
  }
  ctx.restore()
 }
 const gallery=makeGallery(ctx,screen,scenery,light)
 const overview=gallery.draw
 const lossPanel=recovery.loss
 function drawHUD(g){
  const feedback=opening.first(g)&&g.reward&&g.phase==='ready'&&g.hold===null&&g.time-g.landed<.85
  topBar.draw(g,feedback?(g.reward.perfect?'完美 +3':'落稳 +1'):null)
  if(!feedback&&g.n<990&&!opening.guiding(g)){
   const vista=(g.n===360||g.n===540)&&H<700
   light.banner(g,safe+(vista?104:H<620?118:121))
  }
 }
 function draw(g,panel,t,options={},rear){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
  if(panel==='cityLab'){crossing.menu(t);return}
  if(panel==='hub'){ground(0,t,g.city,-1,g.daylight);sprint.hub(t,options.menuRoute==='hub');return}
  if(panel==='city'){
   const id=options.selectedCity??g.city
   const saved=options.selectedCity==null?g.daylight:null
   ground(0,t,id,-1,id===1?saved??daylight():null)
   cityPanel(g,options.selectedCity,t,options.changing,options.menuRoute==='swap');return
  }
  if(panel==='look'){overview(g,options,t);return}
  if(g.crossing){
   crossing.place(g).scene(g,skyLevel(g))
   if(g.phase!=='lost')routeScene(g,t)
   crossing.hud(g)
   return
  }
  const street=background(g)
  if(g.sprint?.done){sprint.draw(g);return}
  if(g.phase==='lost'){lossPanel(g);return}
  if(g.encounter?.step===10)ground.fly(g)
  horizon(g)
  travel.live(g,W,H,g.n>=649&&g.n<=651?skyLevel(g):g.n)
  light.sky(g)
  touchDown.rain(g)
  lucky.sky(g,!!rear)
  const flyPast=g.phase==='air'&&g.encounter?.step===30&&g.time-g.encounter.start<3.95
  scenery.play(g,street,flyPast?routeScene(g,t,'layout').actor:null)
  if(rear)require('./spaceway/flights')(g.n).wake(ctx,screen,g,rear,{light,lucky,meteor,t,drawTurnPad,drawTurnHero,turnLayout,touchDown})
  else routeScene(g,t)
  if(rear)lucky.badge(g)
  if(g.daily)return
  if(g.sprint){sprint.draw(g);return}
  if(showWin(g)&&!g.tour){
   ctx.save();ctx.globalAlpha*=.43+.57*smooth((g.time-g.landed-.6)/.3)
   summit.draw(g);ctx.restore();return
  }
  const mix=opening.guiding(g)?0:options.listening?.mix||0
  ctx.save()
  ctx.globalAlpha=1-.69*mix
  if(g.phase==='won')ctx.globalAlpha*=1-smooth((g.time-g.landed-.28)/.32)
  drawHUD(g)
  ctx.restore()
  travel.marker(g,...topBar.marker)
 }
 function drawTurnRoute(g,t){
  ctx.setTransform(dpr,0,0,dpr,0,0)
  light.sky(g)
  return routeScene(g,t,true)
 }
 function drawTurnDeparture(g,t){
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,W,H)
  background(g)
  light.sky(g)
  return routeScene(g,t,'layout')
 }
 const turnLayout=g=>routeScene(g,g.time,'layout')
 function makeTurnSky(layerCtx){
  const draw=makeSky(layerCtx,W,H,images,screen)
  return (g,cloudStrength)=>{
   layerCtx.setTransform(dpr,0,0,dpr,0,0)
   layerCtx.fillStyle='#061426';layerCtx.fillRect(0,0,W,H)
   draw(skyLevel(g),g.time,g.time-g.landed,true,cloudStrength)
  }
 }
 function drawTurnHero(g,t,layout,anchor,shrink){
  const {scale,face}=layout
  const stretch=1-smooth(g.jump.age/.14)
  ctx.save()
  ctx.translate(anchor.x,anchor.y)
  ctx.scale(scale*shrink,scale)
  paint.hero(0,0,t,face,0,true,-stretch*.78,face*.22*Math.sin(2*Math.PI*g.jump.age/g.jump.t),true,false,null,false,undefined,g.n>=100?1:smooth(g.jump.age/.22))
  ctx.restore()
 }
 function drawOrbitStar(t,target,scale){
  ctx.save()
  ctx.translate(target.x,target.y)
  ctx.scale(scale,scale)
  paint.star(0,Math.sin(t*3)*3,17,t)
  ctx.restore()
 }
 function drawTurnPad(t,target,scale,departing=false){
  ctx.save()
  ctx.translate(target.x,target.y)
  ctx.scale(scale,scale)
  const w=target.w/scale
  if(target.stage===500&&target.tilt!=null){
   ctx.rotate(target.tilt)
   shard(500,0,0,w,t,true,-1,false,target.lit)
   if(target.lit)paint.star(0,(-30+Math.sin(t*3)*3)*target.lit,14*target.lit,t)
   ctx.restore()
   return
  }
  island(target.stage,{x:0,y:0,w},t,!departing)
  if(!departing)paint.star(0,-30+Math.sin(t*3)*3,inSpace(target.stage)?14:17,t)
  ctx.restore()
 }
 function hit(x,y,g,panel,options={}){
  const inside=r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h
  if(panel==='cityLab')return crossing.menu(0,x,y)
  if(panel==='hub')return sprint.menu(x,y)
  if(panel==='city'){
   if(g.readIssue)return rescueActions(g,options.changing)[rescue.findIndex(inside)]?.[0]||null
   if(g.cityChosen&&!options.changing){
    if(inside(destination(g)?journeyButton:resume))return 'resumeCity'
    if(inside(challenge))return 'hub'
    if(inside(swap))return 'swap'
    return inside(backup)?'guard':null
   }
   if(!g.cityChosen&&options.menuRoute!=='swap'&&options.selectedCity==null&&inside(cityStart))return x<mid?'guard':'hub'
   if((g.cityChosen||options.menuRoute==='swap')&&inside(cityResume))return 'cancelSwap'
   if(options.selectedCity!=null&&inside(cityStart))return 'startCity'
   for(let i=0;i<cityChoices.length;i++)if(inside(cityRect(i)))return 'city'+cityChoices[i]
   return null
  }
  if(g.crossing)return crossing.hit(g,x,y)
  if(g.sprint)return sprint.hit(g,x,y)
  if(panel==='look')return gallery.hit(x,y,g,options)
  if(g.phase==='lost'){
   if(g.hearts&&inside(panelButton()))return 'revive'
   if(inside(panelButton(g.hearts>0)))return 'restart'
   return null
  }
  if(g.phase==='won'){
   if(g.tour||!showWin(g))return null
   return summit.hit(x,y,g)
  }
  if(!g.tour&&g.hold===null&&inside(lookRect))return 'menu'
  if(g.phase!=='ready'||g.hold!==null)return null
  if(inside(lookRect))return 'look'
  if(topBar.freshStreet(g)&&inside(topBar.pickCity))return 'pickCity'
  if(y>safe+78)return 'jump'
  return null
 }
 return {releaseTiles,recovery,opening,draw,hit,summit,glimpse,lossPanel,gallery,overview,nowPlaying,drawHUD,skyLevel,makeTurnSky,drawTurnRoute,drawTurnHero,drawTurnPad,drawOrbitStar,drawTurnDeparture,turnLayout}
}
