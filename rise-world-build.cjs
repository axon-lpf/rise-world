// Single-file game. Network imagery is only enabled by an explicit button press.
const fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(path.join(__dirname,'wx-rise-world',f))
let modules=''
for(const id of ['art','journey','blocks','earth','atmosphere','scenery','render','sim','play','rapier']){
 modules+="mods['./"+id+"']=function(module,exports,require){\n"+read(id+'.js')+"\n}\n"
}
const shell=fs.readFileSync(path.join(__dirname,'rise-world-shell.html'),'utf8')
const output=shell.replace('/*BUNDLE*/',()=>modules).replace('/*WASM*/',()=>read('physics.wasm').toString('base64')).replace('/*LICENSE*/',()=>read('RAPIER-LICENSE.txt').toString())
fs.writeFileSync(path.join(__dirname,'歪歪塔-街区版.html'),output)
