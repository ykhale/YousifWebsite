import {cloud,Raster} from './field.mjs'

// Create clouds only on first use. Keeping two is enough for a transition.
export function projector(size,count){
 const raster=new Raster(size)
 const cache=new Map()
 let glyphs
 const get=n=>{
   if(!cache.has(n))cache.set(n,cloud(n,count,glyphs))
   return cache.get(n)
 }
 let palette=0
 return ({shape,from,mix,palette:next,pose,mask})=>{
   if(mask){glyphs=mask;cache.delete(5)}
   if(next!==palette){palette=next;raster.setPalette(next)}
   for(const key of cache.keys()) if(key!==shape && key!==from)cache.delete(key)
   const a=get(from),b=get(shape)
   return raster.frame(a,b,mix,...pose)
 }
}

if(typeof WorkerGlobalScope!=='undefined' && self instanceof WorkerGlobalScope){
 let project
 self.onmessage=({data})=>{
  if(!project)project=projector(data.size,data.count)
  const pixels=project(data)
  const copy=data.buffer||new ArrayBuffer(pixels.byteLength)
  new Uint32Array(copy).set(pixels)
  self.postMessage(copy,[copy])
 }
}
