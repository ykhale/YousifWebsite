import { $, $$, icon, fmt, listen, setActive, reduced } from './ui.mjs'
import { query, initialQuery, releases, stages, rollout, boxes, slots, yards, days, slotCheck } from './models.mjs'
const dialog=$('#case'),demo=$('#demo'),story=$('#story')
const stories={
 agents:{
  tools:['Google ADK','FastAPI','Looker','Python'],
  overview:'A client team needed to ask business questions without building a new report every time. A follow-up like “What about the West?” only works when the agent remembers the original question.',
  role:'I worked on a FastAPI runtime that verifies requests, retrieves a session and passes the message to a Google ADK agent. The agent routes questions to Looker Conversational Analytics. I added logging around tool calls so the team could follow a request and identify where it spent time.',
  insight:'A session ID connects one message to the next. It also gives engineers a way to piece together an entire conversation when one turn goes wrong.',
  note:'Try the support desk example. It uses a small local parser and a fictional week of ticket data to illustrate follow-up questions. The SQL shows the equivalent calculation. No external AI or database is called.'
 },
 pipeline:{
  tools:['Azure DevOps','YAML','Bash','Key Vault','Cloud Run'],
  overview:'As the team added agents, each one needed its own configuration. Maintaining separate release scripts meant making the same deployment changes in several places.',
  role:'I owned the release side of the pipeline and worked with a teammate on the build. My YAML and Bash steps retrieved the build artifacts, loaded environment settings and deployed the selected agent to Google Cloud Run.',
  insight:'Keeping agent definitions in JSON and secrets in Key Vault let us reuse the same release steps. We could change what an agent did without rewriting how it shipped.',
  note:'The demo models a release with a readiness gate and rollback. It lets you experiment with failures locally. It does not connect to an actual deployment environment.'
 },
 depot:{
  tools:['Google Apps Script','JavaScript','HTML','CSS'],
  overview:'An open appointment didn’t mean a truck could drop off its container. The depot still needed to check the record, container size, day and time.',
  role:'I built the booking form and the checks behind it. If a request failed, the customer received an email explaining why. I also built a cancellation page and ran training sessions with staff.',
  insight:'The useful part of a rejection was telling the driver what to change. A size mismatch calls for a different depot. A full slot calls for a different time.',
  note:'The demo uses invented facilities and container records. Reserve a time, try an incompatible size, or cancel a booking. Nothing leaves the page.'
 }
}
let cleanup=()=>{}
function panel(type){
 setActive($$('[data-panel]'),b=>b.dataset.panel===type)
 demo.hidden=type!=='demo'
 story.hidden=type!=='story'
 inspector.hidden=type!=='flow'
 if(!inspector.hidden)inspect()
 dialog.scrollTop=0
}
$$('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel))
dialog.addEventListener('close',()=>{if(!dialog.open)cleanup()})
listen('project',id=>{
 cleanup();cleanup=()=>{}
 dialog.dataset.project=id
 const card=$(`[data-case="${id}"]`)
 $('#case-title').textContent=$('h3',card).textContent
 $('#case-org').textContent=$('.org',card).textContent
 const s=stories[id]
 story.innerHTML=`<p>${s.overview}</p><h3>My contribution</h3><p>${s.role}</p><h3>What mattered</h3><p>${s.insight}</p>
 <div class="tags">${s.tools.map(t=>`<span>${t}</span>`).join('')}</div><aside>${s.note}</aside>`
 panel('demo')
 ;({agents:analytics,pipeline:release,depot:booking})[id]()
})

function analytics(){
 let state=initialQuery
 demo.innerHTML=`
  <form class="query-form"><input name="request" aria-label="Question about support tickets" autocomplete="off" placeholder="Ask about tickets…" maxlength="160" required><button class="btn primary mini">Ask</button></form>
  <div class="presets">
    <button>Tickets by region</button><button>Only West</button><button>Resolution rate by channel</button><button>Daily trend</button>
    <button aria-label="Reset analytics" title="Reset analytics" data-clear>${icon('refresh')}</button>
  </div>
  <div class="chart-wrap" aria-live="polite"></div>
  <details class="trace"><summary>${icon('code')} View SQL ${icon('plus')}</summary><div></div></details>`
 const input=$('input',demo),wrap=$('.chart-wrap',demo),trace=$('.trace',demo)
 function run(request){
   const before=state,result=query(request,state)
   getSteps=()=>traceQuery(request,before,result)
   if(!result){
     wrap.innerHTML=`<div class="empty">${icon('chart')}<p>Try tickets, open tickets or resolution rate by region, channel or day. Filter by North, South, East, West, Phone, Chat, Email or a weekday.</p></div>`
     trace.hidden=true;return
   }
   trace.hidden=false
   state=result.state
   const {total,values,filters,rows,label,sql}=result
   const pretty=n=>fmt(n)+(state.metric==='rate'?'%':'')
   const peak=Math.max(...values.map(v=>v.value))
   const max=state.metric==='rate'?100:peak
   const best=values.find(v=>v.value===peak)
   const highest=values.length>1?`${best.label} leads with ${pretty(peak)}.`:`Showing ${best.label}.`
   wrap.innerHTML=`<div class="split"><span class="org">Sample support desk</span><span class="fine">${filters.length?filters.join(' · '):'All tickets'}</span></div>
     <div class="total"><strong>${pretty(total)}</strong> ${label.toLowerCase()} by ${state.by}</div>
     <div class="bars-chart" role="list">${values.map(v=>`
       <div class="bar-col" role="listitem" aria-label="${v.label} ${pretty(v.value)}">
        <div class="bar-area"><div class="bar-fill ${v.value===peak?'max':''}" style="height:${v.value/max*100}%"><span>${pretty(v.value)}</span></div></div>
        <span class="bar-label">${v.label}</span>
       </div>`).join('')}</div>
     <p class="fine">${highest} ${filters.length?'Filters carry over. Reset to see all tickets.':'Try a follow-up such as “Only West”.'}</p>`
   $('div',trace).innerHTML=`<p>Local calculation · ${rows} matched rows · Equivalent SQL</p><pre>${sql}</pre>`
   input.value=''
 }
 $('.query-form',demo).onsubmit=e=>{e.preventDefault();run(input.value)}
 $$('.presets button',demo).forEach(b=>b.onclick=()=>run('clear' in b.dataset?'reset':b.textContent))
 run('Tickets by region')
}

function release(){
 const live={Staging:'v1.0',Production:'v1.0'},previous={Staging:null,Production:null}
 let timer,working=false
 demo.innerHTML=`
  <div class="deploy-form">
    <label>Environment<select id="env"><option>Staging</option><option>Production</option></select></label>
    <label>Version<select id="version">${releases.map(v=>`<option>${v}</option>`).join('')}</select></label>
    <button class="btn primary mini" id="deploy">${icon('play')} Run release</button>
  </div>
  <label class="fault"><input type="checkbox" id="fault"> Simulate a failed health check</label>
  <div class="flow"></div>
  <div class="console"><div class="terminal-bar split"><span>${icon('terminal')} Release log</span><span id="live"></span></div>
   <div id="log" role="log" aria-live="polite"></div>
  </div>
  <div class="roll-actions split"><span id="release-status" role="status"></span><button class="subtle" id="rollback" disabled>${icon('refresh')} Roll back</button></div>`
 const env=$('#env'),version=$('#version'),fault=$('#fault'),deploy=$('#deploy'),back=$('#rollback'),log=$('#log'),status=$('#release-status')
 const logLine=(s,kind='')=>{const entry=document.createElement('p');entry.className=kind;entry.textContent=s;log.append(entry);log.scrollTop=log.scrollHeight}
 function refresh(){
   const current=live[env.value]
   $('#live').textContent=`${env.value} · ${current} active`
   back.disabled=working||!previous[env.value]
   for(const el of [env,fault,version,deploy])el.disabled=working
   deploy.innerHTML=working?'Running…':icon('play')+' Run release'
 }
 let initialVersion
 function reset(){
   initialVersion=live[env.value]
   log.replaceChildren()
   $('.flow').innerHTML=stages.map((s,i)=>`<div><span>${icon(['box','sliders','cloud','check','wave'][i])}</span>${s}</div>`).join('')
   status.textContent='Ready to simulate'
   logLine('Waiting for a release. No changes to active traffic.')
   refresh()
 }
 getSteps=()=>traceRelease(env.value,version.value,fault.checked,initialVersion)
 function sensibleVersion(){version.value=live[env.value]==='v1.0'?'v1.1':'v1.2';if(version.value===live[env.value])version.value='v1.1'}
 env.onchange=()=>{sensibleVersion();reset()}
 version.onchange=fault.onchange=reset
 deploy.onclick=()=>{
   if(working)return
   reset()
   const target=env.value,next=version.value
   if(live[target]===next){status.textContent='Version already active. Choose another.';return}
   const steps=rollout(next,target,fault.checked),nodes=$$('.flow > div')
   working=true
   refresh()
   log.replaceChildren()
   let index=0
   function tick(){
    const node=nodes[index], [outcome,line]=steps[index]
    node.className='running'
    status.textContent=stages[index]+' in progress'
    timer=setTimeout(()=>{
      node.className=outcome
      logLine(line,outcome)
      if(outcome==='error'){
       status.textContent='Release blocked. Turn off the failure and retry.'
       working=false;refresh()
      }else if(++index===steps.length){
       previous[target]=live[target]
       live[target]=next
       status.textContent=next+' released to '+target.toLowerCase()
       working=false;refresh()
      }else tick()
    },reduced.matches?150:520)
   }
   tick()
 }
 back.onclick=()=>{
   const target=env.value
   if(working||!previous[target])return
   live[target]=previous[target];previous[target]=null
   reset();log.replaceChildren()
   logLine('Traffic returned to '+live[target]+'.','ok')
   status.textContent='Rollback complete'
 }
 cleanup=()=>clearTimeout(timer)
 sensibleVersion();reset()
}

function booking(){
 let bookings=[],next=1
 demo.innerHTML=`<div class="depot-grid">
 <div>
 <div class="field-row">
 <label>Container<select id="container">${boxes.map((b,i)=>`<option value="${i}">${b.id} · ${b.size} ft</option>`).join('')}</select></label>
 <label>Depot<select id="yard">${yards.map((y,i)=>`<option value="${i}">${y.name}</option>`).join('')}</select></label>
 </div>
 <p class="yard-rule fine"></p>
 <fieldset><legend>Day</legend><div class="segments">${days.map((d,i)=>`<button data-day="${i}">${d}</button>`).join('')}</div></fieldset>
 <fieldset><legend>Arrival time</legend><div class="times">${slots.map(t=>`<button data-time="${t}">${t}</button>`).join('')}</div></fieldset>
 <p role="status" id="rule"></p>
 <button class="btn primary mini" id="book">Book appointment</button>
 </div>
 <aside class="booked"><h3>${icon('box')} Appointments</h3><div id="list" aria-live="polite"></div></aside></div>`
 const yard=$('#yard'),container=$('#container'),list=$('#list'),rule=$('#rule'),book=$('#book')
 let day=0,time=slots[1]
 function selection(){return {day,time,yard:+yard.value,container:+container.value}}
 function render(){
  getSteps=()=>traceSlot(selection(),bookings)
  const item=selection(),warning=slotCheck(item,bookings),y=yards[item.yard]
  $('.yard-rule').textContent=`${y.name} · ${y.sizes.join(' or ')} ft · 08:00–${y.end}:00`
  setActive($$('[data-day]'),b=>+b.dataset.day===day)
  setActive($$('[data-time]'),b=>b.dataset.time===time)
  rule.textContent=warning||'This time works for the selected container.'
  rule.className=warning?'warning':'ok'
  book.disabled=!!warning
  list.innerHTML=bookings.map(b=>`<div class="appointment"><strong>${boxes[b.container].id}</strong><p>${yards[b.yard].name}<br>${days[b.day]} · ${b.time}</p><button data-cancel="${b.id}" aria-label="Cancel ${boxes[b.container].id}">Cancel</button></div>`).join('')||'<p>Your demo bookings will appear here.</p>'
  $$('[data-cancel]',list).forEach(btn=>btn.onclick=()=>{bookings=bookings.filter(b=>b.id!==+btn.dataset.cancel);render()})
 }
 container.onchange=yard.onchange=render
 $$('[data-day]').forEach(b=>b.onclick=()=>{day=+b.dataset.day;render()})
 $$('[data-time]').forEach(b=>b.onclick=()=>{time=b.dataset.time;render()})
 book.onclick=()=>{
  const item=selection()
  if(slotCheck(item,bookings))return
  const before=bookings.slice()
  bookings.push({...item,id:next++});render()
  getSteps=()=>traceSlot(item,before,true)
  rule.textContent=`Booked for ${days[day]} at ${time}. Select another container or cancel to rebook.`
  rule.className='ok'
 }
 render()
}

// The inspector is a local, illustrative execution path for the current demo inputs.
const inspector=$('#flow')
let getSteps=()=>[]
function inspect(){
 const steps=getSteps()
 inspector.innerHTML=`<div class="fine">Illustrative trace using the current demo inputs</div>
   <div class="nodes" role="group" aria-label="Trace stages">${steps.map(([symbol,label],i)=>
    `<button data-step="${i}"><span>${icon(symbol)}</span>${label}</button>`).join('')}</div>
   <article class="trace-info" aria-live="polite"><h3></h3><p></p><pre></pre></article>
   <div class="split"><button class="subtle" data-back>Previous step</button><span class="fine progress"></span><button class="btn mini secondary" data-forward></button></div>`
 const nodes=$$('button[data-step]',inspector),back=$('[data-back]',inspector),forward=$('[data-forward]',inspector)
 const show=i=>{
   const [,,title,info,values]=steps[i]
   const last=i===steps.length-1
   setActive(nodes,b=>b===nodes[i])
   nodes.forEach((n,k)=>n.classList.toggle('seen',k<i))
   $('h3',inspector).textContent=title
   $('p',inspector).textContent=info
   $('pre',inspector).textContent=typeof values==='string'?values:JSON.stringify(values,null,2)
   $('.progress',inspector).textContent=`${i+1} / ${steps.length}`
   back.disabled=i===0
   back.onclick=()=>show(i-1)
   forward.textContent=last?'Back to demo':'Next step'
   forward.onclick=()=>{if(last)panel('demo');else show(i+1)}
 }
 nodes.forEach((button,i)=>button.onclick=()=>show(i))
 show(0)
}

function traceQuery(request,before,result){
 if(!result)return [
  ['wave','Question','Read the question','The demo recognizes ticket metrics, weekdays, channels and regions.',{question:request}],
  ['search','Check','Ask for clarification','There was no matching metric, dimension or filter. Rephrase the request or try a preset. No calculation ran.',{matched:false,previousContext:before}]
 ]
 const {state,rows,values,total,sql}=result
 return [
  ['wave','Question','Receive a message','The request arrives with its conversation context. The demo keeps the state in the current tab.',{question:request,priorGrouping:before.by,priorMetric:before.metric}],
  ['layers','Session','Carry the context forward','A short follow-up can change one filter and keep the rest. For instance, “Only West” carries over the last metric.',{metric:state.metric,groupBy:state.by,filters:result.filters}],
  ['studio','Agent','Choose the analytics tool','A routing agent directs a data question to an analytics tool. This example uses local rules to recognize the requested metric and dimensions.',{tool:'support_summary',groupBy:state.by,measure:state.metric}],
  ['data','Query','Aggregate the matching rows',`The local calculation reads ${rows} matching rows. Here is the equivalent SQL.`,sql],
  ['chart','Answer','Return chart data','The chart displays the result by group. For a resolution rate the total uses all resolved tickets divided by all tickets, so large groups count proportionally.',{metric:state.metric,total,series:values.map(v=>`${v.label} · ${v.value}`)}]
 ]
}
function traceRelease(environment,version,failure,active){
 const already=active===version
 return [
  ['box','Artifact','Pick a build artifact','A release starts with a versioned package. Keeping it separate from environment settings lets the same build travel from staging to production.',{package:'assistant-'+version,environment}],
  ['sliders','Config','Bind settings to the target','The release combines the agent definition with settings for the target environment. References keep secret values out of the configuration file.',{definition:'agent.json',target:environment,settings:'Key Vault references'}],
  ['cloud','Revision','Stage a candidate','The simulator models a new Cloud Run revision. The currently serving version can keep handling requests during validation.',{candidate:version,active,action:already?'skip unchanged version':'prepare candidate'}],
  ['check','Gate','Check readiness','A readiness gate protects the last working version. In the demo you can switch on a simulated health check failure.',{check:already?'skipped':failure?'failed':'passed',canPromote:!already&&!failure}],
  ['wave','Traffic',already?'No change needed':failure?'Keep traffic on the current release':'Promote the new version',already?'Choose a different candidate to walk through a new release.':failure?'No traffic moves to the failed candidate. Turn off the failure and rerun the demo to see a successful promotion.':'Once a revision passes, the simulator routes traffic to it and keeps a reference to the prior version for rollback.',{target:environment,servingVersion:failure?active:version,traffic:'100%'}]
 ]
}
function traceSlot(item,bookings,confirmed=false){
 const box=boxes[item.container],yard=yards[item.yard],warning=slotCheck(item,bookings)
 return [
  ['box','Record','Read the container record','Look up the size from a trusted record before evaluating an appointment. The example uses a fictional inventory.',{container:box.id,lengthFeet:box.size}],
  ['layers','Facility','Apply depot rules','Each facility sets the sizes and hours it can support. An open time slot alone cannot guarantee a valid appointment.',{yard:yard.name,acceptedSizes:yard.sizes,sizeAllowed:yard.sizes.includes(box.size)}],
  ['search','Slot','Check the clock and capacity','The slot must start before the yard closes. Existing reservations can block a slot or prevent the same container from being booked twice.',{day:days[item.day],time:item.time,closing:yard.end+':00',alreadyBooked:bookings.some(b=>b.container===item.container)}],
  confirmed?['check','Decision','Reserve the slot','All checks passed and the demo added an appointment. Cancel it from the demo to release the time.',{status:'confirmed',container:box.id,time:item.time}]:['check','Decision',warning?'Explain the conflict':'Ready to reserve',warning||'All checks passed. The booking button rechecks availability before adding the appointment. The trace itself never reserves a slot.',{available:!warning,action:warning?'resolve conflict':'enable booking'}]
 ]
}
