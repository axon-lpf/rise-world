const {ids,titles,goals}=require('./photos')
const print=require('./photo-art')
const {span}=require('./home-world')
const rect=(x,y,w,h)=>({x,y,w,h}),cx=r=>r.x+r.w/2,cy=r=>r.y+r.h/2
const cream='#fff6dc',mint='#8af4e2',muted='#aac2dc',gold='#ffdb86'
module.exports=function photos(c,{W,H,safe,bottom},paint){
 const {box,star,label,oval,line}=require('./art')(c)
 const {gradient,dust,lock}=paint
 const profile=require('./card-view')(c,{W,H,safe,bottom},paint)
 const cardIndex=ids.length,high=4
 let moments
 const top=safe+38,end=H-bottom-12,small=end-top<580
 const mid=W/2,w=Math.min(404,W-(W<360?24:36)),x=(W-w)/2,gap=small?6:11
 const back=rect(x,top,71,39),resume=rect(x+w-80,top,80,39)
 const tabs=[...titles,"高光"].map((_,i)=>rect(x+i*w/4,top+(small?44:55),w/4,small?37:42))
 const btnH=small?44:48
 const save=rect(x,end-btnH,(w-gap)/2,btnH)
 const share=rect(x+save.w+gap,save.y,save.w,btnH)
 const y=tabs[0].y+tabs[0].h+gap
 const room=save.y-y-(small?29:42),height=Math.min(room,(w-12)*4/3)
 const card=rect(mid-height*3/8,y+(room-height)/2,height*3/4,height)
 let api,screen,images,canvas,assets,idx=-1,epoch=null,baked=false,loading=false
 let serial=0,busy=false,notice='',previewOnly=false
 function bind(platform,main,read){
  moments=require('./highlight')(platform,main);api=platform;screen=main;images=read
 }
 function cancel(){
  serial++;busy=false;notice=''
 }
 function close(){
  cancel();moments?.close();profile.close();idx=-1;canvas=assets=null;baked=loading=false
 }
 function select(i,g,step){
  if(i===high)moments.open(step)
  else if(idx===high)moments.close()
  cancel();idx=i;epoch=null;baked=loading=previewOnly=false
  assets=i===0&&g.photos.orbit?images?.():null
 }
 function open(g){
  const p=g.photos
  select(!p.orbit&&!p.home&&!p.crown&&moments?.any()?high:p.home?2:p.crown&&p.crown.n>100?1:0,g)
 }
 function prepare(g,age){
  if(baked||previewOnly)return
  loading=!!(idx===high&&moments.waiting()&&age<1||assets&&(!assets.earth?.width||!assets.hero?.width)&&age<2.5)
  if(loading)return
  try{
   if(!canvas&&api?.createCanvas){
    const cv=api.createCanvas()
    if(!cv||cv===screen){previewOnly=true;return}
    cv.width=1080;cv.height=1440;canvas=cv
   }
   if(!canvas)return
   const ctx=canvas.getContext('2d')
   ctx.setTransform(3,0,0,3,0,0)
   if(idx===cardIndex)profile.render(ctx,g)
   else if(idx===high)moments.print(ctx,g)
   else print(ctx,g,idx,assets||{})
   baked=true
  }catch(e){canvas=null;previewOnly=true}
 }
 function request(which,g){
  if(idx<0||(idx!==cardIndex&&idx!==high&&!g.photos[ids[idx]])||busy||loading)return
  if(!baked||!canvas?.toTempFilePath){notice='当前只能预览，可截屏留念';return}
  const saving=which==='save'
  const send=saving?api.saveImageToPhotosAlbum:api.showShareImageMenu
  if(typeof send!=='function'){
   notice=saving?'当前无法保存到相册':'当前无法分享，可先保存到相册'
   return
  }
  const ticket=++serial
  busy=true;notice=idx===cardIndex?'正在准备名片…':'正在准备纪念照…'
  const done=msg=>{if(ticket===serial){busy=false;notice=msg;serial++}}
  const failed=err=>{
   const message=String(err?.errMsg||err||'')
   if(/cancel|取消/i.test(message))done(saving?'已取消保存':'已取消分享')
   else if(saving&&/auth|deny|permission|denied|拒绝/i.test(message))done('未保存，请在微信设置中允许访问相册')
   else done(saving?'保存失败，可稍后重试':'未能打开分享，可先保存到相册')
  }
  const success=({tempFilePath}={})=>{
   if(ticket!==serial)return
   if(!tempFilePath){done('图片生成失败，请重试');return}
   notice=saving?'正在保存…':'正在打开分享…'
   try{
    const result=send.call(api,{
     ...(saving?{filePath:tempFilePath}:{path:tempFilePath}),
     success:()=>done(saving?'已保存到相册':''),fail:failed
    })
    result?.catch?.(failed)
   }catch(e){failed(e)}
  }
  try{
   canvas.toTempFilePath({fileType:'png',width:1080,height:1440,destWidth:1080,destHeight:1440,
    success,fail:()=>done('图片生成失败，请重试')})
  }catch(e){done('图片生成失败，请重试')}
 }
 function pill(r,col){box(r.x,r.y,r.w,r.h,r.h/2,col)}
 function draw(g,t){
  if(idx===cardIndex){
   prepare(g,0)
   profile.draw(g,t,baked?canvas:null,busy,notice)
   return
  }
  if(epoch==null)epoch=t
  const age=t-epoch,on=idx===high?moments.any():!!g.photos[ids[idx]],count=ids.filter(key=>g.photos[key]).length
  c.fillStyle=gradient(0,0,W*.4,H,'#091638',['#164a72','#522846','#134865','#42376f'][idx===high?3:idx],'#091a32')
  c.fillRect(0,0,W,H);dust(W,H,t,105)
  pill(back,'#264361')
  const by=cy(back)
  line(back.x+17,by-5,back.x+12,by,mint,1.8);line(back.x+12,by,back.x+17,by+5,mint,1.8)
  label('返回',cx(back)+5,by,14,cream)
  label(idx===high?'我的高光时刻':'星海纪念照',mid,by,Math.min(20,(w-160)/6),cream)
  label(g.phase==='won'?'返回成绩':'继续跳跃',cx(resume),by,14,mint)
  pill(rect(x,tabs[0].y,w,tabs[0].h),'#051329a6')
  tabs.forEach((r,k)=>{
   const chosen=k===idx||idx===high&&k===3,got=k===3||g.photos[ids[k]]
   if(chosen)pill(rect(r.x+3,r.y+3,r.w-6,r.h-6),got?mint:'#435f7d')
   if(!got)lock(cx(r)-25,cy(r),.7,muted)
   label(titles[k]||"高光",cx(r)+(got?0:8),cy(r),W<360?11:13,chosen&&got?'#093c51':got||chosen?cream:muted)
  })
  c.save()
  c.translate(0,8*(1-span(age,0,.24)))
  const r=card
  box(r.x-3,r.y+5,r.w+6,r.h+2,5,'#020c225c')
  if(on)prepare(g,age)
  if(!on||loading){
   box(r.x,r.y,r.w,r.h,3,'#506784')
   box(r.x+2,r.y+2,r.w-4,r.h-4,2,gradient(0,r.y,0,r.h,'#172b51','#283e64','#13213e'))
   star(cx(r),cy(r)-50,37,'#5886bd69')
   oval(cx(r),cy(r)-50,23,23,'#0b2145')
   if(!on)lock(mid,cy(r)-50,1.45,cream)
   label(loading&&on?'正在准备照片':titles[idx]||'我的高光时刻',mid,cy(r)+2,20,cream)
   if(!on)label(idx===high?'连续完美 10 跳，点亮星光爆发':goals[idx]+'后解锁',mid,cy(r)+34,14,muted)
  }else if(baked)c.drawImage(canvas,r.x,r.y,r.w,r.h)
  else{
   c.translate(r.x,r.y);c.scale(r.w/360,r.h/480)
   if(idx===high)moments.print(c,g)
   else print(c,g,idx,assets||{})
  }
  c.restore()
  const hint=notice||(idx===high&&on?moments.hint():'已收藏 '+count+' / 3'+(on?'    ·    本地预览':''))
  label(hint,mid,(y+room+save.y)/2,W<360?11:12,notice?gold:'#cadfee',false)
  if(on){
   pill(save,busy?'#395777':cream);pill(share,busy?'#395777':'#295679')
   label('保存到相册',cx(save),cy(save),15,busy?muted:'#112d47')
   label(idx===high?'分享高光':'分享纪念照',cx(share),cy(share),15,busy?muted:cream)
  }else{
   const foot=rect(x,save.y,w,btnH)
   pill(foot,cream);label('返回收藏馆',mid,cy(foot),16,'#112d47')
  }
 }
 function hit(px,py,g){
  if(idx===cardIndex)return profile.hit(px,py,busy)
  const at=r=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h
  if(at(back))return {photo:'back'}
  if(at(resume))return 'continue'
  const tab=tabs.findIndex(at)
  if(tab>=0)return {photo:'select',index:tab===3?high:tab}
  if(idx===high&&moments.any()&&at(card)&&!busy)return {photo:'select',index:high,step:px<mid?-1:1}
  if(idx===high?!moments.any():!g.photos[ids[idx]])return at(rect(x,save.y,w,btnH))?{photo:'back'}:null
  if(busy||loading)return null
  if(at(save)||at(share))return {photo:at(save)?'save':'share'}
  return null
 }
 function pick(hit,g){
  if(hit.photo==='card'){select(cardIndex,g);profile.open(g)}
  else if(hit.photo==='open')open(g)
  else if(hit.photo==='back')close()
  else if(hit.photo==='select')select(hit.index,g,hit.step)
  else if(hit.photo==='save'||hit.photo==='share')request(hit.photo,g)
  else if(idx===cardIndex){
   cancel()
   profile.choose(hit)
   if(hit.photo==='moment')baked=false
  }
 }
 function favorite(g,saveRun){
  if(idx===cardIndex&&!busy)notice=profile.favorite(g,saveRun)
 }
 return {flush:()=>{while(moments.flush()){}},capture:(g,panel)=>moments.tick(g,panel),bind,hit,draw,pick,cancel,close,favorite,active:()=>idx>=0}
}
