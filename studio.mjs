import {$,$$,icon,setActive,emit,listen,reduced,toast} from './ui.mjs'
import {shapes,palettes} from './field.mjs'
import {projector} from './render.mjs'

const canvas=$('#sculpture'),stage=$('#stage'),studio=$('#studio'),hero=$('.hero')
const src=document.createElement('canvas'),blur=document.createElement('canvas')
const tiny=matchMedia('(max-width: 760px)').matches
const size=tiny?640:864,count=tiny?75000:130000
const ctx=canvas.getContext('2d',{alpha:false})
canvas.width=canvas.height=size
const art={shape:0,from:0,palette:0,speed:1,spread:0,paused:reduced.matches,format:tiny?'tall':'wide'}
let clock=1.3,tween=1,started=0,rotationX=0,rotationY=0,hoverX=0,hoverY=0,rx=0,ry=0,grab
let exporting=false,visible=true,dirty=true,worker,inFlight=false,buffer,sync,raf,last=0
let mask,maskChanged=false,wordTimer
const animating=()=>!exporting&&!document.hidden && (studio.open || (visible&&!$('dialog[open]')))
const rand=(seed=1)=>()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)

function stars(context,w,h,density=1){
 const r=rand(217)
 for(let i=0;i<w*h/660;i++){
   const x=r()*w, y=r()*h, a=r(),rad=(.35+.88*a**6)*density
   context.fillStyle='rgba(160,192,255,'+(.1+a*.58)*(.24+.76*x/w)+')'
   context.beginPath();context.arc(x,y,rad,0,2*Math.PI);context.fill()
   if(a>.985){
    const f=rad*3.3,g=context.createRadialGradient(x,y,0,x,y,f)
    g.addColorStop(0,'#729fff40');g.addColorStop(1,'#345cfa00')
    context.fillStyle=g;context.fillRect(x-f,y-f,f*2,f*2)
   }
 }
}
function sky(){
 const layer=$('#stars'),s=Math.min(2,devicePixelRatio||1),w=layer.clientWidth,h=layer.clientHeight
 layer.width=w*s;layer.height=h*s
 const c=layer.getContext('2d')
 c.scale(s,s);stars(c,w,h)
}
new ResizeObserver(sky).observe(hero)
sky()

// Draw an additive, two-scale bloom pass from the exact point buffer.
function compose(dest,arr,n,x=0,y=0,side=n){
 const ink=art.shape===5
 const d=Math.round(n/5)
 if(src.width!==n||src.height!==n){src.width=src.height=n;blur.width=blur.height=d}
 const c=src.getContext('2d',{alpha:false}),b=blur.getContext('2d',{alpha:false})
 c.putImageData(new ImageData(new Uint8ClampedArray(arr),n,n),0,0)
 dest.save();dest.drawImage(src,x,y,side,side)
 b.imageSmoothingQuality='medium'
 b.drawImage(src,0,0,d,d)
 dest.globalCompositeOperation='lighter'
 // All filters run on downsampled buffers, including on high-DPI screens.
 const brightness='filter' in b
 b.filter='blur('+Math.max(1,d*.007)+'px)'
 b.drawImage(blur,0,0);dest.globalAlpha=ink?.46:1;dest.drawImage(blur,x,y,side,side)
 dest.globalAlpha=ink?.21:brightness?.54:.24;dest.drawImage(blur,x,y,side,side)
 b.filter='blur('+Math.max(2,d*.031)+'px)'
 b.drawImage(blur,0,0);b.filter='none'
 dest.globalAlpha=ink?.26:.85
 if(brightness)for(let i=0;i<3;i++)dest.drawImage(blur,x,y,side,side)
 dest.restore()
}
function local(){
 worker?.terminate();worker=null
 maskChanged=!!mask;sync=projector(size,count);inFlight=false;request()
}
try{
 worker=new Worker(new URL('./render.mjs',import.meta.url),{type:'module'})
 worker.onerror=local
 worker.onmessage=event=>{
   inFlight=false;buffer=event.data
   compose(ctx,buffer,size)
   if(dirty||!art.paused||tween<1)schedule()
 }
}catch{local()}

// Text is rasterized on-device, never sent to a service.
const word=$('#initials')
function drawWord(){
 const text=word.value.trim()||'YK'
 const w=840,h=320,bitmap=document.createElement('canvas')
 bitmap.width=w;bitmap.height=h
 const c=bitmap.getContext('2d')
 c.font='740 220px Inter, sans-serif'
 c.letterSpacing='13px';c.textAlign='center';c.textBaseline='middle'
 c.fillText(text,w/2,h/2,w-50)
 const pixels=c.getImageData(0,0,w,h).data
 const xs=[],ys=[]
 let left=w,right=0,top=h,bottom=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(pixels[(x+y*w)*4+3]<128)continue
   xs.push(x);ys.push(y)
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 if(!xs.length){
   word.value=''
   return drawWord()
 }
 const scale=Math.min(2.1/(right-left+1),1.55/(bottom-top+1))
 const map=(array,mid)=>Float32Array.from(array,v=>(v-mid)*scale)
 mask={xs:map(xs,(right+left)/2),ys:map(ys,(bottom+top)/2),depth:Math.min(.32,(bottom-top+1)*scale*.29)}
 maskChanged=true
 request()
}
word.addEventListener('input',()=>{
 clearTimeout(wordTimer);wordTimer=setTimeout(drawWord,100)
})
word.addEventListener('keydown',e=>{if(e.key==='Enter')word.blur()})

function pose(){
 if(art.shape===5)return [clock,rotationX+rx-.095,rotationY+ry+.21*Math.sin(clock*.51),0,art.spread*.005,1.4]
 const k=art.shape===0?1:.4
 return [clock,rotationX+rx+k*(.23+.14*Math.sin(clock*.43)),rotationY+ry+k*(-.04+.18*Math.sin(clock*.34-.83)),k*(-.19+.15*Math.sin(clock*.25-1)),art.spread*.005,1]
}
function schedule(){
 if(!raf&&!inFlight&&animating())raf=requestAnimationFrame(frame)
}
function request(){dirty=true;schedule()}
function frame(now){
 raf=0
 if(!animating()||inFlight)return
 const elapsed=Math.max(0,now-last)
 if(!dirty&&elapsed<(tiny?37:29))return schedule()
 const dt=Math.min(.065,elapsed/1000)
 last=now
 if(!art.paused)clock+=dt*art.speed*.62
 if(tween<1)tween=reduced.matches?1:Math.min(1,Math.max(0,(now-started)/840))
 if(tween===1)art.from=art.shape
 rx+=(hoverX-rx)*.1;ry+=(hoverY-ry)*.1
 const mix=tween*tween*(3-2*tween)
 const args={size,count,...art,mix,pose:pose(),buffer,mask:maskChanged?mask:null}
 maskChanged=false
 dirty=false
 if(worker){
  inFlight=true
  worker.postMessage(args,buffer?[buffer]:[])
  buffer=null
 }else{
  compose(ctx,sync(args).buffer,size)
  if(!art.paused||tween<1)schedule()
 }
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request()}).observe(hero)
document.addEventListener('visibilitychange',request)
listen('modalchange',request)
reduced.addEventListener('change',()=>{art.paused=reduced.matches;update()})

const shapesBox=$('#shapes'),colorsBox=$('#palettes'),speed=$('#speed'),spread=$('#spread')
shapesBox.innerHTML=shapes.map((name,i)=>'<button data-shape="'+i+'">'+name+'</button>').join('')
colorsBox.innerHTML=palettes.map(([name,a,b,c],i)=>'<button data-palette="'+i+'" aria-label="'+name+'" title="'+name+'" style="background:linear-gradient(135deg,rgb('+b+'),rgb('+a+'),rgb('+c+'))"></button>').join('')
function update(){
 setActive($$('[data-shape]'),b=>+b.dataset.shape===art.shape)
 setActive($$('[data-palette]'),b=>+b.dataset.palette===art.palette)
 setActive($$('[data-size]'),b=>b.dataset.size===art.format)
 $('#type-setting').hidden=art.shape!==5
 speed.value=art.speed;spread.value=art.spread
 $('output[for=speed]').value=art.speed+'×'
 $('output[for=spread]').value=art.spread+'%'
 const pause=$('[data-pause]')
 pause.innerHTML=icon(art.paused?'play':'pause')
 pause.title=art.paused?'Play motion':'Pause motion'
 pause.setAttribute('aria-label',pause.title)
 canvas.setAttribute('aria-label',shapes[art.shape]+' sculpture. Drag or use arrow keys to rotate. Press Enter to change shape.')
 request()
}
function choose(i){
 if(i!==art.shape){
  art.from=tween<.5?art.from:art.shape
  art.shape=i;tween=art.paused?1:0;started=performance.now()
  if(i===5){rotationX=rotationY=hoverX=hoverY=rx=ry=0;drawWord()}
  emit('chord',i)
 }
 update()
}
function cycle(){choose((art.shape+1)%shapes.length)}
$$('[data-shape]').forEach(btn=>btn.onclick=()=>choose(+btn.dataset.shape))
$$('[data-palette]').forEach(btn=>btn.onclick=()=>{art.palette=+btn.dataset.palette;update()})
$$('[data-size]').forEach(btn=>btn.onclick=()=>{art.format=btn.dataset.size;update()})
speed.oninput=()=>{art.speed=+speed.value;update()}
spread.oninput=()=>{art.spread=+spread.value;update()}
$('[data-pause]').onclick=()=>{art.paused=!art.paused;hoverX=hoverY=rx=ry=0;update()}
$('[data-random]').onclick=()=>{
 art.palette=(art.palette+1+Math.floor(Math.random()*3))%4
 art.spread=Math.round(Math.random()*48)
 art.speed=Math.round(5+Math.random()*18)/10
 rotationX=Math.random()*.9-.45;rotationY=Math.random()*.9-.45
 choose((art.shape+1+Math.floor(Math.random()*4))%5)
}
$('[data-restore]').onclick=()=>{
 word.value="YK";rotationX=rotationY=rx=ry=hoverX=hoverY=0;clock=1.3
 art.speed=1;art.palette=art.spread=0;art.paused=reduced.matches;choose(0)
}
canvas.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();cycle()}
 if(e.key.startsWith('Arrow')){
   e.preventDefault()
   rotationY+=e.key==='ArrowLeft'?-.22:e.key==='ArrowRight'?.22:0
   rotationX+=e.key==='ArrowUp'?-.22:e.key==='ArrowDown'?.22:0
   request()
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 grab={x:e.clientX,y:e.clientY,rx:rotationX,ry:rotationY,moved:false}
})
canvas.addEventListener('pointermove',e=>{
 if(!e.isPrimary)return
 if(grab){
   const dx=e.clientX-grab.x,dy=e.clientY-grab.y
   if(Math.abs(dx)+Math.abs(dy)>4)grab.moved=true
   rotationY=grab.ry+dx*.009;rotationX=grab.rx-dy*.009
   request()
 }else if(!art.paused&&!reduced.matches){
   const b=canvas.getBoundingClientRect()
   hoverX=(.5-(e.clientY-b.top)/b.height)*.48
   hoverY=((e.clientX-b.left)/b.width-.5)*.64
 }
})
canvas.addEventListener('pointerleave',()=>{hoverX=hoverY=0})
canvas.addEventListener('pointerup',e=>{
 if(!e.isPrimary)return
 if(grab&&!grab.moved)cycle()
 grab=null
})
canvas.addEventListener('lostpointercapture',()=>{grab=null})
canvas.addEventListener('click',e=>{if(e.detail===0)cycle()})
listen('open:studio',()=>{$('#viewport').append(stage);request()})
studio.addEventListener('close',()=>{if(!studio.open){$('.art').append(stage);request()}})

$('[data-save]').onclick=async e=>{
 const btn=e.currentTarget
 btn.disabled=true;exporting=true
 const label=btn.innerHTML
 btn.textContent='Rendering…'
 const tall=art.format==='tall',w=tall?1440:2560,h=tall?2560:1440,n=1440
 if(art.shape===5)drawWord()
 const params={...art,from:art.shape,mix:0,pose:pose(),mask}
 await new Promise(resolve=>setTimeout(resolve,50))
 try{
  const image=document.createElement('canvas');image.width=w;image.height=h
  const c=image.getContext('2d')
  c.fillStyle='#06080e';c.fillRect(0,0,w,h);stars(c,w,h,1.35)
  c.globalCompositeOperation='screen'
  const points=projector(n,255000)(params)
  compose(c,points.buffer,n,(w-n)/2,(h-n)/2,n)
  const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'))
  const link=document.createElement('a')
  link.download='Yousif-Khaleel-'+shapes[params.shape]+'-'+params.format+'.png'
  link.href=URL.createObjectURL(blob);link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }catch{toast('Couldn’t save the wallpaper in this browser.')}
 finally{btn.disabled=false;btn.innerHTML=label;exporting=false;request()}
}
update()
