// City names only. No device coordinates or credentials enter weather requests.
const config=require('./weather-config')
function fromCode(code){
 if(!Number.isInteger(code))return null
 if(code===0||code===1)return 'clear'
 if(code===2||code===45||code===48)return 'cloudy'
 if(code===3)return 'overcast'
 if([71,73,75,77,85,86].includes(code))return 'snow'
 if([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code))return 'rain'
 return null
}
function client(fetch,changed=()=>{},endpoint=config.endpoint){
 const cache=new Map()
 const enabled=typeof endpoint==='string'&&/^https:\/\/[^\s/?#]+\/[^\s?#]*$/.test(endpoint)
 function current(city,now){
  if(!city||!fetch||!enabled)return null
  const old=cache.get(city)
  if(old&&!old.pending&&now>=old.at&&now-old.at<(old.value?15*60000:60000))return old.value
  if(old&&old.pending)return null
  const entry={at:now,value:null,pending:true}
  cache.set(city,entry)
  let result
  try{result=fetch(endpoint,city)}catch(e){result=Promise.reject(e)}
  Promise.resolve(result).then(data=>{
   entry.value=fromCode(data&&data.weather_code)
   entry.pending=false
   changed(city)
  },()=>{entry.pending=false;changed(city)})
  return null
 }
 return {current}
}
module.exports={fromCode,client}
