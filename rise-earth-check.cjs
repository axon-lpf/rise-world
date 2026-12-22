const assert=require('node:assert/strict')
const {project,grid,span,aerial}=require('./wx-rise-world/earth')
const ctx={save(){},restore(){},beginPath(){},arc(){},fill(){},fillRect(){},
 createLinearGradient(){return {addColorStop(){}}},
 drawImage(img,x,y,w,h){assert(img.ok);assert(Number.isFinite(x+y+w+h))}}
const city=project(31.2397,121.4998)
assert.equal(project(87,0),null);assert.equal(project(31,NaN),null)
assert.deepEqual([0,10,20,30,40,100].map(n=>Math.round(span(n))),[240,360,720,1440,2880,1843200])
for(let n=0;n<=107;n+=.125){
 const aspect=2.19,g=grid(city,span(n),aspect)
 assert(g.tiles.length>0&&g.tiles.length<=28)
 assert(g.tiles.some(t=>t.x<=0&&t.y<=0&&t.x+1>0&&t.y+1>0))
 assert(Math.min(...g.tiles.map(t=>t.x))*g.unit<=-span(n)/2)
 assert((Math.max(...g.tiles.map(t=>t.y))+1)*g.unit>=span(n)*aspect/2)
 if(n>0)assert(span(n)>span(n-.125))
}
const wrap=grid(project(0,179.999),span(12),2)
for(const t of wrap.tiles){const [z,y,x]=t.key.split('/').map(Number);assert(x>=0&&x<2**z&&y>=0&&y<2**z)}
const waiting=[],messages=[]
const e=aerial(()=>{const i={};waiting.push(i);return i},s=>messages.push(s))
function show(n,look=false){return e.draw(ctx,360,720,n,look)}
function finish(ok){
 while(waiting.length){
  assert(waiting.length<=3)
  const img=waiting.shift()
  assert(img.src.startsWith('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/GoogleMapsCompatible/'))
  if(ok){img.ok=true;img.onload()}else img.onerror()
 }
}
assert(!show(0)&&!waiting.length)
e.start(31.24,121.50);assert(!show(0));e.off();finish(true)
assert(!e.active&&!e.visible)
e.start(31.24,121.50)
for(let n=0;n<=108;n++){
 show(n);finish(true)
 assert.equal(show(n,n%2===0),n<108)
}
e.start(31.24,121.50);show(0);finish(false)
show(0);show(0);finish(false);show(0)
assert(e.failed&&!e.visible)
assert(e.retry());assert(e.active)
show(0);finish(true);assert(show(0)&&e.visible)
e.off();assert(!e.failed)
e.hdKey('test-only')
e.start(31.24,121.50);show(0)
while(waiting.length){
 const img=waiting.shift()
 assert(img.src.startsWith('https://api.open.geovisearth.com/pj/base/v1/img/18/'))
 assert(img.src.endsWith('token=test-only'))
 img.ok=true;img.onload()
}
assert(show(0));assert.equal(e.mode,'hd');assert.equal(e.width,'240 米')
assert(!messages.some(t=>t.includes('test-only')))
e.hdKey('');assert(!e.active)
assert(messages.every(s=>!s.includes('31.24')&&!s.includes('121.50')))
console.log('OK: privacy before opt-in, cancel, grid coverage, zoom 0–108, date line, failure fallback.')
