const anchors=[[640,640],[680,660],[700,670],[750,700],[780,730],[800,740],[820,760],[850,780],[880,790],[900,810],[950,850],[960,860],[1000,900],[1040,920],[1080,935],[1090,940],[1120,950],[1160,970],[1180,980],[1190,989],[1200,999]]
module.exports=function map(n){
 if(n<=640)return n
 for(let i=1;i<anchors.length;i++){
  const [b,y]=anchors[i],[a,x]=anchors[i-1]
  if(n<=b)return Math.min(y-1,x+Math.round((n-a)*(y-x)/(b-a)))+(n===b?1:0)
 }
 return n
}
