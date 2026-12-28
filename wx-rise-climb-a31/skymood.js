// Presentation only. The original encounter id still owns rewards and saves.
const {cap}=require('./route')
function focus(g){
 if(g.hold!=null)return 1-.94*cap((g.time-g.pressAt)/.12)
 if(g.phase==='air')return .06
 return .06+.94*cap((g.time-g.landed)/.28)
}
function passing(n){
 if(n<30)return 'birds'
 if(n<78)return 'plane'
 if(n<94)return 'rocket'
 if(n>=200&&n<240)return 'probe'
 if(n>=300&&n<390)return 'rocks'
 if(n>=440&&n<534)return 'ice'
 // Keep the planetary panorama, black hole and final approach clear.
 if(n>=780&&n<900)return 'ship'
}
function party(n){
 if(n<50)return '气球派对'
 if(n<100)return '日光微尘'
 return n>=390&&n<600?'冰晶漫舞':'星尘之潮'
}
function crystal(c,art,x,y,r,a){
 const {poly,line}=art
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
 poly([0,-1,.64,-.15,.32,.66,0,1,-.56,.18,-.44,-.54],'#a7f4ff')
 poly([0,-1,.64,-.15,.32,.66,0,1,.12,-.12],'#4383dc')
 poly([-.44,-.54,.12,-.12,0,1,-.56,.18],'#69c6fa')
 poly([0,-1,.12,-.12,-.44,-.54],'#f6ffff')
 line(-.56,.18,.12,-.12,'#ffffffbb',.07)
 c.restore()
}
module.exports={focus,passing,party,crystal}
