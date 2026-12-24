// Single-file game. Network imagery is only enabled by an explicit button press.
const fs=require('fs'),path=require('path')
const sounds=require('./rise-sounds.cjs').packaged()
const read=f=>fs.readFileSync(path.join(__dirname,'wx-rise-world',f))
let modules=''
for(const id of ['art','journey','blocks','earth','atmosphere','weather','weather-config','audio','deep-sky','sightings','starfield','scenery','events','orbits','solar','interstellar','discoveries','render','sim','play','rapier']){
 modules+="mods['./"+id+"']=function(module,exports,require){\n"+read(id+'.js')+"\n}\n"
}
const clips=Object.fromEntries(Object.entries(sounds).map(([key,v])=>[key,v.toString('base64')]))
const shell=fs.readFileSync(path.join(__dirname,'rise-world-shell.html'),'utf8').replace('/*SOUNDS*/',()=>JSON.stringify(clips))
const orbitDir=path.join(__dirname,'wx-rise-world','orbits')
const orbitImages=Object.fromEntries(fs.readdirSync(orbitDir).map(f=>[f,'data:image/'+(f.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(path.join(orbitDir,f)).toString('base64')]))
const output=shell.replace('/*BUNDLE*/',()=>modules).replace('/*ORBIT_IMAGES*/',()=>JSON.stringify(orbitImages)).replace('/*WASM*/',()=>read('physics.wasm').toString('base64')).replace('/*LICENSE*/',()=>read('RAPIER-LICENSE.txt').toString())
fs.writeFileSync(path.join(__dirname,'歪歪塔-街区版.html'),output)
