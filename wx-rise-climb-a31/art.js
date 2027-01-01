// All artwork is drawn locally, in logical pixels.
module.exports=function art(c){
const ink='#193659',milk='#fffdf2',pi=Math.PI
function box(x,y,w,h,r,col){
 r=Math.min(r,w/2,h/2)
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=col;c.fill()
}
function oval(x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w,h);c.beginPath();c.arc(0,0,1,0,pi*2);c.fillStyle=col;c.fill();c.restore()
}
function line(x,y,X,Y,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function poly(v,col){
 c.fillStyle=col;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()
}
const font=(size,bold)=>(bold?'bold ':'')+size+'px "PingFang SC", "Microsoft YaHei", sans-serif'
function label(t,x,y,size,color=ink,bold=true){
 c.font=font(size,bold);c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
function gameTitle(x,y,size,color=milk){
 const {name}=require('./edition')
 c.save()
 c.font=font(size,true)
 const w=c.measureText(name).width,last=c.measureText('芽').width
 const left=x+w/2-last
 // Keep the title in one text run, with the color break between 天 and 芽.
 const fill=c.createLinearGradient(left-1,0,left+1,0)
 fill.addColorStop(0,color);fill.addColorStop(1,'#b6f973')
 label(name,x,y,size,fill)
 c.translate(left+last/2,y-size*.43)
 c.scale(size/32,size/32)
 c.lineCap='round'
 line(0,0,-.5,-6,'#9dea60',2.4)
 for(const d of [-1,1]){
  c.save();c.scale(d,d>0?1:.74)
  c.beginPath();c.moveTo(0,-4)
  c.quadraticCurveTo(-1,-14,14,-15)
  c.quadraticCurveTo(12,-3,0,-4);c.closePath()
  c.fillStyle=d>0?'#a7ef56':'#5cdb89';c.fill()
  if(size>=24)line(1,-5,8,-10,'#ecffab',1.4)
  c.restore()
 }
 c.restore()
}
function cloud(x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s)
 oval(0,0,54,12,col);oval(-24,-6,21,16,col);oval(2,-12,22,22,col);oval(25,-5,17,13,col);c.restore()
}
function star(x,y,s,col){poly([x,y-s,x+s*.24,y-s*.22,x+s,y,x+s*.24,y+s*.22,x,y+s,x-s*.24,y+s*.22,x-s,y,x-s*.24,y-s*.22],col)}
return {ink,milk,box,oval,line,poly,label,gameTitle,cloud,star}
}
