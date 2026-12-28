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
function label(t,x,y,size,color=ink,bold=true){
 c.font=(bold?'bold ':'')+size+'px "PingFang SC", "Microsoft YaHei", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
function cloud(x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s)
 oval(0,0,54,12,col);oval(-24,-6,21,16,col);oval(2,-12,22,22,col);oval(25,-5,17,13,col);c.restore()
}
function star(x,y,s,col){poly([x,y-s,x+s*.24,y-s*.22,x+s,y,x+s*.24,y+s*.22,x,y+s,x-s*.24,y+s*.22,x-s,y,x-s*.24,y-s*.22],col)}
return {ink,milk,box,oval,line,poly,label,cloud,star}
}
