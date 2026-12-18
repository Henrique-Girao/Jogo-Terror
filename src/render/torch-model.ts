import * as T from 'three'
import type { Vec } from '../world/plan'

// The prop is modelled in centimetres, starting at the glass and working
// back towards the viewer. Bake the shaped parts into a single draw.
type Profile=[z:number,radius:number,shade?:number]
type Section=[x:number,y:number,z:number,width:number,height:number,shade?:number]
type Finish=[colour:number,polish:number]
const tau=2*Math.PI
const point=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

export function torchModel(){
 const points:number[]=[],colours:number[]=[],indices:number[]=[]
 function vertex(p:T.Vector3,finish:Finish,shade=1){
  points.push(p.x,p.y,p.z)
  const [c,gloss]=finish
  colours.push((c>>16)/255*shade,((c>>8)&255)/255*shade,(c&255)/255*shade,gloss)
 }
 // Rings rotate CCW around the local Z axis, including the rounded pads
 // of Henry's fingers. Split rings where the metal surface has a hard edge.
 function connect(offset:number,count:number){
  for(let j=0;j<count;j++){
   const a=offset+j,b=offset+((j+1)%count)
   indices.push(a,b,a+count,b,b+count,a+count)
  }
 }
 function barrel(finish:Finish,profile:Profile[],n=40,ribs=0){
  for(const [i,[z,r,shade=1]] of profile.entries()){
   const here=points.length/3
   for(let j=0;j<n;j++){
    const t=tau*j/n
    const a=j%2?r:r-ribs
    vertex(point(Math.cos(t)*a,Math.sin(t)*a,z),finish,shade*(j%2||!ribs?1:.61))
   }
   if(i)connect(here-n,n)
  }
 }
 function form(finish:Finish,rings:Section[],axis:Vec=[1,0,0],n=16){
  let u=new T.Vector3(...axis)
  for(const [i,[x,y,z,w,h,shade=1]] of rings.entries()){
   const here=points.length/3
   const before=rings[Math.max(0,i-1)],after=rings[Math.min(i+1,rings.length-1)]
   const normal=point(after[0]-before[0],after[1]-before[1],after[2]-before[2]).normalize()
   const v=new T.Vector3().crossVectors(normal,u).normalize()
   u=new T.Vector3().crossVectors(v,normal).normalize()
   for(let j=0;j<n;j++){
    const t=tau*j/n
    const p=point(x,y,z).addScaledVector(u,w*Math.cos(t)).addScaledVector(v,h*Math.sin(t))
    vertex(p,finish,shade)
   }
   if(i)connect(here-n,n)
  }
 }
 const body:Finish=[0x383d36,.35],charcoal:Finish=[0x1b2022,.13],brass:Finish=[0xc39858,.69]
 const steel:Finish=[0x8d9290,.84],edge:Finish=[0x575951,.51]
 const handle:Finish=[0x252b29,.24],seal:Finish=[0x10100f,.03]
 barrel(seal,[[0,.001],[0,3.5],[.22,3.88],[2.6,3.98],[3,3.75],[5.6,2],[22.9,1.8],[23.4,.001]],32)
 // Thick rubber armour, two fine brass bands and the knurled focus collar.
 barrel(charcoal,[[-.2,3.58],[-.2,3.99],[.03,4.19],[.18,4.24],[.36,4.24],[.49,4.13],[.53,4.02,.67],[1.17,4.01],[1.19,3.9]],48)
 barrel(edge,[[.435,4.11,.7],[.53,4.14],[.588,4.086],[.61,4,.5]],48)
 barrel(brass,[[.63,4,.5],[.675,4.058],[.97,4.05],[1.03,4.02],[1.06,3.97,.58]],48)
 barrel(charcoal,[[1.09,4],[1.18,4.12],[1.37,4.13],[1.46,4,.52],[2.76,4,.73],[2.85,4.07],[3.07,4.05],[3.19,3.95,.65]],48)
 barrel(body,[[1.38,3.99,.46],[1.46,4.13],[2.71,4.13],[2.79,3.98,.44]],120,.18)
 barrel(seal,[[3.05,3.92],[3.21,3.97],[3.36,3.91],[3.39,3.69]],48)
 barrel(body,[[3.23,3.72,.47],[3.37,3.87],[3.61,3.85],[3.83,3.71],[4.87,2.55],[5.31,2.20],[5.72,2.12],[6.86,2.12],[7.09,1.95,.42]],48)
 barrel(brass,[[3.73,3.72,.68],[3.78,3.83],[3.9,3.69],[3.96,3.56,.45]],48)
 for(let z=0;z<3;z++){
  const base=5.54+z*.39
  barrel(charcoal,[[base,2.07,.74],[base+.06,2.22],[base+.145,2.26],[base+.215,2.13,.58]],36)
 }
 barrel(steel,[[6.78,2.01,.62],[6.84,2.15],[7.07,2.15],[7.14,1.97,.62]])
 barrel(handle,[[6.92,1.8,.66],[7.09,1.935],[7.19,2.01],[10.32,2.01],[10.43,1.92,.57],[22.52,1.92],[22.96,1.78]],36)
 barrel(handle,[[10.32,1.89],[10.46,2.011,.64],[21.95,2.011],[22.09,1.9]],88,.108)
 barrel(charcoal,[[22,1.84],[22.19,2],[22.39,2],[22.52,1.97],[23.86,2.03],[24.08,1.84],[24.17,.001,.6]],36)
 form(seal,[[0,1.86,7.18,.08,.13],[0,1.86,7.38,.66,.32],[0,1.86,8.1,.94,.42],[0,1.86,9.38,.94,.4],[0,1.86,9.96,.55,.3],[0,1.86,10.16,.05,.079]])
 form([0x944227,.32],[[0,2.12,7.7,.09,.1],[0,2.17,7.91,.58,.27],[0,2.17,8.64,.58,.23],[0,2,9,.08,.04]])
 for(let i=0;i<4;i++){
  const z=7.92+i*.18
  form([0xb35e35,.2],[[-.5,2.3,z,.04,.04],[0,2.45,z,.066,.076],[.5,2.3,z,.04,.04]],[0,1,0],6)
 }

 // Right hand. The thumb crosses the switch, with the other four fingers
 // closing under the tube. The knuckle pads join the heel above the cuff.
 const skin:Finish=[0xce8965,-.17],palm:Finish=[0xc47a5a,-.135]
 form(skin,[
  [2.48,-.93,10.08,.34,.47,.67],[2.65,-.88,10.42,1.02,1.41,.86],
  [2.87,-.5,11.13,1.47,2.19],[2.95,-.41,12.35,1.71,2.46,1.02],
  [2.93,-.47,14.64,1.96,2.72],[2.68,-.65,16.76,2.16,2.83,.94],
  [2.28,-1.17,18.46,2.5,2.76,.92],[2.51,-1.75,19.93,2.69,2.61],
  [3.38,-2.43,21.68,3.15,2.64,.95],[4.14,-3,23.17,3.31,2.68,.57]
 ],[1,0,0],20)
 for(let i=0;i<4;i++){
  const z=11.31+i*1.94
  const r=[1,.99,.945,.82][i],bend=[-.26,-.09,.07,.35][i]
  const curve:Section[]=[
   [3.17,.02,z,.62,.68,.72],[3.35,-.9,z-.14,1.06,1.13,1.045],
   [2.65,-2.31,z-.21,1.1,1.02,.91],[1.55,-2.84,z-.13,1,.931,.77],
   [.38,-2.88,z,.92,.93],[-.82,-2.86,z+bend*.24,1,.99,1.01],
   [-1.86,-2.21,z+bend*.49,.96,.91],[-2.51,-1.49,z+bend*.67,1,.91,.92],
   [-2.69,-.81,z+bend*.79,.96,.867,.99],[-2.805,-.476,z+bend*.85,.95,.83,.86],
   [-2.813,-.39,z+bend*.87,.94,.736,.755],[-2.78,-.27,z+bend*.89,.91,.79,.87],
   [-2.694,.31-i*.095,z+bend,.875,.777,.96],
   [-2.36,1.22-i*.16,z+bend,.81,.661,.98],[-2.13,1.55-i*.17,z+bend,.57,.475,.78],
   [-1.99,1.69-i*.17,z+bend,.115,.06,.66]]
  form(palm,curve.map(([x,y,z,w,h,k])=>[x,y,z,w*r,h*r,k]),[0,0,1],14)
  const t=z+bend,d=i*.14,side=(1-r)*.68
  form([0xd0987c,-.34],[
   [-3.52+side,.14-d,t-.08,.17,.04,.84],[-3.44+side,.32-d,t,.51*r,.07,.94],
   [-3.29+side,.68-d,t,.537*r,.095],[-3.127+side,1.1-d,t,.51*r,.107],
   [-3.045+side,1.214-d,t,.478*r,.131,1.05],[-2.974+side,1.344-d,t,.43*r,.097,1.18],
   [-2.879+side,1.39-d,t,.28*r,.027,1.06]
  ],[0,0,1],12)
 }
 form(skin,[
  [2.61,-.68,18.73,1.39,1.13,.77],[2.23,.9,17.04,2.08,1.53,.95],
  [1.75,1.92,15.33,1.81,1.26],[1.25,2.34,14.22,1.48,1.12,1.04],
  [.83,2.61,13.34,1.21,.96,.94],[.53,2.83,12.21,1.12,.973,1.02],
  [.31,2.92,11.68,1.119,.98,1.07],[.21,2.92,11.45,1.09,.95,.95],
  [.15,2.91,11.36,1.087,.91,.96],[.06,2.86,11.13,1.06,.93],
  [-.18,2.79,10.42,1,.86,1.044],[-.37,2.69,9.47,.97,.79,1.08],
  [-.44,2.62,9.04,.82,.71,1.045],[-.5,2.54,8.8,.61,.56,.95],
  [-.55,2.48,8.67,.32,.33,.91],[-.56,2.47,8.57,.052,.06,.83]
 ],[1,0,0],20)
 // The slightly pitched nail wraps around the distal phalanx.
 form([0xe0aa91,-.47],[
  [.035,3.67,10.84,.22,.035,.75],[-.05,3.64,10.71,.57,.064,.96],
  [-.14,3.565,10.44,.72,.134],[-.32,3.474,9.66,.72,.155],
  [-.385,3.46,9.4,.697,.16,1.04],[-.406,3.43,9.27,.68,.14,1.11],
  [-.449,3.35,9.17,.49,.09,1.11],[-.47,3.3,9.11,.154,.02,.97]
 ],[1,0,0],16)
 form([0x39443f,.03],[
  [3.31,-2.79,21.27,3.28,2.8,.38],[3.58,-2.85,21.48,3.75,3.34],
  [3.72,-2.93,21.59,3.93,3.43,1.14],[4.17,-3.36,22.21,3.98,3.43],
  [5.73,-4.48,24.39,4.14,3.52],[5.91,-4.6,24.73,4.14,3.6,.61],
  [6.28,-4.9,25.12,4.56,4.13,1.09],[8.6,-6,29.9,4.78,4.88]
 ])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('finish',new T.Float32BufferAttribute(colours,4))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}
