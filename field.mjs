// Parametric surfaces, point projection and a two-channel light buffer.
// The same deterministic cloud is used for the live canvas and the PNG export.
const {sin,cos,sqrt,pow,min,max,PI} = Math, TAU=2*PI;
const clamp=(v,lo,hi)=>max(lo,min(hi,v))
export const shapes=['Halo','Helix','Tide','Trefoil','Spiral','Text']
export const palettes=[
 ['Electric',[25,72,255],[46,203,255],[132,62,255]],
 ['Aurora',[16,170,167],[84,253,190],[33,112,255]],
 ['Sunset',[249,54,96],[255,176,66],[162,45,251]],
 ['Ice',[124,153,207],[216,240,255],[151,141,211]]
]
function random(seed=914){
 return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
}
const step=9;
// Project a rasterized glyph mask onto two faces with a soft particle edge.
function lettering(count,mask){
 const rng=random(832),points=new Float32Array(count*step)
 const {xs,ys,depth}=mask
 for(let i=0;i<count;i++){
  const j=i*step, source=Math.floor(rng()*xs.length)
  const rand=()=>rng()-.5, scatter=rng()
  const dust=scatter<.085,r=dust?.36*pow(rng(),2):.008
  const x=xs[source]+(rand()+rand())*r,y=ys[source]+(rand()+rand())*r
  const z=(dust?rand()*3:rng()<.7?Math.sign(rand())*.5:rand())*depth*.6
  const a=x*3-y*4+z
  points[j]=x;points[j+1]=y;points[j+2]=z
  points[j+3]=clamp(-.45*x-.78*y+.38*cos(3*x-y),-1,1)
  points[j+4]=(dust?.31:.145)*(.45+rng())*min(1,depth*4)
  points[j+5]=sin(a)*.3;points[j+6]=cos(a)*.25
  points[j+7]=rand()*2;points[j+8]=rand()*2
 }
 return points
}

export function cloud(index,count,mask){
 if(index===5&&mask)return lettering(count,mask)
 const points=new Float32Array(count*step), rng=random(), rand=()=>rng()-.5;
 const normal=()=>rand()+rand()+rand()+rand()
 for(let i=0;i<count;i++){
  const j=i*step;
  const dust=rng(), strand=rng();
  let u=rng()*TAU, v=rand()*2, a=0,b=0,c=0;
  let energy=.26+.68*rng()**3, hue=0;
  const scatter=dust<.128?.235:dust<.265?.05:strand<.68?.0006:.006;
  if(strand<.68) v=Math.round(v*28)/28
  if(strand<.09){v=Math.round(v*10)/10;energy*=1.4}
  if(index===0){
   const twist=u*1.5+.49*sin(3*u+.6)+.8; const vv=v*sin(u*1.5+.55)
   const r=.795+.07*sin(u*3+.1)+.465*cos(twist)*v+.065*sin(vv*4+u*3)
   a=r*cos(u)
   b=r*sin(u)
   c=.44*cos(u*2+1.1)+.59*sin(twist)*v+.12*cos(3*u-3*vv)
   hue=.2-.8*sin(u+.55)+.22*sin(3*u+vv*5)
   energy*=.64+.29*sin(u*4+vv*2.4)+.14*cos(u*6-vv*4)
  }else if(index===1){
   const branch=rng()>.5?1:-1;
   const t=rand()*2, theta=t*PI*1.55+.25;
   let r=branch*(.42+.056*normal())
   let ang=theta+.21*v
   if(strand<.22){ang=Math.round(theta*6)/6;r=rand()*.82;energy*=.47}
   const x=1.18*t,y=r*cos(ang)
   a=.8*x+.6*y;b=-.6*x+.8*y;c=r*sin(ang)
   hue=.23+branch*.66+.12*sin(t*8)
   energy*=.9-.8*t**6;
  }else if(index===2){
   const x=u/PI-1, y=v
   a=x*1.29
   b=.32*sin(x*5+y*1.8)+.33*sin(4*x-y*1.2+1.2)+.33*y+.04*cos(y*9+x*3)
   c=.65*y+.29*sin(6*x*y)+.2*cos(x*6)
   energy*=1.25*(1-x**4)
   hue=.28+.8*cos(y*2+x*3)
  }else if(index===3){
   const r=.106+.038*sin(u*6)+.074*(strand-.5)
   const x=sin(u)+2*sin(2*u),y=cos(u)-2*cos(2*u)
   const dx=cos(u)+4*cos(2*u),dy=-sin(u)+4*sin(2*u)
   const n=sqrt(dx*dx+dy*dy)
   a=x*.37+dy/n*r*cos(PI*v);b=y*.37-dx/n*r*cos(PI*v)+.12;c=-sin(3*u)*.48+r*sin(PI*v)
   hue=.08+.85*sin(u*2+v);energy*=.94
  }else{
   const r=pow(rng(),.85),theta=4.6*r+PI*Math.floor(rng()*4)*.5+v*.35
   a=1.25*r*cos(theta);b=1.25*r*sin(theta)*.58;c=r*sin(theta)*.9+normal()*.05
   const tmp=a;a=.89*a+.46*b;b=-.46*tmp+.89*b
   hue=.05+.92*cos(theta-r*4.6)
   energy*=.9*(1-r**5)
  }
  if(dust<.13)energy*=1+5*rng()**6
  if(rng()<.008)energy*=6
  if(index===0 && i%7===0){
   const rad=.94*sqrt(1-v*v)
   a=rad*cos(u);b=rad*sin(u);c=.95*v;energy*=.4;hue=.1-.65*sin(u)
  }
  if(index===0) v*=sin(u*1.5+.55)
  if(index===0 && strand<.105 && dust>.35){
   const band=Math.round(v*4)/4
   const r=1.13+.14*band
   const x=r*cos(u),y=r*sin(u)
   a=.76*x+.35*y;b=-.46*x+.82*y;c=.7*y
   energy*=.54;hue=0
  }
  const s=scatter*(.3+rng()**3*1.8)
  points[j]=a+normal()*s;points[j+1]=b+normal()*s;points[j+2]=c+normal()*s
  points[j+3]=clamp(hue,-1,1)
  points[j+4]=energy
  points[j+5]=sin(u*3+v*2);points[j+6]=cos(u*3+v*2)
  points[j+7]=rand()*2;points[j+8]=rand()*2;
 }
 return points
}

export class Raster{
 constructor(size,color=0){
  this.size=size
  this.energy=new Float32Array(size*size)
  this.tone=new Float32Array(size*size)
  this.rgb=new Uint32Array(size*size)
  this.setPalette(color)
 }
 setPalette(n){
  const [,main,cool,warm]=palettes[n];
  const lut=this.lut=new Uint32Array(256*65)
  for(let i=0;i<65;i++){
   const u=(i-32)/32, tint=u<0?warm:cool;
   const mix=main.map((v,k)=>v+(tint[k]-v)*Math.abs(u))
   for(let j=0;j<256;j++){
    const t=j/50, powT=pow(t,1.8)
    const C=mix.map((x,k)=>clamp(Math.round(x*(1-Math.exp(-t*1.52))+(259-x)*(1-Math.exp(-powT*.108))),0,255))
    lut[i*256+j]=0xff000000|C[2]<<16|C[1]<<8|C[0]
   }
  }
 }
 frame(A,B,morph,time,rx,ry,spin,dispersion=0,boost=1){
  const n=this.size,e=this.energy,h=this.tone,rgb=this.rgb,lut=this.lut
  e.fill(0);h.fill(0);
  const cy=cos(ry),sy=sin(ry),cx=cos(rx),sx=sin(rx),cz=cos(spin),sz=sin(spin);
  const sh=sin(time*1.07),ch=cos(time*1.07)
  const m=morph,inv=1-m, surge=m*(1-m)*1.36+dispersion
  const scale=.338*n,offset=n*.5, light=1.9*pow(n/840,1.36)*pow(110000*step/A.length,.7)*boost
  for(let j=0;j<A.length;j+=step){
   let x=A[j],y=A[j+1],z=A[j+2],color=A[j+3],q=A[j+4];
   if(m>0){
    x=x*inv+B[j]*m;y=y*inv+B[j+1]*m;z=z*inv+B[j+2]*m
    color=color*inv+B[j+3]*m;q=q*inv+B[j+4]*m
   }
   const w=sh*A[j+5]+ch*A[j+6],w2=ch*A[j+5]-sh*A[j+6]
   const drift=surge*(.42+.56*A[j+6])
   x+=w*.05+drift*A[j+7];y+=w2*.065+drift*A[j+8];z+=w*.12
   const x1=cy*x+sy*z,z1=cy*z-sy*x
   const y1=cx*y-sx*z1,Z=cx*z1+sx*y
   const sc=scale/(1-.145*Z)
   const X=offset+(cz*x1-sz*y1)*sc,Y=offset+(sz*x1+cz*y1)*sc
   const a=X|0,b=Y|0
   if(a<=1||b<=1||a>=n-2||b>=n-2) continue
   const p=a+b*n,fx=X-a,fy=Y-b
   const l=q*light*max(.14,.78+.56*Z+.19*w2)
   const r0=l*(1-fy),r1=l*fy,m0=r0*(1-fx),m1=r0*fx,m2=r1*(1-fx),m3=r1*fx
   e[p]+=m0;e[p+1]+=m1;e[p+n]+=m2;e[p+n+1]+=m3
   h[p]+=m0*color;h[p+1]+=m1*color;h[p+n]+=m2*color;h[p+n+1]+=m3*color
  }
  for(let i=0;i<e.length;i++){
   const l=e[i]
   rgb[i]=l<.011?0xff000000:lut[(((32.5+32*h[i]/l)|0)<<8)+min(255,(l*50)|0)]
  }
  return rgb
 }
}
