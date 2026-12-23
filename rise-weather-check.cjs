const assert=require('node:assert/strict')
const {fromCode,client}=require('./wx-rise-world/weather')
const {createGateway}=require('./rise-weather-gateway.cjs')
async function run(){
 for(const [code,id] of [[0,'clear'],[2,'cloudy'],[3,'overcast'],[61,'rain'],[73,'snow'],[99,'rain']]){
  assert.equal(fromCode(code),id)
 }
 assert.equal(fromCode(999),null)
 let calls=0,changes=0,finish
 const done=new Promise(resolve=>{finish=resolve})
 const c=client(async(endpoint,city)=>{
  calls++;assert.equal(endpoint,'https://weather.example/weather');assert.equal(city,'杭州')
  return {weather_code:61}
 },()=>{changes++;finish()},'https://weather.example/weather')
 assert.equal(c.current(null,100),null)
 assert.equal(c.current('杭州',100),null)
 assert.equal(c.current('杭州',101),null)
 await done
 assert.equal(c.current('杭州',102),'rain')
 assert.equal(calls,1);assert.equal(changes,1)
 let failCalls=0
 const failure=client(()=>{failCalls++;throw Error('offline')},()=>{},'https://weather.example/weather')
 failure.current('上海',100);await new Promise(r=>setImmediate(r))
 assert.equal(failure.current('上海',200),null);assert.equal(failCalls,1)
 let upstreamCalls=0
 const server=createGateway({upstream:async()=>{upstreamCalls++;return 61}})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{
  const base='http://127.0.0.1:'+server.address().port
  const a=await fetch(base+'/weather?city='+encodeURIComponent('杭州'))
  assert.equal(a.status,200);assert.equal((await a.json()).weather_code,61)
  assert.equal((await fetch(base+'/weather?city='+encodeURIComponent('杭州'))).status,200)
  assert.equal(upstreamCalls,1)
  assert.equal((await fetch(base+'/weather?city=unknown')).status,400)
 }finally{await new Promise(r=>server.close(r))}
 console.log('OK: weather codes, cache, offline fallback and local gateway')
}
run().catch(e=>{console.error(e);process.exitCode=1})
