// These examples are self-contained, synthetic and independent of any employer system.
export const regions=['North','South','East','West']
export const channels=['Phone','Chat','Email']
export const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
export const sample=regions.flatMap((region,r)=>channels.flatMap((channel,c)=>labels.map((day,d)=>{
 const tickets=Math.round((44+r*8+c*19)*[1.04,1.27,.87,1.16,.99,.62,.47][d]+Math.sin(r*11+c*7+d*4)*18)
 const solved=Math.round(tickets*(.67+c*.075+r*.016+.051*Math.cos(c*8+r*d+1)))
 return {channel,region,day,tickets,solved}
})))
export const initialQuery={metric:'tickets',by:'region',region:'',channel:'',day:''}
const dimensions={region:regions,channel:channels,day:labels}
const names={tickets:'Tickets',solved:'Resolved tickets',rate:'Resolution rate',open:'Open tickets'}
const equations={tickets:'SUM(tickets)',solved:'SUM(solved)',rate:'100.0 * SUM(solved) / SUM(tickets)',open:'SUM(tickets - solved)'}
export function query(input,prev=initialQuery){
 const text=input.toLowerCase().trim().replace(/[.?!,]/g,'')
 const q={...prev}
 let recognized=false
 if(/\b(reset|start over|all tickets|clear filters|overall)\b/.test(text)){
  Object.assign(q,initialQuery);recognized=true
 }
 const daily=/\bdaily|by day|by weekday|per day|trend|over time|each day/.test(text)
 const grouping=daily?'day':/by (?:support )?channel|each channel|channels|per channel/.test(text)?'channel':/by region|each region|regions|per region|regional/.test(text)?'region':''
 if(grouping){q.by=grouping;q[grouping]='';recognized=true}
 const metric=/rate|percentage|%/.test(text)?'rate':/unresolved|open|unsolved|outstanding|remaining/.test(text)?'open':/solved|resolved|closed/.test(text)?'solved':/tickets?|volume|total/.test(text)?'tickets':''
 if(metric){recognized=true;q.metric=metric}
 for(const [key,vals] of Object.entries(dimensions)){
  const value=vals.find(v=>new RegExp('\\b'+v.toLowerCase()+(key==='day'?['(?:day)?','(?:sday)?','(?:nesday)?','(?:rsday)?','(?:day)?','(?:urday)?','(?:day)?'][labels.indexOf(v)]:'s?')+'\\b').test(text))
  if(value){q[key]=value;recognized=true}
 }
 if(!recognized)return null
 const subset=sample.filter(row=>Object.keys(dimensions).every(k=>!q[k]||q[k]===row[k]))
 const sum=rows=>{
  const total=rows.reduce((a,t)=>a+t.tickets,0),solved=rows.reduce((a,t)=>a+t.solved,0)
  return {tickets:total,solved,open:total-solved,rate:Math.round(1000*solved/total)/10}[q.metric]
 }
 const values=dimensions[q.by].filter(v=>!q[q.by]||q[q.by]===v).map(v=>({label:v,value:sum(subset.filter(row=>row[q.by]===v))}))
 const filters=Object.keys(dimensions).filter(k=>q[k])
 const sql=['SELECT '+q.by+', '+equations[q.metric]+' AS result','FROM sample_support',
  filters.length?'WHERE '+filters.map(k=>k+" = '"+q[k]+"'").join(' AND '):'','GROUP BY '+q.by].filter(Boolean).join('\n')
 return {state:q,values,total:sum(subset),label:names[q.metric],filters:filters.map(k=>q[k]),rows:subset.length,sql}
}
export const releases=['v1.0','v1.1','v1.2']
export const stages=['Artifact','Config','Deploy','Health check','Traffic']
export function rollout(version,env,fail=false){
 const name='assistant-'+env
 return [
  ['ok','Fetched '+version+' artifact from the build.'],
  ['ok','Validated agent.json and linked '+env+' secret references.'],
  ['ok','Started a candidate revision for '+name+'.'],
  fail?['error','Health check failed. Candidate stopped. Traffic stays on the current release.']:['ok','Candidate passed the readiness check.'],
  ['ok','Routed 100% of simulated traffic to '+name+' '+version+'.']
 ]
}
export const boxes=[{id:'DEMO-102',size:20},{id:'DEMO-404',size:40},{id:'DEMO-445',size:45}]
export const slots=['08:00','10:00','12:00','14:00','16:00']
export const yards=[
 {name:'River Yard',sizes:[20,40],end:16},
 {name:'Harbor Yard',sizes:[40,45],end:14}
]
export const days=['Monday','Tuesday','Wednesday']
export function slotCheck({container,day,yard,time},bookings){
 const b=boxes[container],y=yards[yard]
 if(!y.sizes.includes(b.size))return y.name+' accepts '+y.sizes.join(' and ')+' ft containers. Choose '+yards[1-yard].name+' for this container.'
 if(parseInt(time)>=y.end)return y.name+' closes at '+y.end+':00. Choose an earlier appointment.'
 if(bookings.some(v=>v.container===container))return 'This container already has an appointment. Cancel it before rebooking.'
 if((slots.indexOf(time)+day+yard*2)%5===2)return 'This time is at capacity. Try a different time or day.'
 if(bookings.some(v=>v.yard===yard&&v.day===day&&v.time===time))return 'This slot was just booked. Choose another time.'
 return ''
}
