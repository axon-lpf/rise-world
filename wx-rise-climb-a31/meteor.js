const {route,shot,point,duration,cap}=require('./route')
const colors=['#ffbd27','#55e8ff','#ff83b9','#97ffbb','#c69aff']
const names=['金色流星','冰蓝流星','心愿流星','彩虹流星','星海流星']
const values=[4,2,2,6,10]
const slots={}
const steps=[23,38,54,73,93,218,232,308,322,359,378,457,476,498,517,537,562,589,649,659,665,736,783,788,873,889,943,947,985,996]
steps.forEach((n,i)=>{
 const type=i%5
 slots[n]={n,type,bit:1<<i,name:names[type],color:colors[type],bonus:values[type]}
})
function total(mask,from,n){
 if(!Number.isInteger(mask)||mask<0||mask>=1<<steps.length)return -1
 let points=0
 for(const step of steps){
  const s=slots[step]
  if(mask&s.bit){
   if(step<=from||step>n)return -1
   points+=s.bonus
  }
 }
 return points
}
function active(g){
 if(g.sprint?.boost&&g.n%(g.n<50?7:14)===3)return {type:1,bit:0,bonus:0,name:'时光流星',color:'#62ffec',clock:true}
 return !g.tour&&!g.sprint&&!g.daily&&(slots[g.n+1]||require('./lucky').rain(g))
}
// The same world-space path drives the visual and the contact test.
function lane(g){
 const ideal=shot(g.n,g.x,g.zone.center)
 const p=point(ideal,ideal.t*.52)
 return {x:p.x,y:p.y,direction:Math.sign(ideal.vx),start:g.landed+(g.sprint?.boost?-1.12:0)+g.zone.center*duration/1000+ideal.t*.52}
}
function path(g,t,l=lane(g)){
 const phase=((t-l.start+12.5)%2.5)-1.25
 const lead=phase<-.2?-.2-.12*(1-Math.exp((phase+.2)*2)):phase
 return {x:l.x-l.direction*phase*114,y:l.y-lead*250,phase,direction:l.direction}
}
// At centre power the arcs cross 1.25 s into each 2.5 s cycle.
function forecast(g){
 const left=1.25-((g.time-g.landed)%2.5)
 if(left<=.16&&left>=-.12)return '现在按住追星'
 return (left<0?left+2.5:left).toFixed(1)+' 秒后按住'
}
function launch(g,j){
 const s=active(g)
 if(!s)return
 // Fixed sampling makes a catch independent of display refresh rate.
 const l=lane(g)
 for(let i=1;i<64;i++){
  const a=j.t*i/64,p=point(j,a),v=path(g,g.time+a,l)
  if(v.phase>-.9&&v.phase<.45&&Math.hypot(p.x-v.x,p.y-v.y)<=30){
   j.catchAt=a;j.meteor=s
   break
  }
 }
}
function view(c){
 const {star,line,oval,label,box}=require('./art')(c)
 function gem(s,x,y,r,t,dir){
  c.save();c.translate(x,y)
  const a=s.color
  const glow=c.createRadialGradient(0,0,0,0,0,2.35*r)
  glow.addColorStop(0,'#fffef1');glow.addColorStop(.38,a+'bf');glow.addColorStop(1,a+'00')
  c.fillStyle=glow;c.fillRect(-r*2.4,-r*2.4,4.8*r,4.8*r)
  if(dir){
   c.save();c.scale(dir,1);c.rotate(-.79)
   for(let i=-2;i<=2;i++){
    const len=86-14*Math.abs(i),col=s.type===3?colors[i+2]:a
    const trail=c.createLinearGradient(0,0,len,0)
    trail.addColorStop(0,i===0?'white':col);trail.addColorStop(1,col+'00')
    line(0,0,len,i*7,trail,5)
    star(21+(t*68+i*17+100)%55,i*7,3,col)
   }
   c.restore()
  }
  if(s.type===4){
   c.save();c.rotate(-.45)
   c.beginPath();c.scale(1,.39);c.arc(0,0,r*1.56,0,6.284)
   c.strokeStyle='#fff1b2';c.lineWidth=3;c.stroke();c.restore()
  }
  if(s.type===2){
   c.save();c.scale(r/14,r/14)
   c.beginPath();c.moveTo(0,13);c.bezierCurveTo(-29,-6,-8,-21,0,-7)
   c.bezierCurveTo(8,-21,29,-6,0,13)
   c.fillStyle=a;c.fill();c.strokeStyle='white';c.lineWidth=2;c.stroke();c.restore()
  }else{
   c.rotate(.18*Math.sin(t*5));star(0,0,r*1.14,'#563467')
   star(0,0,r,a);star(0,0,r*.62,'#fffce2')
  }
  c.restore()
 }
 return function draw(g,view,compression,x,y,project){
  const j=g.jump,s=active(g),t=g.time
  if(g.phase==='lost')return
  if(!s&&!g.tour&&!g.sprint&&!g.daily&&g.phase==='ready'&&g.hold==null){
   const ahead=slots[g.n+2]||slots[g.n+3]
   if(ahead){
    const u=cap((t-g.landed)/.82)
    c.save()
    c.globalAlpha*=.8*Math.sin(Math.PI*u)
    c.translate(288-68*u,-169+41*u);c.scale(.54,.54)
    gem(ahead,0,0,14,t,1)
    c.restore()
   }
  }
  if(s){
   const p=path(g,t)
   if(g.phase==='air'&&j.meteor&&j.age>=j.catchAt){
    const u=j.age-j.catchAt
    if(s.type===1||s.type===3){
     for(let i=0;i<3;i++){
      const a=point(j,j.catchAt)
      const color=s.type===1?['#68cfff','#c6ffff','#62f7ff'][i]:colors[i]
      const q=project&&project(a)
      const aY=q?q.y:(view-a.y)*compression-26
      const a0=u*18
      c.beginPath();c.moveTo(q?q.x:a.x,aY+i*5)
      c.quadraticCurveTo(x-34*p.direction,y-79+i*7,x+Math.cos(a0)*49,y-27+Math.sin(a0)*42)
      c.strokeStyle=color;c.lineWidth=4;c.stroke()
     }
    }
    for(let i=4;i>=0;i--){
     const a=u*18-i*.29
     gem(s,x+Math.cos(a)*49,y-27+Math.sin(a)*42,16-i*3,t,0)
    }
   }else{
    c.save()
    c.globalAlpha*=cap((.45-p.phase)/.13)*cap((p.phase+.9)/.2)
    const q=project&&project(p)
    gem(s,q?q.x:p.x,q?q.y:(view-p.y)*compression-26,21,t,p.direction)
    c.restore()
    if(g.phase==='ready'){
     const px=195,py=96
     const test=g.hold==null?null:shot(g.n,g.x,g.hold)
     if(test?.ok)launch(g,test)
     const near=test?.meteor
     let hint
     if(near)hint='星轨交汇 · 可接住'
     else if(s.clock)hint='时光流星 +1.5 秒 · 空中接住'
     else if(s.shower)hint=s.name+' +'+s.bonus+'  ·  空中接住  '+(s.type+1)+'/3'
     else if(!test)hint=s.name+' +'+s.bonus+' · '+forecast(g)
     else hint=test.ok?'稳落 · 可不追星':g.hold>g.zone.hi?'按久了，下次早点放开':'瞄准金色区 · 追星可选'
     box(px-103,py-14,206,28,14,near?'#146965':'#152955ec')
     label(hint,px,py,14,near?'white':'#fff2c5')
    }
   }
  }
  const won=g.reward?.meteor,age=t-g.landed
  if(!won||age<0||age>1.32||g.phase!=='ready')return
  c.save();c.globalAlpha*=cap((1.32-age)*2.7)
  if(won.type===3||won.type===1){
   for(let i=0;i<4;i++){
    c.beginPath();c.arc(x,y,32+age*40+i*6,Math.PI,Math.PI*2)
    c.strokeStyle=won.type===3?['#ff79ad','#ffe169','#74ffe9','#9985ff'][i]:['#75c4ff','#b1edff','#f4ffff','#68eaff'][i]
    c.lineWidth=4;c.stroke()
   }
  }
  for(let i=0;i<15;i++){
   const a=i*2.4+age,r=26+Math.min(1,age*2.5)*(42+i%4*9)
   const col=won.type===3?colors[i%5]:won.color
   const px=x+r*Math.cos(a),py=y-24+.72*r*Math.sin(a)
   if(won.type===2&&i%3===0)gem(won,px,py,8,t,0)
   else star(px,py,4+i%4,col)
  }
  gem(won,x+Math.cos(age*6)*54,y-44+Math.sin(age*6)*36,16,t,0)
  c.restore()
 }
}
const rareMask=Object.values(slots).reduce((mask,s)=>s.type===4?mask|s.bit:mask,0)
module.exports={forecast,active,slots,launch,path,view,total,rareMask}
