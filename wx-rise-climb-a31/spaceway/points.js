// Group tiny distant stars by colour. Larger foreground stars keep their own contours.
module.exports=function points(c){
 const squares=[]
 const batch=typeof c.rect==='function'
 function dot(x,y,size,colour){
  if(batch)squares.push(x,y,size,colour)
  else{c.fillStyle=colour;c.fillRect(x,y,size,size)}
 }
 function flush(a,b){
  if(!squares.length)return
  function draw(col){
   c.beginPath()
   for(let i=0;i<squares.length;i+=4)if(squares[i+3]===col)c.rect(squares[i],squares[i+1],squares[i+2],squares[i+2])
   c.fillStyle=col;c.fill()
  }
  draw(a)
  if(b)draw(b)
  squares.length=0
 }
 return {dot,flush}
}