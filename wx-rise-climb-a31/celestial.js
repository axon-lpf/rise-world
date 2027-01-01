// Sky details pass the actual position of the visible limb. All labels stay
// below the gameplay layer. No input target and no persistent unlock state.
const {span}=require('./home-world')
const views=new WeakMap()
function begin(c,screen,g){
 let view=views.get(c)
 if(!view){view={screen};views.set(c,view)}
 view.portal=!g?.tour&&!g?.riftSeen&&g?.phase==='ready'&&g.hold===null&&(g.n===721||g.n===722)?g.n:0
 view.faint=g?.hold!=null||g?.phase==='air'
 view.off=!!(g?.rift||g?.daily||g?.sprint||g?.phase==='lost'||g?.phase==='won')
}
function mark(c,x,y,side,zh,en,alpha,dy=0){
 const v=views.get(c)
 if(!v||v.off||alpha<.015||c.globalAlpha<.02)return
 const {W,H,safe=22}=v.screen
 const small=W<355||H<680
 const s=small?14:16
 if(v.portal&&zh==='黑洞'){
  zh+=v.portal===721?' · 下一阶可穿越':' · 按住穿越'
  en=''
 }
 const sub=!small&&en
 const length=Math.max(s*zh.length,sub?en.length*6:0)
 const mid=Math.min(W-length/2-10,Math.max(length/2+10,x+side*(length/2+19)))
 // Leave even the expanding landing badge above the Chinese text.
 const top=small?(zh.startsWith('黑洞')?143:158):166
 const h=Math.min(H*.81,Math.max(safe+top,y+dy))
 const end=mid-side*(length/2+4)
 // The tick is short even when text needs to move away from the top controls.
 const a=Math.max(9,Math.min(W-9,side>0?Math.min(x,end-10):Math.max(x,end+10)))
 const b=h+Math.max(-22,Math.min(22,y-h))
 c.save()
 c.globalAlpha*=alpha*(v.faint?.32:1)
 c.lineCap='round'
 c.beginPath();c.moveTo(a,b);c.lineTo(end-side*4,h);c.lineTo(end,h)
 c.strokeStyle='#0a1c467a';c.lineWidth=2.5;c.stroke()
 c.strokeStyle='#bff6ff';c.lineWidth=1.15;c.stroke()
 c.fillStyle='#fff6c0';c.beginPath();c.arc(a,b,2.2,0,Math.PI*2);c.fill()
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 function text(str,size,tint,by){
  c.font='bold '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif'
  c.lineWidth=size>11?3:2.4;c.strokeStyle='#071534bf'
  if(c.strokeText)c.strokeText(str,mid,by)
  c.fillStyle=tint;c.fillText(str,mid,by)
 }
 text(zh,s,'#fff7de',h-(sub?5:0))
 if(sub)text(en,10,'#bcf5ff',h+11)
 c.restore()
}
const shown=(n,a,b,ramp=2)=>span(n,a,a+ramp)*(1-span(n,b-ramp,b))
module.exports={begin,mark,shown}
