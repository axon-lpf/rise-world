// Shared by both cameras and their handoffs.
module.exports=(ctx,{W,safe,capsule},light)=>{
 const {box,star,line,label}=require('./art')(ctx)
 const y=safe+6,x=10,w=88,h=42
 const rect={x,y,w,h}
 const row=Math.max(y+60,(capsule?.bottom||0)+21)
 const low=capsule&&capsule.left<W/2+60&&capsule.bottom>y
 const cy=low?capsule.bottom+19:y+21
 function draw(g,msg){
  box(x,y+2,w,h-4,19,'#95dfff88');box(x+1,y+3,w-2,h-6,18,'#0b2649f5')
  const name=g.tour?(g.tour.fromPlanet?'返回星球':'返回主线'):'回望'
  if(!g.tour){
   line(30,y+16,25,y+21,'#99ecff',2);line(25,y+21,30,y+26,'#99ecff',2)
   light.beacon(g,x,y,w,h)
  }
  label(name,x+(g.tour?44:47),y+21,g.tour?14:16,'#fff')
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
   if(g.phase==='ready'&&g.hold===null&&!g.daily&&!g.sprint){
    const stacked=Math.abs(cy-row)<32
    const by=stacked?row+32:row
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
  const width=W<360?90:118
  box((W-width)/2,cy-18,width,36,18,'#081f41c9')
  label(msg||'第 '+g.n+' 阶',W/2,cy,msg?16:W<360?15:20,msg?'#ffe196':'white')
 }
 return {rect,draw,marker:[W/2+61,low?cy+22:y+49],hit:(a,b)=>a>=x&&a<=x+w&&b>=y&&b<=y+h}
}
