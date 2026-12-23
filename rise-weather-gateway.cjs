// Run behind an HTTPS reverse proxy. Only the server holds the provider key.
const http=require('node:http')
const {cities}=require('./wx-rise-world/journey')
const {fromCode}=require('./wx-rise-world/weather')
const allowed=new Map(cities.slice(1).map(([name,lat,lon])=>[name,[lat,lon]]))
function createGateway({upstream,origin='',now=Date.now}){
 const cache=new Map()
 let windowAt=0,requests=0
 return http.createServer(async(req,res)=>{
  const send=(status,body)=>{
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    ...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})})
   res.end(JSON.stringify(body))
  }
  const url=new URL(req.url,'http://localhost')
  if(req.method!=='GET'||url.pathname!=='/weather')return send(404,{error:'not found'})
  const city=url.searchParams.get('city'),point=allowed.get(city)
  if(!point)return send(400,{error:'unsupported city'})
  const t=now()
  if(t-windowAt>=60000||t<windowAt){windowAt=t;requests=0}
  if(++requests>120)return send(429,{error:'rate limited'})
  let entry=cache.get(city)
  if(!entry||t<entry.at||t-entry.at>=15*60000){
   entry={at:t,promise:Promise.resolve().then(()=>upstream(...point))}
   cache.set(city,entry)
  }
  try{
   const code=await entry.promise
   if(!fromCode(code))throw Error('invalid weather code')
   send(200,{city,weather_code:code,updated_at:new Date(entry.at).toISOString()})
  }catch(e){
   if(cache.get(city)===entry)cache.delete(city)
   send(503,{error:'weather unavailable'})
  }
 })
}
function provider(){
 const key=process.env.OPEN_METEO_API_KEY
 const noncommercial=process.env.OPEN_METEO_NONCOMMERCIAL==='1'
 if(!key&&!noncommercial)throw Error('Set a licensed OPEN_METEO_API_KEY or explicitly enable noncommercial use')
 return async(lat,lon)=>{
  const url=new URL('https://'+(key?'customer-api':'api')+'.open-meteo.com/v1/forecast')
  url.search=new URLSearchParams({latitude:lat,longitude:lon,current:'weather_code',...(key?{apikey:key}:{})})
  const response=await fetch(url,{signal:AbortSignal.timeout(7000)})
  if(!response.ok)throw Error('upstream failed')
  return (await response.json()).current?.weather_code
 }
}
if(require.main===module){
 const server=createGateway({upstream:provider(),origin:process.env.WEATHER_ALLOWED_ORIGIN||''})
 server.listen(Number(process.env.PORT)||8787,'127.0.0.1',()=>console.log('Weather gateway listening on loopback'))
}
module.exports={createGateway}
