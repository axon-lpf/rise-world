const {worn,silk}=require('./scarf')
const magic=require('./magic')
const landing=require('./landing')
const destination=require('./destination')
const {MAX_STAGE,route,cap,point,projectY,shot}=require('./route')
const landmarks=require('./landmarks')
const sprites=require('./sprites')
const art=require('./art')
const makeSky=require('./sky')
const {arrival,gardenY}=require('./spaceway/home-sky')
const {isExit,isEntry}=require('./spaceway/model')
const {byId}=require('./city')
const souvenirs=require('./souvenirs')
const makeGallery=require('./gallery')
const levels=require('./music-levels')
const smooth=v=>{v=cap(v);return v*v*(3-2*v)}

module.exports=function render(canvas,ctx,images,screen,paint=sprites(ctx)){
 const {box,oval,label,star,line}=art(ctx)
 const {W,H,dpr,bottom,safe}=screen,mid=W/2
 const decks=require('./decks')(ctx)
 const meteor=require('./meteor').view(ctx)
 const lucky=require('./lucky').make(ctx,W,H)
 const special=magic.view(ctx,paint)
 const touchDown=landing.make(ctx,W,H)
 const scale=Math.min(W/390,(H-24)/790)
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
 const compression=cap(((H*.585-safe-110)/scale-72)/254,.5,.86)
 const jumpY=H-Math.max(bottom,10)-92
 const summit=require('./homecoming')(ctx,screen,jumpY)
 const topBar=require('./flight-hud')(ctx,screen,light),lookRect=topBar.rect
 const panelWidth=Math.min(W-24,Math.round(W*.91),410)
 const cityChoices=[1,2,3,0]
 const cityCompact=H-safe-bottom<630
 const cityTop=cityCompact?safe+121:Math.max(safe+140,H*.255)
 const cityRect=i=>({x:mid-142,y:cityTop+i*(cityCompact?58:67),w:284,h:54})
 const listEnd=cityRect(3).y+54
 const cityResume={x:mid-142,y:listEnd+(cityCompact?12:22),w:284,h:44}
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
 const resumeText=g=>g.phase==='won'?'查看上次成绩':g.phase==='lost'?'返回第 '+g.n+' 阶结算':'继续第 '+g.n+' 阶'
 function lobby(g,t){
  opening.welcome(homeY,t,g)
  label((g.recovered?'已恢复 · ':'')+byId(g.city).name+'   ·   最高 '+g.peak+' 阶',mid,homeY+25,14,'#bef9ee')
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
  label('云端守护',mid+70,swap.y+22,14,'#dff7ff')
 }
 function cityPanel(g,pending,t,changing){
  if(g.cityChosen&&!changing){lobby(g,t);return}
  const choosing=pending!=null
  const titleY=cityTop-(cityCompact?69:83)
  const fresh=!g.cityChosen&&!choosing&&!g.recovered
  if(fresh)opening.welcome(cityTop,t)
  else{
   ctx.fillStyle='#062d4bce';ctx.fillRect(0,0,W,H)
   label('选择出发城市',mid,titleY,26,'#fff9e5')
   const intro=changing?'选好城市后，再确认是否重玩':'已从本机备份恢复旅程'
   label(choosing?'保留收藏和最高阶，分数和心重新累计':intro,mid,titleY+35,choosing?12:14,'#cfefff')
  }
  cityChoices.forEach((id,i)=>{
   const rect=cityRect(i),city=byId(id),selected=choosing?pending===id:g.city===id&&g.cityChosen
   if(fresh){
    roundedRect(rect,18,'#bdf4ff70')
    box(rect.x+1,rect.y+1,rect.w-2,rect.h-2,17,'#0a3969f2')
    label('›',rect.x+267,rect.y+25,23,'#94f3d9')
   }else roundedRect(rect,18,selected?'#f4bf50':'#0a5278')
   town.badge(id,rect.x+28,rect.y+27,t)
   label(city.name,rect.x+88,rect.y+27,16,selected?'#173954':'#fff9e5')
   label(city.sub,rect.x+(fresh?190:203),rect.y+27,12,selected?'#173954':'#c6eaf5',false)
  })
  if(g.cityChosen){
   roundedRect(cityResume,22,'#fff9e7')
   label('取消，返回首页',mid,cityResume.y+22,16,'#16446a')
   if(choosing){
    roundedRect(cityStart,22,'#ff6738')
    label('从'+byId(pending).name+'重新出发 · 第 0 阶',mid,cityStart.y+22,15,'white')
   }
  }else opening.promise(t,listEnd+33)
  if(!choosing&&!g.cityChosen){
   roundedRect(cityStart,22,'#103766e8')
   ;['云端守护','星际挑战'].forEach((s,i)=>label(s,mid+70*(2*i-1),cityStart.y+22,14,'#a5f8ec'))
  }
 }
 const ground=require('./ground')(ctx,W,H,images)
 function roundedRect(r,radius,fill){box(r.x,r.y,r.w,r.h,radius,fill)}
 function pressure(g){
  if(g.hold===null)return 0
  const tap=cap((g.time-g.pressAt)/.11),tick=1-cap((g.time-g.tickAt)/.094)
  return cap(.08+.12*smooth(tap)+.8*g.hold+.115*Math.sin(tap*Math.PI)+.038*tick)
 }
 function skyLevel(g){
  if(g.n===42&&g.phase==='air'&&g.jump.leap)return 42+2.23*smooth(g.jump.age/g.jump.t)
  if(g.n>=580){
   if(g.phase==='air'&&g.jump?.ok&&!isEntry(g.n))return g.n+smooth(g.jump.age/g.jump.t)
   return g.n
  }
  if(isExit(g.n))return g.n
  if(g.city&&g.n<=52){
   // Match the .23 camera lead during the jump. The rest settles on landing.
   const lead=g.n<52&&g.phase==='air'&&g.jump?.ok ? .23*smooth(g.jump.age/g.jump.t) : 0
   return g.n+lead-(g.n>0 ? .77*(1-smooth((g.time-g.landed)/.48)) : 0)
  }
  return g.n-(g.n>0?1-smooth((g.time-g.landed)/.48):0)
 }
 function background(g){
  const level=skyLevel(g)
  const street=level<52?ground(level,g.time,g.city,g.encounter?.step===10?g.time-g.encounter.start:-1):null
  if(level>=52)ground.release()
  if(level>14)high(level,g.time,g.time-g.landed,g.phase==='air',1,g)
  return street
 }
 function routeScene(g,t,turn=false){
  const n=g.n,age=g.time-g.landed,j=g.jump,flying=g.phase==='air'||g.phase==='lost'
  const progress=flying?cap(j.age/j.t):0
  const ride=flying&&n===42&&j.leap
  let view=route[n].y+(ride?(route[44].y-route[42].y)*smooth(progress):0)-route[n].rise*.77*(1-smooth(age/.32))+
   (flying?route[n+1].rise*.23*smooth(progress):0)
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
  const at=i=>({x:route[i].x,y:projectY(route[i].y,view,compression)+(i===n?deflect:0),w:route[i].width})
  const here=at(n),dir=n%2?-1:1
  if(g.alt){here.x=magic.far(n);here.w=magic.branch(n).width}
  if(!flying&&g.jump?.span)here.w+=(g.jump.span-here.w)*(1-smooth(age/.35))
  // Use one ballistic sample for both axes. Follow overshoots with the
  // whole scene, so a miss stays visible without changing its landing test.
  const flight=flying?point(j,j.age):null
  const actorX=(flight?flight.x:g.x)+(g.landingX-g.x)*(1-smooth(age/.18))
  const actorY=(flight?projectY(flight.y,view,compression):here.y)-2
  const margin=50-(W/scale-390)/2
  const pan=actorX-cap(actorX,margin,390-margin)
  const left=mid-(195+pan)*scale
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
  if(n>0&&age<.64){
   const prev=at(n-1),fade=.58*(1-smooth(age/.64))
   if(g.reward?.leftAlt){prev.x=magic.far(n-1);prev.w=magic.branch(n-1).width}
   ctx.save();ctx.globalAlpha=fade
   decks.hull(n-1,prev.x,prev.y,prev.w,t,-1,true)
   paint.pad(prev.x,prev.y,prev.w,'normal',t,false,isExit(n-1)?'regular':route[n-1].kind)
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
  if(!g.alt)decks.hull(n,here.x,0,here.w,t,age,true)
  if(g.alt)special.deck(n,here.x,0,t)
  else paint.pad(here.x,0,here.w,'normal',t,false,route[n].kind,age,g.reward?.perfect,load)
  lucky.pad(g,here.x,0,here.w)
  ctx.restore()
  if(flying&&!turn)touchDown.launch(g,j.x,here.y)
  if(!turn&&!settle)light.landing(g,actorX,here.x-here.w/2+6,here.x+here.w/2-6,here.y+2)
  if(n<MAX_STAGE&&!turn){
   const target=at(n+1)
   if(magic.pads[n+1]===1)target.w=flying?j.span:magic.width(g)
   const holding=g.hold!==null
   ctx.save()
   if(!flying&&!holding&&!lucky.goldTag(g))ctx.globalAlpha=smooth((age-.08)/.2)
   const wind=require('./route').breeze(g)
   if(wind){
    const far=at(45),tagY=far.y+(origin+far.y*scale<safe+116?35:-18)
    ctx.save();ctx.globalAlpha*=ride||g.hold>wind.lo?1:.78
    paint.pad(far.x,far.y,far.w,'normal',t,false,route[45].kind)
    box(far.x-40,tagY-12,80,23,11,'#093b55')
    label('↑ 45 阶',far.x,tagY,14,'#77ffea')
    box(far.x-36,far.y-5,72,5,2,'#77ffea');ctx.restore()
   }
   const plan=!wind&&!flying&&holding&&g.guideActive?shot(n,g.x,g.hold,g):null
   const showFeet=n<3||(!g.tour&&g.from===0&&g.peak<10)
   if(plan){
    for(let i=2;i<14;i++){
     const p=point(plan,plan.t*i/14),r=2.2+.45*Math.sin(i*.6-t*4)
     const y=projectY(p.y,view,compression)-25+(showFeet?16*smooth((i-10)/4):0)
     oval(p.x,y,r+1,r+1,'#12658b55')
     oval(p.x,y,r,r,'#fffdf5ed')
    }
   }
   oval(target.x,target.y+4,target.w*.56,14,'#ffe58a55')
   decks.hull(n+1,target.x,target.y,target.w,t,-1,true)
   paint.pad(target.x,target.y,target.w,'target',t,false,route[n+1].kind)
   lucky.pad(g,target.x,target.y,target.w,true)
   paint.star(target.x,target.y-30+Math.sin(t*3)*3,17,t)
   special(g,target,t,plan)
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
   paint.hero(actorX,actorY,t,face,load,false,bounce,(n>=980&&!load?-.09*Math.sin(age*4):0)+face*load*.10+(!load&&!g.reward?.perfect&&g.reward&&age<.43?Math.sign(g.x-route[n].x)*.21*Math.sin(age*21)*(1-age/.43):0),age<.5||n>=980,false,null,false,undefined,n>=100?1:0,load?'':n>=980?'home':age<.42&&g.reward&&!g.reward.perfect?'balance':n>=35&&n<=65?'sky':'')
  }else{
   const stretch=1-smooth(j.age/.16)
   const roll=n===42&&j.leap===3&&j.ok&&g.retryAt!==n?require('./aerial').phase(progress):0
   paint.hero(actorX,actorY,t,face,0,true,-stretch*.64+.43*smooth((progress-.78)/.22),face*(j.missed?.45:.22*Math.sin(2*Math.PI*progress)),!j.missed,j.missed,null,false,undefined,n>=100?1:0,progress>.29||n>=990?'coast':'',roll)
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
  if(!turn&&!flying)touchDown.badge(g,left+actorX*scale,origin+(here.y+38)*scale+14)
  if(!turn&&!flying)opening.trail(g,left+actorX*scale,origin+(actorY-56)*scale,t)
  if(n<990&&!g.tour&&!flying&&g.hold==null&&g.reward&&g.reward.perfect&&age<.48){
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
 function controls(g,mix){
  const held=g.hold!==null
  const energyY=H-Math.max(bottom,10)-25
  if(!g.tour&&!g.sprint&&!g.daily&&held)return
  if(held){
   const x=mid-84,y=energyY
   box(x-2,y-3,168,6,3,'#153e5875')
   if(g.hold>0)box(x,y-1.8,164*g.hold,3.6,2,'#ffdf87')
   oval(x+164*g.hold,y,3,3,'#fffde4')
   if(g.n>=30&&g.guideActive){
    box(mid-34,y-29,68,19,10,'#073b5db8')
    label('星光指引',mid,y-19,11,'#fff5bd')
   }
  }
  
 }
 const gallery=makeGallery(ctx,screen,scenery,light)
 const overview=gallery.draw
 const lossPanel=recovery.loss
 function drawHUD(g,stageY=safe+58,mix=0){
  const feedback=opening.first(g)&&g.reward&&g.phase==='ready'&&g.hold===null&&g.time-g.landed<.85
  topBar.draw(g,feedback?(g.reward.perfect?'完美 +3':'落稳 +1'):null)
  if(!feedback&&g.n<990&&!opening.guiding(g))light.banner(g,safe+(H<620?118:121))
  if(g.phase!=='won')controls(g,mix)
 }
 function draw(g,panel,t,options={}){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
  if(panel==='hub'){ground(0,t,g.city);sprint.hub(t);return}
  if(panel==='city'){ground(0,t,options.selectedCity??g.city);cityPanel(g,options.selectedCity,t,options.changing);return}
  if(panel==='look'){overview(g,options,t);return}
  const street=background(g)
  if(g.sprint?.done){sprint.draw(g);return}
  if(g.phase==='lost'){lossPanel(g);return}
  if(g.encounter?.step===10)ground.fly(g)
  horizon(g)
  travel.live(g,W,H,g.n>=649&&g.n<=651?skyLevel(g):g.n)
  light.sky(g)
  touchDown.rain(g)
  lucky.sky(g)
  const crossing=g.phase==='air'&&g.encounter?.step===30&&g.time-g.encounter.start<3.95
  scenery.play(g,street,crossing?routeScene(g,t,'layout').actor:null)
  routeScene(g,t)
  if(g.daily){controls(g,0);return}
  if(g.sprint){sprint.draw(g);controls(g,0);return}
  if(showWin(g)&&!g.tour){
   ctx.save();ctx.globalAlpha*=.43+.57*smooth((g.time-g.landed-.6)/.3)
   summit.draw(g);ctx.restore();return
  }
  const mix=opening.guiding(g)?0:options.listening?.mix||0
  ctx.save()
  ctx.globalAlpha=1-.69*mix
  if(g.phase==='won')ctx.globalAlpha*=1-smooth((g.time-g.landed-.28)/.32)
  drawHUD(g,safe+58,mix)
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
 function drawTurnPad(t,target,scale,departing=false){
  ctx.save()
  ctx.translate(target.x,target.y)
  ctx.scale(scale,scale)
  const w=target.w/scale
  if(target.stage)decks.hull(target.stage,0,0,w,t,-1,true)
  if(departing){
   paint.pad(0,0,w,'normal',t,false,'regular')
   ctx.restore()
   return
  }
  oval(0,4,w*.56,14,'#ffe58a55')
  paint.pad(0,0,w,'target',t,false,target.kind)
  paint.star(0,-30+Math.sin(t*3)*3,17,t)
  ctx.restore()
 }
 function hit(x,y,g,panel,options={}){
  const inside=r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h
  if(panel==='hub')return sprint.menu(x,y)
  if(panel==='city'){
   if(g.cityChosen&&!options.changing){
    if(inside(destination(g)?journeyButton:resume))return 'resumeCity'
    if(inside(challenge))return 'hub'
    if(inside(swap))return 'swap'
    return inside(backup)?'guard':null
   }
   if(!g.cityChosen&&options.selectedCity==null&&inside(cityStart))return x<mid?'guard':'hub'
   if(g.cityChosen&&inside(cityResume))return 'cancelSwap'
   if(options.selectedCity!=null&&inside(cityStart))return 'startCity'
   for(let i=0;i<cityChoices.length;i++)if(inside(cityRect(i)))return 'city'+cityChoices[i]
   return null
  }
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
  if(g.phase!=='ready'||g.hold!==null)return null
  if(inside(lookRect))return 'look'
  if(y>safe+78)return 'jump'
  return null
 }
 return {recovery,opening,draw,hit,summit,glimpse,lossPanel,gallery,overview,nowPlaying,drawHUD,skyLevel,makeTurnSky,drawTurnRoute,drawTurnHero,drawTurnPad,drawTurnDeparture,turnLayout}
}
