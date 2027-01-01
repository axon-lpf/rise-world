const {key,encode,restore,save,replaceBad}=require('./progress')
const {byId,active}=require('./city')
const backupTitle=require('./edition').backup
const environment='' // Configure only after deployment and access checks.
const slot=key+'-practice',undo=key+'-before-switch'
function hash(s){
 let n=2166136261
 for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619)
 return n>>>0
}
function pack(g){
 if(g.crossing||!active(g.city))throw Error('city')
 const body=JSON.stringify(encode(g))
 return {body,sum:hash(body)}
}
function unpack(p){
 if(typeof p?.body!=='string'||p.body.length>100000||hash(p.body)!==p.sum)throw Error('bad')
 const d=JSON.parse(p.body),g=restore(d)
 if(!g||d.serial!=null)throw Error('bad')
 return g
}
module.exports=function(wx,c,{W,H,safe,bottom,dpr},switchRun,env=environment){
 const {box,label,oval}=require('./art')(c)
 const m=W/2,w=Math.min(W-28,342),x=m-w/2
 const y=safe+Math.max(0,(H-safe-bottom-506)/2)
 let remote,copy,mode,msg,busy,buttons=[],cloud,rev,epoch=0
 function local(k){
  const v=wx.getStorageSync(k)
  if(v==null||v==='')return null
  unpack(v.current)
  return v
 }
 function put(k,v){
  wx.setStorageSync(k,v)
  const check=local(k)
  if(check.current.body!==v.current.body)throw Error('write')
 }
 function open(){
  epoch++;mode='';msg='';busy=false;cloud=false;buttons=[]
  remote=copy=null
  try{remote=local(slot)}catch(e){msg='本机备份读取异常'}
  try{copy=local(undo)}catch(e){msg='切换前副本读取异常'}
  if(msg&&!remote&&!copy)mode='bad'
 }
 async function sync(current){
  const token=++epoch
  mode='';busy=true;msg='正在连接，可随时返回'
  let timer
  try{
   wx.cloud.init({env})
   const r=await Promise.race([wx.cloud.callFunction({name:'riseGuard',data:{current,rev}}),
    new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('timeout')),8000)})])
   if(token!==epoch)return
   const v=r.result
   if(!Number.isSafeInteger(v.rev)||v.rev<0||(!v.current&&v.rev))throw Error('bad')
   if(v.current)unpack(v.current)
   rev=v.rev;remote=rev?v:null;cloud=true;mode=''
   msg=v.conflict?'云端有新进度，请重新比较':current?'已备份到云端':'已读取云端'
  }catch(e){
   if(token===epoch){open();msg='云端未确认，请联网后重新读取'}
  }finally{clearTimeout(timer);if(token===epoch)busy=false}
 }
 function backup(g){
  const current=pack(g)
  unpack(current)
  if(cloud)return sync(current)
  const old=local(slot)
  if(old?.current.body!==remote?.current.body){open();msg='备份有变化，请重新比较';return}
  const next={current,previous:old?.current}
  put(slot,next);remote=next;mode='';msg='已备份在本机，未上传'
 }
 function apply(g,target){
  if(g.readIssue){
   const next=unpack(target)
   if(!replaceBad(wx,next)){mode='';msg='未切换，请返回出发页重新读取';return}
   switchRun(next);mode='';msg='已从本机备份恢复'
   return
  }
  const next=unpack(target),before={current:pack(g)}
  unpack(before.current)
  put(undo,before)
  if(!save(wx,next,true)){
   if(copy)put(undo,copy)
   throw Error('write')
  }
  switchRun(next);copy=before;mode='';msg='已恢复，可用切换前副本还原'
 }
 function draw(g,t){
  c.setTransform(dpr,0,0,dpr,0,0)
  const sky=c.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#101d48');sky.addColorStop(1,'#086078')
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  for(let i=0;i<84;i++)oval((17+i*137)%W,(29+i*93)%H,1,1,'#ccffff99')
  oval(m,H+W*.83,W,W,'#48adba')
  oval(m,H+W*.85,W,W,'#18758a')
  buttons=[]
  function text(s,h,size=14,col='#fff7de'){label(s,m,y+h,size,col)}
  function button(s,h,fn,accent=false){
   box(x,y+h,w,42,21,accent?'#ffda80':'#17496b')
   text(s,h+21,15,accent?'#173354':'#dcfffb')
   buttons.push({h,fn})
  }
  function card(title,a,h,color){
   box(x,y+h,w,86,18,'#0b3056')
   text(title,h+17,13,color)
   if(!a){text('还没有备份',h+52,17);return}
   text(byId(a.city).name+'   '+a.n+' 阶   ·   最高 '+a.peak+' 阶',h+42,18)
   text((a.homeName||'旅程')+'  ·  收藏 '+Object.keys(a.memories||{}).length+'  ·  纪念照 '+Object.keys(a.photos||{}).length,h+67,12,'#bfdaef')
  }
  if(cloud||mode==='consent'){
   text('微信云端',25,23)
   text('手动备份',56,13,'#94f3e6')
  }else{
   text(backupTitle,16,22)
   text('只存本机，不上传，换机无法恢复',43,14,'#a2f3eb')
   text('清除缓存可能丢失备份',63,13,'#ffdf98')
  }
  const target=mode==='undo'?copy.current:mode==='previous'?remote.previous:remote?.current
  if(g.readIssue)text('当前进度损坏，手动备份仍会保留',117,15)
  else if(!g.cityChosen){
   text('还没开始旅程',105,18)
   text('选好出发城市后，就能手动备份',135,14,'#bfdaef')
  }else card('当前旅程',g,76,'#93ffeb')
  card(mode==='undo'?'切换前副本':mode==='previous'?'上一版备份':cloud?'云端备份':'手动备份',target&&unpack(target),170,'#ffda80')
  const pick=s=>()=>{mode=s;msg=''}
  if(busy||mode==='bad')text(msg,300)
  else if(mode==='more'){
   if(copy)button('切换前副本',297,pick('undo'))
   if(remote?.previous)button('上一版备份',345,()=>{unpack(remote.previous);mode='previous'})
   if(env)button(cloud?'返回'+backupTitle:'连接微信云端',393,cloud?open:pick('consent'))
  }else if(mode==='consent'){
   text('同意后按微信身份读取游戏存档',285)
   text('手动备份含星球名和照片记录，不传图片',312,13)
   button('同意并读取云端',348,()=>sync(),true)
  }else if(mode){
   const write=mode==='write'
   text(write?(remote?'将更新备份，保留上一版':'为当前旅程创建第一份备份'):'恢复整份旅程，进度不会合并',282,15,'#ffdf98')
   text(write?'当前旅程不变':g.readIssue?'仅替换损坏的进度，保留手动备份':copy?'当前旅程将替换原来的切换前副本':'当前旅程会存为切换前副本',308,13)
   button(mode==='write'?'确认备份':'确认恢复',344,()=>mode==='write'?backup(g):apply(g,target),true)
  }else{
   if(msg||remote||copy)text(msg||'先预览，确认后才会恢复',276,13,'#b6fff1')
   if(g.cityChosen)button('备份当前旅程',297,pick('write'),true)
   if(remote)button('预览恢复',345,pick('restore'),!g.cityChosen)
   if(remote?.previous||env)button(env?'更多副本与设置':'查看历史副本',393,pick('more'))
   else if(copy)button('切换前副本',393,pick('undo'))
  }
  const cancel=mode&&mode!=='bad'
  button(cancel?'取消':'返回出发页',452,()=>{if(!busy&&cancel){mode='';return}epoch++;return true},!cancel&&!g.cityChosen&&!remote&&!copy)
 }
 function tap(px,py){
  if(px<x||px>x+w)return
  const b=buttons.find(b=>py>=y+b.h&&py<=y+b.h+42)
  if(!b)return
  buttons=[]
  try{return b.fn()===true}catch(e){open();msg='未切换，请检查存储空间和副本'}
 }
 return {open,draw,tap}
}
module.exports.pack=pack
module.exports.unpack=unpack
