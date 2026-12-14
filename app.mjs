import {$,$$,icon,emit,toast,email,setActive} from './ui.mjs'
import './audio.mjs'
import './assistant.mjs'
import './projects.mjs'
import './studio.mjs'

const sections=$$('main > section[id]')
function scrollState(){
 document.body.classList.toggle('scrolled',scrollY>8)
 const current=innerHeight+scrollY>=document.documentElement.scrollHeight-5?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.32).pop()
 $$('nav a').forEach(a=>{
  if(a.hash==='#'+current?.id)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
}
addEventListener('scroll',scrollState,{passive:true})
scrollState()
const cases=$$('[data-case]').map(a=>a.dataset.case)
const command=$('#commands'),search=$('input',command),results=$('.results',command)
const aliases=new Map([['ask','guide'],['playground','studio']])
const active=()=>$('dialog[open]')
function open(name){
 name=aliases.get(name)||name
 const al=cases.includes(name)
 const box=document.getElementById(al?'case':name)
 if(!box)return
 if(box===active()&&!al)return
 if(active()&&active()!==box)active().close()
 if(!(box instanceof HTMLDialogElement)){
   if(box.tagName==='DETAILS')box.open=true
   box.scrollIntoView({block:'start'})
   return
 }
 if(al)emit('project',name)
 if(box===command){
  search.value='';filter()
  search.autofocus=!matchMedia('(max-width:760px)').matches
  $('[data-close]',command).autofocus=!search.autofocus
 }
 if(!box.open)box.showModal()
 box.scrollTop=0
 emit('open:'+box.id)
 emit('modalchange')
}
function deepLink(){
 const id=location.hash.slice(1)
 if(!id||id==='top'||id==='main')return
 if(cases.includes(id)||['studio','guide','ask','playground'].includes(id)){
  // A shared link opens its panel once. Closing it returns to an ordinary page.
  history.replaceState(null,'',location.pathname+location.search)
  open(id)
 }else if(document.getElementById(id)?.tagName==='DETAILS')open(id)
}
window.addEventListener('hashchange',deepLink)
for(const panel of $$('dialog')){
 panel.addEventListener('close',()=>emit('modalchange'))
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return
  const b=panel.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()
 })
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('button, a')
 if(!button||e.defaultPrevented)return
 const d=button.dataset
 if(d.open||d.case){
   if(button.tagName==='A'&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return
   e.preventDefault()
   open(d.open||d.case)
 }else if('close' in d)button.closest('dialog').close()
 else if(d.view){
   setActive($$('[data-view]'),a=>a===button)
   $('#cases').classList.toggle('as-list',d.view==='list')
 }else if('next' in d)open(cases[(cases.indexOf($('#case').dataset.project)+1)%cases.length])
 else if(d.copy){
   const address=d.copy==='email'
   const value=address?email:location.origin+location.pathname+'#'+$('#case').dataset.project
   try{
    await navigator.clipboard.writeText(value)
    const old=button.innerHTML
    button.innerHTML=icon('check')+(address?'':'<span>Copied</span>')
    button.disabled=true
    setTimeout(()=>{button.innerHTML=old;button.disabled=false},1500)
    if(address)toast('Email copied')
   }catch{
    window.prompt('Copy this '+(address?'email address':'link'),value)
   }
 }else if(button.tagName==='A'&&active()){
    active().close()
 }
})

const choices=[
 ['grid','Selected work','work'],['layers','Experience','experience'],['file','About me','about'],['mail','Get in touch','contact'],
 ['wave','Ask about me','guide'],['studio','Particle studio','studio'],['file','Résumé','resume.html'],
 ['chart','Conversational analytics','agents'],['cloud','Agent release pipeline','pipeline'],['box','Depot scheduling','depot'],
 ['github','GitHub','https://github.com/ykhale'],['linkedin','LinkedIn','https://www.linkedin.com/in/ykhaleel/']
]
function filter(){
 results.replaceChildren()
 const query=search.value.toLowerCase().trim()
 for(const [symbol,label,action] of choices){
  if(!label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g,'')))continue
  const link=action.includes('.')||['work','experience','about','contact'].includes(action)
  const row=document.createElement(link?'a':'button')
  row.innerHTML=icon(symbol)+label
  if(link)row.href=action.includes('.')?action:'#'+action
  else row.dataset.open=action
  results.append(row)
 }
 if(!results.children.length)results.innerHTML='<p>No matching pages. Try “work” or “studio”.</p>'
}
search.oninput=filter
if(/Mac|iPhone|iPad/.test(navigator.platform))$('.shortcut kbd').textContent='⌘ K'
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)){
  e.preventDefault()
  if(command.open)command.close()
  else open('commands')
 }else if(command.open){
  const list=$$('button,a',results),i=list.indexOf(document.activeElement)
  if(e.key==='Enter'&&document.activeElement===search){
   e.preventDefault()
   list[0]?.click()
   return
  }
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   const n=e.key==='ArrowDown'?i+1:i-1
   if(n<0||n>=list.length)search.focus()
   else list[n].focus()
  }
 }
})
deepLink()
