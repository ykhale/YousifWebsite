import {$,$$,toast,listen} from './ui.mjs'
// A quiet, opt-in chord. All oscillators are synthesized locally.
let audio,bus,enabled=false,ducked=false,notes=[],pulse
const pitch=[110,164.81,220,277.18,329.63]
function fade(){
 if(!audio)return
 const playing=enabled&&!document.hidden
 bus.gain.setTargetAtTime(playing?(ducked?.035:.33):0,audio.currentTime,.27)
 clearTimeout(pulse)
 if(playing)audio.resume().catch(()=>{})
 else pulse=setTimeout(()=>audio.suspend(),1400)
}
function play(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)throw Error('Unavailable')
 audio=new Audio()
 bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
 notes=pitch.map((hz,k)=>{
  const tone=audio.createOscillator(),amp=audio.createGain()
  const wave=audio.createOscillator(),depth=audio.createGain()
  tone.frequency.value=hz;wave.frequency.value=.047+k*.016
  depth.gain.value=.026;amp.gain.value=.047
  tone.connect(amp).connect(bus);wave.connect(depth).connect(amp.gain)
  tone.start();wave.start()
  return tone
 })
}
function toggle(){
 try{if(!audio)play()}catch{return toast('Ambient audio isn’t available in this browser.')}
 enabled=!enabled
 $$('[data-sound]').forEach(button=>{
   button.setAttribute('aria-pressed',enabled)
   button.title=(enabled?'Mute':'Enable')+' ambient sound'
   button.setAttribute('aria-label',button.title)
 })
 fade();toast(enabled?'Ambient sound on':'Ambient sound off')
}
$$('[data-sound]').forEach(b=>b.addEventListener('click',toggle))
listen('duck',value=>{ducked=value;fade()})
document.addEventListener('visibilitychange',fade)
listen('chord',index=>{
 if(!audio)return
 const shift=[1,.89,1.19,.75,1.33,1.5][index]
 notes.forEach((tone,i)=>tone.frequency.setTargetAtTime(pitch[i]*shift,audio.currentTime,.25))
})
