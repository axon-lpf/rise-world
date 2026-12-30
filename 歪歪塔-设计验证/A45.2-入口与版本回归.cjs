// Run with Node from the repository. The device, canvas and storage are isolated.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../wx-rise-climb-a31')
const get=k=>require(path.join(root,k))
const edition=get('edition'),config=get('project.config.json'),end=get('route').MAX_STAGE
assert.equal(config.appid,'wx3e3065ae28a94a11')
assert.equal(get('preview-start'),0)
assert.equal(end,999)
assert.equal(edition.description,'星海歪歪塔 · '+edition.version+' · 999 阶本地版')
assert.equal(config.description,edition.description)
assert.equal(config.projectname,'rise-climb-999-'+edition.version)
if(fs.existsSync(path.join(root,'project.private.config.json')))
 assert.equal(get('project.private.config.json').projectname,config.projectname)
assert.equal(edition.backup,'本机备份')
assert.equal(edition.visit,'同机参观')
for(const name of ['render','gallery','game','guard','yard-view','friends']){
 const src=fs.readFileSync(path.join(root,name+'.js'),'utf8')
 assert.doesNotMatch(src,/云端守护|好友来访|本机演练|发出同机邀请|邀请已发出/,name)
 assert(src.includes("require('./edition')"),name)
}
for(const [W,H,safe,bottom] of [[320,568,20,0],[390,844,47,34],[430,932,47,34]]){
 const screen={W,H,safe,bottom,dpr:1},labels=[],data=new Map()
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 const c=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
  fillText(t,x,y){labels.push([String(t),x,y])},measureText:t=>({width:String(t).length*14})},
  {get:(o,k)=>k in o?o[k]:noop})
 const api={getStorageSync:k=>structuredClone(data.get(k)),setStorageSync:(k,v)=>data.set(k,structuredClone(v)),
  get cloud(){assert.fail('Local entry accessed cloud')}}
 const trial=get('model').trial
 let g=trial('A',0),panel=get('guard')(api,c,screen,next=>g=next)
 function see(...items){
  labels.length=0
  panel.draw(g,.5)
  const text=labels.map(l=>l[0]).join(' / ')
  for(const item of items)assert(text.includes(item),item+' — '+text)
  assert.doesNotMatch(text,/云端|演练|发出邀请/)
 }
 function press(name){
  const pt=labels.find(l=>l[0]===name)
  assert(pt,name)
  panel.tap(pt[1],pt[2])
 }
 panel.open()
 see(edition.backup,'换机无法恢复','清除缓存','还没开始旅程','还没有备份')
 assert(!labels.some(l=>l[0]==='备份当前旅程'))
 g=trial('A',0,1,1)
 panel.open();see('备份当前旅程');press('备份当前旅程');see('第一份备份')
 assert.equal(data.size,0)
 press('确认备份');see('已备份在本机，未上传')
 press('备份当前旅程');see('保留上一版');press('确认备份')
 see('查看历史副本');press('查看历史副本');see('上一版备份')
 g.homeName='星光小岛'
 const before=structuredClone(g),snapshot=structuredClone(data)
 const friends=get('friends')(c,screen,{play:noop})
 friends.open(g)
 panel={draw:()=>friends.draw(.5),tap:friends.tap}
 see(edition.visit,'主人预览','这台手机','把手机递给朋友')
 assert(!labels.some(l=>l[0]===g.homeName))
 press('把手机递给朋友');see('请交还手机');press('进院看看');see('访客只读')
 assert(!labels.some(l=>l[0]===g.homeName))
 friends.hide();see('参观已结束','交还给主人')
 assert.deepEqual(g,before);assert.deepEqual(data,snapshot)
}
console.log(config.description,'— entry labels, backup confirmation, read-only visit and hide OK')
