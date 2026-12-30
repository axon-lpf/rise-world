const names=['经典红围巾','星光围巾','极光围巾','银河围巾','传说金围巾','月光围巾','归家围巾']
const goals=[0,10,30,50,100,120,999]
const silk=[
 ['#ff613d','#ef4435','#ffb678'],['#3686ff','#1946cd','#ffed83'],
 ['#23eac3','#a646ff','#f7fcff'],['#863eff','#342d91','#ff99e7'],
 ['#ffc324','#ed781c','#fffad3'],['#edfbff','#83abef','#91edff'],
 ['#ff5991','#c12363','#8bffcc']
]
const worn=new WeakMap()
function available(g,i){
 return i===0||i>0&&i<7&&(i<5?g.threadBest:g.peak)>=goals[i]
}
function restore(g,d){
 const saved=Number.isInteger(d.threadBest)&&d.threadBest>=0&&d.threadBest<=Math.max(g.peak,g.legacyPeak||0)?d.threadBest:0
 g.threadBest=Math.max(saved,g.perfect,g.auroraTail?20:g.memories.shower?10:0)
 g.scarf=Number.isInteger(d.scarf)&&available(g,d.scarf)?d.scarf:0
}
function award(g,peak){
 if(g.tour||g.daily||g.sprint)return
 const old=g.threadBest||0
 g.threadBest=Math.max(old,g.perfect)
 const i=goals.findIndex((n,i)=>i>0&&(i<5?old<n&&g.perfect>=n:peak<n&&g.n>=n))
 if(i>0)g.ribbon={i,t:g.time}
}
function suit(c,img){
 const i=worn.get(c)
 if(!i||!img?.width||typeof wx==='undefined'||!wx.createOffscreenCanvas)return img
 // A bank can use both views of the suit within one frame.
 const saved=cache.get(img)
 if(saved?.i===i)return saved.layer
 try{
  const width=img.width,height=img.height
  const layer=wx.createOffscreenCanvas({type:'2d',width,height}),ctx=layer.getContext('2d')
  ctx.drawImage(img,0,0)
  const frame=ctx.getImageData(0,0,width,height),a=frame.data
  for(let p=4*width*Math.floor(height*.38);p<4*width*Math.floor(height*.73);p+=4){
   if(a[p]<a[p+1]*1.55||a[p+2]<a[p+1]*.53||a[p]<55)continue
   const col=parseInt(silk[i][0].slice(1),16),shade=a[p]/255
   for(let j=0;j<3;j++)a[p+j]=((col>>(16-j*8))&255)*shade
  }
  ctx.putImageData(frame,0,0);cache.set(img,{i,layer})
  return layer
 }catch(e){cache.set(img,{i,layer:img});return img}
}
const cache=new WeakMap()
module.exports={names,goals,silk,worn,available,restore,award,suit}
