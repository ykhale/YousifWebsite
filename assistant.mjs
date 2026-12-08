const facts=[
['capgemini',/capgemini|(?:current|latest) (?:role|job|employer)|where does (?:he|yousif) work|client.facing|enterprise ai|ai agents?|deployment|release|pipeline|fastapi runtime|what does (?:he|yousif) do/,'Yousif is a Forward Deployed AI Engineer at Capgemini. He builds conversational AI tools and deployment workflows with client teams.','Capgemini','#capgemini'],
['wintrust',/wintrust|uipath|banking|\brpa\b|unattended|automation/,'At Wintrust Financial, Yousif was an RPA Software Engineering Intern. He built and deployed unattended banking automations with UiPath.','Wintrust Financial','#wintrust'],
['ocean',/ocean network express|\bone\b.*container|container|logistics|depot|appointment|schedul/,'At Ocean Network Express, Yousif built a scheduling tool that validates depot appointments against container records.','Ocean Network Express','#ocean'],
['cognizant',/cognizant|bert|image.recognition|benchmark|extern/,'At Cognizant, Yousif benchmarked image-recognition models and prepared training data for BERT.','Cognizant','#cognizant'],
['contact',/contact|email|reach|get in touch|linkedin|recruit|interview request|hire|github|connect/,'Use Email Yousif or LinkedIn in the contact section to get in touch about a role.','Contact','#contact'],
['skills',/tech stack|stack|skills?|tools?|language|framework|python|fastapi|google cloud|google adk|azure devops|\bsql\b/,'The tools listed here include Python, FastAPI, Google Cloud, Google ADK, Azure DevOps, UiPath, and SQL.','Work history and tools','#experience'],
['roles',/resume|\bcv\b|past jobs?|work history|roles|experience|background|who is|previous jobs?|worked for|internship|companies/,'The work history covers Capgemini, Wintrust Financial, Ocean Network Express, and Cognizant.','Experience','#experience'],
['bot',/chatbot|how do you work|how does this work|browser|api key|token cost|messages stored|messages saved/,'This chatbot matches questions to the public work history. It runs in the browser without a model or API and does not send or save messages.','',null]
];
const unknown='I can only answer from the public work history. Try a company name, a tool, or ask how to get in touch.';
export function respond(input,prior=[]){
 const q=input.slice(0,320).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 if(/\b(?:salary|compensation|pay rate|age|address|birthday|date of birth|citizenship|family|wife|spouse|pregnan\w*|private|medical|religion|politics|phone number|location|visa|gpa|school|college|education|certification|client names?|account|password|metrics?|how many agents|how much money)\b/.test(q))return {text:unknown,refs:[],topics:[]};
 if(/^(?:hi|hey|hello|thanks|thank you)[!. ]*$/.test(q))return {text:'Ask me about one of Yousif’s roles, the tools he uses, or how to contact him.',refs:[],topics:prior};
 const specific=facts.slice(0,4).find(f=>f[1].test(q));
 let fact = /how (?:can|do|should) i (?:contact|email|reach)|contact info/.test(q) ? facts[4] : specific || facts.slice(4).find(f=>f[1].test(q));
 if(!fact && prior.length && /^(?:tell me more|what did he do there|more details)[?.! ]*$/.test(q)) fact=facts.find(x=>x[0]===prior[0]);
 if(!fact)return {text:unknown,refs:[],topics:[]};
 return {text:fact[2],refs:fact[4]?[{source:fact[3],href:fact[4]}]:[],topics:[fact[0]]};
}
if(typeof document!=='undefined'){
  const box=document.querySelector('#ask');
  if(box){
    const history=box.querySelector('[role=log]'), form=box.querySelector('form'), field=box.querySelector('input');
    let topics=[];
    function message(text,kind,refs=[]){
      const article=document.createElement('div'); article.className='message '+kind;
      const who=document.createElement('span');who.className='speaker';who.textContent=kind==='visitor'?'You':'Portfolio guide';
      const p=document.createElement('p');p.textContent=text;
      article.append(who,p);
      if(refs.length){
        const links=document.createElement('div');links.className='answer-links';
        for(const ref of refs){const a=document.createElement('a');a.href=ref.href;a.textContent=ref.source;links.append(a);}
        article.append(links);
      }
      history.append(article);
      while(history.children.length>31)history.firstElementChild.remove();
      history.scrollTop=history.scrollHeight;
    }
    const hello=()=>message('Hi! I can answer questions about Yousif’s roles, engineering tools, or how to get in touch.','guide');
    function send(q){
      if(!q.trim())return;
      message(q,'visitor');
      const reply=respond(q,topics); topics=reply.topics;
      message(reply.text,'guide',reply.refs); field.value='';field.focus({preventScroll:true});
    }
    form.addEventListener('submit',e=>{e.preventDefault();send(field.value.trim());});
    box.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>send(b.dataset.question)));
    box.querySelector('[data-reset]').addEventListener('click',()=>{topics=[];history.replaceChildren();hello(); field.value=''; field.focus({preventScroll:true});});
    hello();
  }
}
