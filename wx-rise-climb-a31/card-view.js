const {prepare,labels}=require('./card')
const {medals,print}=require('./card-art')
const cream='#fff6dc',mint='#8af4e2',dim='#b6d4eb',gold='#ffda81',ink='#112e4b'
module.exports=function cardView(c,{W,H,safe,bottom},paint){
 const {label,box,star}=require('./art')(c)
 const icon=medals(c)
 const top=safe+38,end=H-bottom-12,small=end-top<580,mid=W/2
 const w=Math.min(W-24,394),x=mid-w/2,gap=small?7:10
 const h=small?43:49,foot=end-h,half=(w-gap)/2
 const y=top+(small?46:55),reserve=small?67:79
 const room=foot-y-reserve,ph=Math.min(room,(w-8)*4/3),pw=ph*.75
 const py=y+(room-ph)*.5,fx=foot-(small?47:52)
 const tabY=y+(end-y>=510?91:0)
 const tile=(w-20)/5,list=tabY+55,rowH=Math.min(98,(end-list-57)/4),pager=list+4*rowH+6
 const cell=(w-8)/2
 let data=null,picker=false,tab=0,page=0
 function open(g){
  data=prepare(g);picker=false
 }
 function close(){data=null;picker=false}
 function start(){
  tab=data.pick.group
  page=Math.floor(data.groups[tab].indexOf(data.pick)/8)
  picker=true
 }
 function choose(a){
  if(a.photo==='choose'){start();return}
  if(a.photo==='dismiss'){picker=false;return}
  if(a.photo==='section'){tab=a.index;page=0;return}
  if(a.photo==='page'){page+=a.by;return}
  if(a.photo==='moment'){
   data.pick=data.groups[tab][a.index]
   picker=false
  }
 }
 function favorite(g,save){
  if(!data?.pick.key)return ''
  const prev=g.homePick
  g.homePick=prev===data.pick.key?'':data.pick.key
  if(!save()){g.homePick=prev;return '未能保存最爱，请重试'}
  return g.homePick?'下次打开名片，仍会展示这段记忆':'已取消最爱，下次默认展示最新足迹'
 }
 function render(ctx,g){print(ctx,g,data)}
 function pill(x,y,w,h,t,col,text,size=14){
  box(x,y,w,h,h/2,col)
  label(t,x+w/2,y+h/2,size,text)
 }
 function heading(){
  const by=top+19
  pill(x,top,65,38,picker?'取消':'星球','#23446c',cream)
  if(!picker&&data.pick.key)pill(x+w-75,top,75,38,'换记忆','#205366',mint)
  label(picker?'挑选旅途记忆':'星球名片',mid,by,small?18:21,cream)
 }
 function shelf(g){
  const entries=data.groups[tab],count=entries.length
  if(tabY>y){
   const pick=data.pick
   box(x,y,w,80,15,'#203e60')
   icon(pick,x+41,y+40,28,data.state.seed)
   const tx=mid+32
   label('当前名片   ·   '+pick.title,tx,y+27,16,gold)
   label(pick.note,tx,y+53,Math.min(13,(w-87)/pick.note.length),cream,false)
  }
  box(x,tabY,w,48,15,'#071c36eb')
  labels.forEach((title,i)=>{
   const l=x+10+tile*i,center=l+tile/2,total=data.groups[i].length
   if(tab===i)box(l+1,tabY+4,tile-2,40,11,mint)
   label(title,center,tabY+16,13,tab===i?ink:total?cream:'#85a2c0')
   label(String(total),center,tabY+33,11,tab===i?ink:dim)
  })
  entries.slice(page*8,page*8+8).forEach((e,i)=>{
   const left=x+i%2*(cell+8),ty=list+Math.floor(i/2)*rowH
   const cy=ty+(rowH-7)/2,chosen=e===data.pick
   const r=Math.min(22,cell*.13,(rowH-18)/2)
   box(left,ty,cell,rowH-7,13,chosen?mint:'#34557a')
   box(left+1.4,ty+1.4,cell-2.8,rowH-9.8,12,chosen?'#175468':'#173352')
   icon(e,left+r+9,cy,r,data.state.seed)
   const tx=left+cell/2+r+4
   label(e.title,tx,cy-9,Math.min(W<370?13:15,(cell-r*2-25)/e.title.length),cream)
   label(e.n?'第 '+e.n+' 阶':labels[tab],tx,cy+10,12,chosen?mint:dim,false)
   if(e.key===g.homePick)star(left+cell-12,ty+12,6,gold)
  })
  if(!count){
   label('还没有收集到'+labels[tab],mid,list+1.65*rowH,17,cream)
   label(['到第 3 阶点亮第一盏灯','连续跳跃 10 阶，收藏第一段旋律','出发后留意旅途中的相遇','连续完美落地 3 次，留下黄金尾迹','到第 30 阶，收下故乡邮票'][tab],mid,list+1.65*rowH+31,13,dim)
  }
  const pages=Math.ceil(count/8)
  if(pages>1){
   if(page>0)pill(x,pager,86,42,'上一页','#234567',cream)
   label((page+1)+' / '+pages,mid,pager+21,15,dim)
   if(page+1<pages)pill(x+w-86,pager,86,42,'下一页','#234567',cream)
  }else label('轻点一段记忆，预览名片',mid,pager+20,13,dim)
 }
 function draw(g,t,picture,busy,notice){
  c.fillStyle=paint.gradient(0,0,W*.4,H,'#071534','#15446b','#0a1d39')
  c.fillRect(0,0,W,H);paint.dust(W,H,t,94)
  heading()
  if(picker){shelf(g);return}
  box(mid-pw/2-4,py+5,pw+8,ph+4,6,'#04132870')
  if(picture)c.drawImage(picture,mid-pw/2,py,pw,ph)
  else{
   c.save();c.translate(mid-pw/2,py);c.scale(pw/360,ph/480);render(c,g);c.restore()
  }
  const key=data.pick.key,chosen=key&&key===g.homePick
  if(key){
   const v=chosen?'已设为最爱':'设为最爱'
   box(mid-67,fx,134,38,19,chosen?'#5a443b':'#203f62')
   label(v,mid+10,fx+19,14,chosen?gold:cream)
   star(mid-41,fx+19,8,chosen?gold:dim)
  }else label('第 3 阶起，可以挑选旅途记忆',mid,fx+18,13,cream)
  const hint=notice||(key?'轻点名片更换记忆':'记录此刻的星球')
  label(hint,mid,(y+room+fx)/2,W<360?11.5:12.5,notice?gold:dim,false)
  pill(x,foot,half,h,'保存到相册',busy?'#375274':cream,busy?dim:ink,15)
  pill(x+half+gap,foot,half,h,'分享名片',busy?'#375274':'#25557a',busy?dim:cream,15)
 }
 function hit(px,py,busy){
  if(py>=top&&py<=top+41&&px<=x+68)return {photo:picker?'dismiss':'back'}
  if(busy||px<x||px>x+w)return null
  if(picker){
   if(py>=tabY&&py<=tabY+48)return {photo:'section',index:Math.max(0,Math.min(4,Math.floor((px-x-10)/tile)))}
   const count=data.groups[tab].length
   if(py>=list&&py<list+4*rowH){
    const col=px>mid?1:0,row=Math.floor((py-list)/rowH),index=page*8+row*2+col
    if(index<count&&Math.abs(px-mid)>=4&&py-list-row*rowH<=rowH-7)return {photo:'moment',index}
   }
   if(py>=pager&&py<pager+44){
    if(page&&px<=x+86)return {photo:'page',by:-1}
    if((page+1)*8<count&&px>=x+w-86)return {photo:'page',by:1}
   }
   return null
  }
  if(data.pick.key){
   if(py>=top&&py<=top+41&&px>=x+w-78||py>=y&&py<=y+room&&Math.abs(px-mid)<pw/2)return {photo:'choose'}
   if(py>=fx-2&&py<=fx+40&&Math.abs(px-mid)<69)return 'favorite'
  }
  if(py>=foot&&py<=end&&Math.abs(px-mid)>=gap/2)return {photo:px<mid?'save':'share'}
  return null
 }
 return {open,close,choose,draw,hit,render,favorite}
}
