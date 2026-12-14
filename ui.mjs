export const $=(sel,ctx=document)=>ctx.querySelector(sel)
export const $$=(sel,ctx=document)=>[...ctx.querySelectorAll(sel)]
export const icon=name=>'<svg class="icon" aria-hidden="true"><use href="glyphs.svg#'+name+'"/></svg>'
export const setActive=(elements,match)=>elements.forEach(el=>el.setAttribute('aria-pressed',String(match(el))))
export const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const email='hireyousifkhaleel@gmail.com'
let timer
export function toast(message){
 const box=$('.toast')
 box.textContent=message;box.classList.add('visible')
 clearTimeout(timer)
 timer=setTimeout(()=>box.classList.remove('visible'),2900)
}
export const fmt=n=>n.toLocaleString('en-US')
export function emit(name,detail){document.dispatchEvent(new CustomEvent(name,{detail}))}
export function listen(name,fn){document.addEventListener(name,event=>fn(event.detail))}
