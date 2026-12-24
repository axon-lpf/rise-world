// Local, lazily decoded artwork. Both clients share the same image cache.
module.exports=function orbits(create,resolve){
 const files=['earth.jpg','moon.jpg','dust.jpg','mercury.jpg','venus.jpg','mars.jpg','jupiter.jpg','io.jpg','europa.jpg','titan.jpg','enceladus.jpg','uranus.jpg','miranda.jpg','neptune.jpg',...Array.from({length:7},(_,i)=>'rings'+i+'.png')]
 const cache={}
 function get(name){
  if(!files.includes(name)||!create)return null
  if(!(name in cache)){
   cache[name]=null
   try{
    const img=create()
    img.onload=()=>{cache[name]=img}
    img.onerror=()=>{cache[name]=false}
    img.src=resolve(name)
   }catch(e){cache[name]=false}
  }
  return cache[name]||null
 }
 function draw(c,name,x,y,w,h){
  const img=get(name)
  if(!img)return false
  c.drawImage(img,x,y,w,h)
  return true
 }
 function globe(c,name,x,y,r){
  const img=get(name)
  if(!img)return false
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  // The baked sphere has a 4.4% bleed for clean edges.
  const s=r*1.044
  c.drawImage(img,x-s,y-s,s*2,s*2)
  c.restore();return true
 }
 function giant(c,id,x,y,r,angle=0){
  const img=get('rings'+id+'.png')
  if(!img)return false
  c.save();c.translate(x,y);c.rotate(angle)
 const s=r*1.038
 // Texture spans twice its height and the sphere occupies 96% of that height.
 c.drawImage(img,-2*s,-s,4*s,2*s)
  c.restore();return true
 }
 return {draw,globe,giant}
}
