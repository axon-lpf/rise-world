// Shared by both cameras and their handoffs.
module.exports=(ctx,{W,safe,capsule},light)=>{
 const {box,star,line,label}=require('./art')(ctx)
 const y=safe+6,x=10,w=88,h=42
 const rect={x,y,w,h}
 const row=Math.max(y+60,(capsule?.bottom||0)+21)
 const low=capsule&&capsule.left<W/2+60&&capsule.bottom>y
 const cy=low?capsule.bottom+19:y+21
 const pickCity={x:W/2-47,y:cy-21,w:94,h:42}
 const freshStreet=g=>!g.cityChosen&&!g.city&&!g.n&&!g.readIssue&&!g.crossing&&!g.tour&&!g.sprint&&!g.daily&&g.phase==='ready'&&g.hold===null
 // Only the preview states a future condition. The amount on the left
 // always comes from the completed landing, never from a prediction.
 function cityScore(g,by,age,next){
  const r=g.reward
  const recent=r&&age<1.22
  const source=r?.golden?'奇遇':r?.charged&&r.perfect?'爆发':''
  const text=recent?(source?'+'+r.gain+' 含'+source+'2分':'本跳 +'+r.gain):''
  if(!next&&!text)return
  const half=next&&text?94:55
  // Reserve room for three-digit totals beside the heart counter.
  const mid=by===row?Math.min(W/2,W-43-String(g.stars).length*10-half):W/2
  ctx.save()
  if(!next)ctx.globalAlpha*=Math.min(1,(1.22-age)/.2)
  box(mid-half,by-13,half*2,26,13,'#13294beb')
  if(text)label(text,mid-(next?43:0),by,13,'#ffdf83')
  if(next){
   if(text)line(mid+4,by-7,mid+4,by+7,'#d5e7f77a',1)
   label('下跳完美 +2',mid+(text?46:0),by,13,'#fff7df')
  }
  ctx.restore()
 }
 function draw(g,msg){
  if(g.tour){
   box(x,y+2,w,h-4,19,'#95dfff88')
   box(x+1,y+3,w-2,h-6,18,'#0b2649f5')
   label(g.tour.fromPlanet?'返回星球':'返回主线',x+w/2,y+h/2,14,'#fff')
  }else{
   const bx=31,by=y+h/2,calm=g.hold==null&&g.phase==='ready'
   ctx.save()
   box(x+2,y+4,w-4,h-8,17,calm?'#071d3e76':'#071d3e52')
   ctx.shadowColor='#04132bbb';ctx.shadowBlur=3;ctx.shadowOffsetY=1
   for(const d of [-1,1])box(bx+d*4-2,by-7,4,14,2,'#f0fcff')
   label('菜单',bx+32,by,15,'#fff')
   ctx.restore()
   light.beacon(g,84,by-11)
  }
  if(g.tour)light.tourProgress(g,y+47)
  else{
   const age=Math.max(0,g.time-g.landed)
   const beat=g.reward?.gain?Math.sin(Math.PI*Math.min(1,age/.36)):0
   ctx.save()
   ctx.shadowColor='#04132b';ctx.shadowBlur=4;ctx.shadowOffsetY=1
   const score=String(g.stars),sx=W-17-score.length*5
   const stat=(v,x,size)=>{
    ctx.font='bold '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif'
    if(ctx.strokeText){ctx.strokeStyle='#081734db';ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeText(String(v),x,row)}
    label(v,x,row,size,'white')
   }
   star(sx-score.length*5-14,row,9,'#ffda70');stat(score,sx,16+beat*2)
   const pulse=g.reward?.heart||g.reward?.bonusHeart?Math.sin(Math.PI*Math.min(1,(g.time-g.landed)/.74)):0
   label('♥',29,row,18+4*pulse,'#ff9197');stat(g.hearts,51,16)
   const stacked=Math.abs(cy-row)<32
   const by=stacked?row+32:row
   const ready=g.phase==='ready'&&!g.daily&&!g.sprint
   const next=ready&&g.n<30&&require('./lucky').cityGold(g)
   const city=next||ready&&g.n<30&&g.reward?.golden&&age<1.22
   if(city)cityScore(g,W<332?row+32:by,age,next)
   else if(ready&&g.hold===null){
    const left=require('./model').nextHeart(g)-g.success
    if(left>0&&left<=3&&g.n>=10&&g.n+left<=require('./route').MAX_STAGE){
     box(stacked?10:66,by-11,68,22,11,'#10294ace')
     label('再落 '+left+' 次',stacked?44:100,by,12,'#ffcbce')
    }
    const scored=g.reward?.gain&&g.rail===3&&require('./rail').ready(g)
    const life=g.reward?.leap ? .86 : .52
    if(scored&&age<life){
     const x=stacked?W/2:sx-score.length*5-68
     ctx.save();ctx.globalAlpha*=Math.min(1,(life-age)/.16)
     box(x-42,by-13,84,26,13,'#50314bee')
     label('本跳 +'+g.reward.gain,x,by,14,'#ffdf83')
     ctx.restore()
    }
    else if(g.reward?.windRide||g.reward?.golden||require('./lucky').kind(g)===2){
     const note=require('./rewards').notice(g)
     if(note?.kind==='bank'){
      ctx.globalAlpha*=Math.max(0,Math.min(1,(1.22-age)/.28))
      const cx=stacked?W/2:sx-score.length*5-68
      box(cx-39,by-13,78,26,13,'#50314bee')
      const gold=g.reward?.golden&&g.n>30
      if(gold)star(cx-28,by,6+2*beat,'#ffdf83')
      label(note.text,cx+(gold?6:0),by,14,'#ffdf83')
     }
    }
   }
   if(g.rail>0&&!g.tour){
    for(let i=0;i<3;i++){
     const x=W-71+i*18
     const kept=g.reward?.leap&&g.rail===2&&g.hold===null&&age<1.2
     if(kept)box(x-1,row+13,18,6,3,i<2?'#c6fffa':'#86a1b8')
     box(x,row+14,16,4,2,'#334763')
     if(i<g.rail)box(x,row+14,16*Math.min(1,g.rail-i),4,2,'#80ffea')
    }
   }
   ctx.restore()
  }
  if(freshStreet(g)){
   const m=W/2
   box(m-44,cy-18,88,36,18,'#0d3654eb')
   label('换城市',m-6,cy,15,'#bafaff')
   line(m+23,cy-4,m+27,cy,'#92edff',1.8)
   line(m+27,cy,m+23,cy+4,'#92edff',1.8)
   return
  }
  const width=W<360?90:118
  box((W-width)/2,cy-18,width,36,18,'#081f41c9')
  label(msg||'第 '+g.n+' 阶',W/2,cy,msg?16:W<360?15:20,msg?'#ffe196':'white')
 }
 return {rect,draw,pickCity,freshStreet,marker:[W/2+61,low?cy+22:y+49],hit:(a,b)=>a>=x&&a<=x+w&&b>=y&&b<=y+h}
}
