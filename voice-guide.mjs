const menu = {
  1: {qid:'current', title:'Current work', spoken:'Current work'},
  2: {qid:'past', title:'Past roles', spoken:'Past roles'},
  3: {qid:'tools', title:'Tools and projects', spoken:'Tools and projects'},
  4: {qid:'contact', title:'Contact', spoken:'Contact'}
};
const intro = 'Welcome to Yousif Khaleel’s Recruiting Hotline. Say or press 1 for current work, 2 for past roles, 3 for tools and projects, or 4 for contact. You can also ask a question in your own words.';
const facts = {
 current:{text:'Yousif is a Forward Deployed AI Engineer at Capgemini. He works directly with client teams, turns workflows into requirements, and helps ship conversational AI tools. Ask about the agent runtime or how he handled releases.', refs:[['Capgemini','#capgemini']], next:'runtime'},
 runtime:{text:'Yousif built a Python and FastAPI runtime with Google ADK that connected conversational agents to enterprise analytics tools. It supported sessions and structured tool calls so people could ask business questions without writing queries themselves.',refs:[['Capgemini','#capgemini']],next:'release'},
 release:{text:'Yousif owned the release side for seven AI agents and helped with the build side. The team moved to reusable Azure DevOps configuration while keeping each agent’s build artifact separate.',refs:[['Capgemini','#capgemini']],next:'runtime'},
 past:{text:'Before Capgemini, Yousif worked on banking automation at Wintrust, depot appointment scheduling at Ocean Network Express, and machine learning at Cognizant. Name any of those companies to hear more.',refs:[['Work history','#experience']],next:'wintrust'},
 wintrust:{text:'At Wintrust Financial, Yousif built and deployed unattended UiPath automations. One workflow reclaimed 218 employee hours and saved over 20,000 dollars in labor annually. His work covered discovery, testing, scheduling, and handoff.',refs:[['Wintrust Financial','#wintrust']],next:'ocean'},
 ocean:{text:'At Ocean Network Express, Yousif built a depot appointment scheduler that checked container records and facility rules. He also redesigned 14 pages on the internal equipment-control site.',refs:[['Ocean Network Express','#ocean']],next:'cognizant'},
 cognizant:{text:'At Cognizant, Yousif benchmarked image recognition models and prepared data for BERT training using PyTorch and Hugging Face.',refs:[['Cognizant','#cognizant']]},
 tools:{text:'His production stack includes Python, FastAPI, Google Cloud, Google ADK, SQL, and Azure DevOps. Outside client work, he built YChat, a real-time messaging app, and Emergency Weather Reporter, a map-based weather alerts app.',refs:[['Selected tools','#experience'],['GitHub','https://github.com/ykhale']],next:'projects'},
 projects:{text:'YChat uses React, Socket.IO, and MongoDB for chat rooms, typing indicators, and read receipts. Emergency Weather Reporter uses public weather data to help people explore local alerts.',refs:[['YChat source','https://github.com/ykhale/Ychat'],['Weather project source','https://github.com/ykhale/NWS']]},
 foundry:{text:'Yousif has foundational Palantir Foundry and ontology training, including Foundry Aware. His production conversational AI experience featured here was on Google Cloud.',refs:[]},
 education:{text:'Yousif earned a bachelor’s degree in computer science with a minor in mathematics from Elmhurst University.',refs:[]},
 contact:{text:'For recruiting inquiries, use the Email Yousif or LinkedIn buttons in the contact section. You can also find his public projects on GitHub.',refs:[['Recruiting contact','#contact'],['LinkedIn','https://www.linkedin.com/in/ykhaleel/']]},
 voice:{text:'This guide matches public professional information. It runs without paid AI models or API keys. If you tap the mic, your browser may use its own online speech service to transcribe audio.',refs:[]}
};
const matchers=[
 ['voice',/\b(chatbot|token cost|api key|voice privacy|microphone data|speech recognition)\b/],
 ['contact',/\b(contact|linkedin|email|reach|get in touch|hire|recruiting inquir\w*|schedule an interview)\b/],
 ['foundry',/\b(palantir|foundry|ontology)\b/],
 ['education',/\b(college|degree|elmhurst|education|where .*studied|where .*study|university)\b/],
 ['wintrust',/\b(wintrust|win trust|banking|ui path|uipath|rpa|218)\b/],
 ['ocean',/\b(ocean network express|container|logistics|depot)\b/],
 ['cognizant',/\b(cognizant|bert|image recognition|pytorch)\b/],
 ['release',/\b(release|releases|pipeline|pipelines|devops|dev ops|ci cd|cicd|deploy|deployment|seven agents|how many agents|yaml)\b/],
 ['runtime',/\b(runtime|run time|analytics agent|adk|looker|fastapi runtime|fast api runtime|tool calls|session management|orchestration)\b/],
 ['projects',/\b(ychat|y chat|weather reporter|weather app|side projects|personal projects)\b/],
 ['tools',/\b(skills|tools|stack|python|fastapi|fast api|google cloud|projects|github|technologies|sql)\b/],
 ['current',/\b(capgemini|cap gemini|current work|current role|current job|client facing|client work|what does (he|yousif) do)\b/],
 ['past',/\b(past roles|past jobs|previous roles|previous jobs|past experience|before capgemini|work history|career|where (has|did) (he|yousif) work|experience|resume|cv)\b/]
];
const numbers={zero:0,oh:0,one:1,first:1,two:2,to:2,too:2,second:2,three:3,third:3,four:4,for:4,fourth:4};
const clean = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const unknown = 'I can help with public career questions. Try “What did Yousif build at Capgemini?” or say “menu” for the options.';
export function answer(raw, context=''){
 const q=clean(raw.slice(0,320));
 if(/\b(salary|compensation|home address|phone number|date of birth|wife|family|pregnan\w*|health|password|private|citizenship|visa|religion|client names?|confidential)\b/.test(q))return {id:context,text:'That information isn’t part of this recruiting guide. I can help with public work history, engineering skills, or contact links.',refs:[]};
 if(/^(menu|repeat|repeat menu|start over|go back|help|options|what can you do|hello|hi|hey)$/.test(q))return {id:'',text:intro,refs:[]};
 const sel=q.match(/^(?:(?:press|say|option|number|choose|select|i want option) )?(zero|oh|one|first|two|to|too|second|three|third|four|for|fourth|[0-4])(?: please)?$/);
 if(sel){
   const n=numbers[sel[1]]??Number(sel[1]);
   if(!n)return {id:'',text:intro,refs:[]};
   const id=menu[n].qid;return {id,...facts[id]};
 }
 if(/\b(?:before|prior to|previous to) (?:capgemini|cap gemini)\b/.test(q))return {id:'past',...facts.past};
 if(/^(tell me more|more details|go on|what did he do there|how did (?:it|that) work|what was (?:the |his )?impact|what was his role)$/.test(q) && facts[context]){
    const id=(q==='what was the impact'&&context==='wintrust')?context:facts[context].next||context; return {id,...facts[id]};
 }
 const hit=matchers.find(([,re])=>re.test(q));
 if(hit)return {id:hit[0],...facts[hit[0]]};
 return {id:context,text:unknown,refs:[]};
}

if(typeof document!=='undefined'){
 const box=document.querySelector('#ask');
 if(box){
   const log=box.querySelector('[role=log]'),field=box.querySelector('input'),status=box.querySelector('[role=status]');
   const mic=box.querySelector('[data-mic]'), audio=box.querySelector('[data-audio]'), audioLabel=audio.querySelector('[data-audio-label]');
   const Rec=window.SpeechRecognition||window.webkitSpeechRecognition, synth=window.speechSynthesis;
   const canSpeak=!!(synth&&window.SpeechSynthesisUtterance);
   const baseStatus=Rec?'Ready. Speak, type, or choose a number.':'Mic unavailable in this browser. Try keyboard dictation, typing, or the menu.';
   let ctx='', listening=null, timer=0, speak=false, last=intro;
   function statusText(t){status.textContent=t;}
   function add(label,text,refs=[]){
     const wrap=document.createElement('div');wrap.className='message '+(label==='You'?'visitor':'guide');
     const tag=document.createElement('span');tag.className='speaker';tag.textContent=label;
     const p=document.createElement('p');p.textContent=text;wrap.append(tag,p);
     if(refs.length){const links=document.createElement('div');links.className='answer-links';for(const [name,href] of refs){const a=document.createElement('a');a.textContent=name;a.href=href;links.append(a);}wrap.append(links);}
     log.append(wrap);while(log.children.length>29)log.firstElementChild.remove();
     log.scrollTop=log.scrollHeight;
   }
   function say(text){
     if(!canSpeak||!speak)return;
     synth.cancel();
     const speech=new SpeechSynthesisUtterance(text);
     const voices=synth.getVoices();
     const local=voices.find(v=>v.localService&&/^en-US$/i.test(v.lang))||voices.find(v=>v.localService&&/^en\b/i.test(v.lang));
     if(local)speech.voice=local;
     speech.lang='en-US';speech.rate=.98;
     speech.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))statusText('Couldn’t play audio. The reply is still shown below.');};
     try{synth.speak(speech);}catch{statusText('Couldn’t play audio. The reply is still shown below.');}
   }
   function uiIdle(){clearTimeout(timer); mic.setAttribute('aria-pressed','false');mic.querySelector('span').textContent='Speak';}
   function stop(message=baseStatus){const rec=listening; listening=null;uiIdle(); if(rec){try{rec.abort();}catch{}}statusText(message);}
   function send(text, label=text, refocus=false){
     const q=text.trim().slice(0,320);if(!q)return;
     if(listening)stop();
     add('You',label.slice(0,320));const r=answer(q,ctx);ctx=r.id;last=r.text;add('Hotline',r.text,r.refs);
     field.value='';say(r.text);if(refocus)field.focus({preventScroll:true});
   }
   box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();send(field.value,field.value,true);});
   box.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.choice);send(String(n),n+' · '+menu[n].title);}));
   box.querySelector('[data-menu]').addEventListener('click',()=>send('menu','Repeat menu'));
   box.querySelector('[data-reset]').addEventListener('click',()=>{stop();if(canSpeak)synth.cancel();ctx='';last=intro;field.value='';log.replaceChildren();add('Hotline',intro);});
   audio.disabled=!canSpeak;
   if(!canSpeak)audio.title='Speech playback is unavailable in this browser';
   audio.addEventListener('click',()=>{
     if(listening)stop();
     speak=!speak;audio.setAttribute('aria-pressed',String(speak));audioLabel.textContent='Spoken replies: '+(speak?'on':'off');
     if(speak)say(last);else synth.cancel();
   });
   mic.disabled=!Rec;
   if(!Rec)mic.title='Use keyboard dictation or type a question instead';
   mic.addEventListener('click',()=>{
     if(!Rec)return;
     if(listening){stop('Stopped listening.');return;}
     if(canSpeak)synth.cancel();
     let rec;
     try{rec=new Rec();}catch{statusText('Mic unavailable. You can still type or choose a number.');return;}
     listening=rec;rec.lang='en-US';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
     mic.setAttribute('aria-pressed','true');mic.querySelector('span').textContent='Stop';
     statusText('Opening your microphone…');
     rec.onstart=()=>{if(listening===rec)statusText('Listening… say a number or ask your question.');};
     rec.onresult=e=>{
       if(listening!==rec)return;
       const heard=e.results[e.resultIndex]?.[0]?.transcript?.trim();
       stop(heard?'Heard your question.':'Nothing heard. Try again or type.');
       if(heard)send(heard);
     };
     rec.onerror=e=>{
       if(listening!==rec)return;
       const errors={'not-allowed':'Microphone permission was denied. You can still type or choose a number.','service-not-allowed':'Speech recognition is blocked here. Try your keyboard’s dictation.','audio-capture':'No microphone was detected. You can still type.','no-speech':'Nothing heard. Try again or type.','network':'The browser’s speech service didn’t respond. Try again or type.'};
       stop(errors[e.error]||'Voice input is unavailable right now. You can still type.');
     };
     rec.onend=()=>{if(listening===rec){listening=null;uiIdle();statusText('Listening ended. Try again or type.');}};
     timer=setTimeout(()=>{if(listening===rec)stop('Microphone stopped. Try again or type.');},14000);
     try{rec.start();}catch{stop('Couldn’t start the microphone. You can still type.');}
   });
   window.addEventListener('pagehide',()=>{stop();if(canSpeak)synth.cancel();});
   statusText(baseStatus);add('Hotline',intro);
 }
}
