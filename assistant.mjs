import {respond,menu} from './knowledge.mjs'
import {$,$$,icon,listen,emit,email} from './ui.mjs'
const box=$('#guide'),log=$('.transcript'),field=$('#ask input'),mic=$('#mic'),voice=$('#voice'),status=$('#speech-status')
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition, synth=window.speechSynthesis
let topic,reader,recognition,talking=false
const links={
 agents:['Analytics demo'],pipeline:['Release demo'],depot:['Booking demo'],studio:['Particle studio'],
 resume:['Résumé','resume.html'],email:['Email','mailto:'+email],linkedin:['LinkedIn','https://www.linkedin.com/in/ykhaleel/'],
 github:['GitHub','https://github.com/ykhale'],capgemini:['Capgemini'],wintrust:['Wintrust'],about:['About'],
 experience:['Experience'],cognizant:['Cognizant'],work:['Work'],ocean:['Ocean Network Express']
}
const greeting='Hi! I’m Yousif’s portfolio guide. I use prepared answers about his work. Try “What did he build at Capgemini?” or choose a topic below.'
function message(text,ids=[],user=false){
 const row=document.createElement('div'),p=document.createElement('p')
 row.className=user?'message user':'message'
 p.textContent=text;row.append(p)
 if(ids.length){
  const refs=document.createElement('div');refs.className='refs'
  for(const key of ids){
   const [name,url]=links[key]
   const el=document.createElement(url?'a':'button')
   el.textContent=name
   if(url)el.href=url
   else el.dataset.open=key
   refs.append(el)
  }
  row.append(refs)
 }
 log.append(row)
 while(log.children.length>33)log.firstChild.remove()
 log.scrollTop=log.scrollHeight
}
function silence(){
 if(reader){reader=null;synth.cancel();emit('duck',false)}
}
function say(text){
 silence()
 if(!talking||!synth||!box.open)return
 const utter=reader=new SpeechSynthesisUtterance(text)
 utter.lang='en-US';utter.rate=1
 emit('duck',true)
 utter.onend=()=>{if(reader===utter){reader=null;emit('duck',false)}}
 utter.onerror=()=>{if(reader===utter){utter.onend();status.textContent='Voice playback is unavailable. You can still read replies.'}}
 synth.speak(utter)
}
function stop(){
 if(!recognition)return
 const current=recognition;recognition=null
 current.abort();emit('duck',false)
 mic.innerHTML=icon('mic')
 mic.title='Speak a question';mic.setAttribute('aria-label',mic.title)
 mic.classList.remove('listening')
 status.textContent=''
}
function ask(raw){
 const text=raw.trim().slice(0,320);if(!text)return
 stop();status.textContent=''
 const answer=respond(text,topic);topic=answer.topic
 const title=$(`[data-question="${/^[1-4]$/.test(text)?text:0}"]`)?.textContent.replace(/^\d/,'')
 message(title||text,[],true);message(answer.text,answer.links)
 field.value=''
 say(answer.text)
}
function reset(){stop();silence();log.replaceChildren();topic=null;field.value='';status.textContent='';message(greeting)}
$('#ask').onsubmit=e=>{e.preventDefault();ask(field.value)}
$$('[data-question]').forEach(b=>b.onclick=()=>ask(b.dataset.question))
$('[data-reset]').onclick=reset
$('#repeat').onclick=()=>{stop();message(menu);say(menu)}
voice.disabled=!synth
voice.onclick=()=>{
 talking=!talking
 voice.setAttribute('aria-pressed',talking)
 voice.innerHTML=icon(talking?'speak':'mute')+' Spoken replies '+(talking?'on':'off')
 stop();status.textContent=''
 if(talking)say(log.children.length===1?menu:log.lastChild.firstChild.textContent)
 else silence()
}
if(!Speech){
 mic.hidden=true
 $('#speech-notice').textContent='Voice input is unavailable in this browser. Typed chat stays on this page.'
}
mic.onclick=()=>{
 if(recognition){stop();return}
 silence()
 try{
  const r=recognition=new Speech()
  r.lang='en-US';r.interimResults=false;r.continuous=false
  r.onresult=e=>{if(r===recognition&&box.open)ask(e.results[0][0].transcript)}
  r.onerror=e=>{
   if(r!==recognition)return
   stop()
   status.textContent=e.error==='not-allowed'?'Microphone access is off. Type a question or choose a topic.':'Couldn’t hear a question. Try again or type below.'
  }
  r.onend=()=>{if(r===recognition)stop()}
  r.start()
  status.textContent='Listening…'
  mic.innerHTML=icon('stop');mic.classList.add('listening')
  mic.title='Stop listening';mic.setAttribute('aria-label',mic.title)
  emit('duck',true)
 }catch{stop();status.textContent='Voice input couldn’t start. Please use the keyboard.'}
}
box.addEventListener('keydown',e=>{
 if(e.target!==field&&/^[1-4]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();ask(e.key)}
})
box.addEventListener('close',()=>{stop();silence()})
listen('open:guide',()=>{log.scrollTop=log.scrollHeight})
reset()
