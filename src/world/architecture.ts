import {PI,Q,TAU, mat, paint, wood, walnut, coffee, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, type M, type Finish} from './build'
import {levels,stairs,type Room,type Vec} from './plan'
export type Edge='N'|'W'|'E'|'S'
export type Cut={at:number;w:number;kind:'window'|'gap'|'pass'|'portal'|'door'|'exit'|'back';id?:string;bottom?:number;top?:number;hinge?:number;shade?:string;into?:number}
export interface Style {face:M;trim?:M;panel?:M;floor?:M;curtain?:string;ceiling?:M;plain?:boolean}
export const win=(at:number,w=1.56,id?:string,shade?:string,bottom=.77,top=2.53):Cut=>({at,w,id,shade,kind:'window',bottom,top})
export const arch=(at:number,w=1.2):Cut=>({at,w,kind:'portal',top:2.37})
export const passage=(at:number,w=1.18):Cut=>({at,w,kind:'pass'})
export const gap=(at:number,w:number):Cut=>({at,w,kind:'gap'})
export const door=(at:number,id:string,w=1.18,hinge=-1,into=1):Cut=>({at,w,id,kind:'door',hinge,into})
export const exitDoor=(at:number,id:string,w=1.27):Cut=>({at,w,id,kind:'exit'})
export const hallStyle:Style={face:green,trim:walnut,panel:wood}
export const common:Style={face:cream,trim:wood}
export const kitchen:Style={face:mat('#b2b596','plaster',1.25),panel:milk,trim:milk,floor:linoleum}
export const basement:Style={face:brick,trim:oak,floor:stone,ceiling:paint(plank,{color:'#907763'}),plain:true}
export const upstairs:Style={face:floral,trim:milk,floor:paint(plank,{color:'#bf947a'})}
export const bathStyle:Style={face:mat('#bdd0c2','plaster',1.7),trim:milk,panel:mat('#b2d2c6','lino',1.1,.42),floor:mat('#e1f2f5','lino',1.2,.4)}
// All wall helpers face into the room, from a common centreline.
function wallPatch(x:number,y:number,w:number,h:number,style:Style,base=true){
 if(w<.001||h<.001)return
 const m=style.trim??walnut
 const top=y+h*.5,bot=y-h*.5,c=style.panel&&bot<.82?.82:0
 solid(x,y,0,w,h,.126)
 // The .06 m gap between opposing faces accommodates the door stop.
 detail(21,()=>panel(paint(style.face,{offset:[x*.407,bot*.473]}),x,y,.06,w,h))
 if(base&&!style.plain){
   if(c>0&&top>.85){
    detail(19,()=>panel(style.panel!,x,.439,.071,w,.878))
    if((style.panel as Finish).map!=='lino'){
     const n=Math.max(1,Math.round(w/.62))
     for(let i=1;i<n;i++)box(vertical(m),x-w/2+i*w/n,.465,.093,.052,.77,.037)
     box(m,x,.23,.095,w,.052,.035)
    }
    box(m,x,.89,.091,w,.079,.057)
    box(m,x,.94,.106,w,.026,.071)
    box(m,x,.835,.096,w,.024,.048)
   }
   box(m,x,.078,.095,w,.156,.066)
   box(m,x,.168,.102,w,.025,.053)
   box(m,x,.019,.123,w,.036,.041)
 }
}
function trimTop(w:number,h:number,style:Style){
 if(style.plain)return
 const m=style.trim??walnut
 box(m,0,h-.05,.089,w,.1,.054)
 box(m,0,h-.013,.105,w,.035,.099)
 box(m,0,h-.108,.093,w,.027,.075)
}
function casing(w:number,b:number,t:number,m:M,window=false){
 for(const s of [-1,1]){
   box(vertical(m),s*(w/2+.043),(b+t)/2,.083,.088,t-b,.058)
   box(vertical(m),s*(w/2+.086),(b+t)/2,.101,.022,t-b,.046)
   box(vertical(m),s*(w/2+.012),(b+t)/2,.097,.018,t-b,.046)
   if(!window)box(vertical(m),s*(w/2+.046),.113,.108,.104,.226,.063)
   box(vertical(m),s*(w/2+.027),(b+t)/2,.0,.056,t-b,.136)
 }
 box(m,0,t+.05,.069,w+.192,.105,.102)
 box(m,0,t+.105,.096,w+.245,.036,.1)
 box(m,0,t+.016,.086,w+.196,.028,.076)
 if(window){
   box(m,0,b-.04,.063,w+.14,.1,.106)
   box(m,0,b,.095,w+.261,.044,.261)
 }
}
function sash(w:number,h:number,style:Style,id?:string,shade?:string){
 const m=milk
 // Close the reveals right up to the outside pane, including the shallow
 // basement windows. The trim alone leaves a slit when seen at an angle.
 for(const side of [-1,1]){
  box(vertical(m),side*(w/2+.018),h*.5,-.038,.039,h+.006,.168)
  box(m,0,side<0?-.018:h+.018,-.038,w+.065,.039,.168)
 }
 // Outside imagery uses world-space view rays in the material shader.
 panel({color:'#ffffff',map:'yard',unlit:true,noShadow:true},0,h/2,-.109,w+.02,h+.02)
 day(0,h*.5,.09,w*.87,h*.87,w*1.75)
 if(h<1){
   for(const x of [-.42,-.21,0,.21,.42])box(m,w*x,h/2,.018,.025,h,.048)
   box(m,0,h/2,0,w,.025,.053)
   return
 }
 function frame(y:number,z:number){
  const l=h/2
  for(const s of [-1,1]){
   box(m,s*(w/2-.036),y,z,.073,l,.058)
   box(m,0,y+s*(l/2-.029),z,w,.058,.064)
  }
  for(let i=1;i<3;i++)box(m,w*(i/3-.5),y,z,.027,l,.036)
  box(m,0,y,z,w,.028,.041)
 }
 frame(.75*h,-.035)
 function lower(){
  frame(h*.25,.029)
  box(gilt,0,h*.5,.078,.12,.024,.053)
  cyl(bronze,0,h*.5+.025,.081,.026,.024)
  box(bright,.017,h*.5+.036,.084,.073,.017,.025)
  if(id)use(id,0,.25*h,.072,w,.54*h,.16,{kind:'window',radius:2.25})
 }
 if(id)moving(id,0,0,0,'slide',undefined,[0,.53,0],lower)
 else lower()
 if(shade==='blind'){
  box(m,0,h-.014,.144,w+.145,.095,.112)
  for(let i=0;i<12;i++)box(m,0,h-.05-i*.049,.152,w+.022,.016,.076,[.38,0,0])
  for(const s of [-1,1])cyl(cream,s*w*.39,h-.33,.18,.004,.66,.004,6)
  return
 }
 if(shade==='none')return
 const c=shade??style.curtain??'#d7bf92'
 bar(bronze,[-w/2-.29,h+.198,.211],[w/2+.29,h+.198,.211],.021)
 for(const s of [-1,1]){
  const sx=s*(w/2+.17)
  ball(gilt,s*(w/2+.32),h+.198,.211,.057)
  bar(bronze,[sx,h+.18,.076],[sx,h+.198,.211],.021)
  for(let i=0;i<6;i++)ring(gilt,sx-s*i*.084,h+.178,.211,.033,.007,[0,Q,0],8)
  const len=h+.24
  const fn=(u:number,v:number):Vec=>{
    const tie=Math.exp(-((v-.365)**2)*29)
    const x=s*(w/2+.197-u*(.575-.267*tie-.13*v)+.028*Math.sin(v*6))
    const z=.24+(.056-.032*tie)*Math.sin(u*TAU*6+.28*Math.cos(v*8))+.09*(1-v)
    return [x,h+.166-(1-v)*len+.024*Math.cos(u*TAU*3)*(1-v),z]
  }
  fabric(textile(c),30,10,fn)
  wire(gilt,[0,.25,.5,.8,1].map(u=>{const [x,y,z]=fn(u,.365);return [x,y-.037*Math.sin(u*PI),z+.045]}),.018,10)
 }
}
export function raised(m:M,x:number,y:number,z:number,w:number,h:number,b=.032){
 const inner=paint(m,{color:typeof m==='string'?m:'#cdad91'})
 box(paint(m,{color:"#948474"}),x,y,z,w,h,b)
 box(inner,x,y,z+b*.57,w-b*1.7,h-b*1.7,b*.49)
 box(paint(m,{color:"#ebd3ba"}),x,y,z+b*1.21,w-b*3.35,h-b*2.7,b*.5)
}
function leaf(spec:Cut,t:number,trim:M) {
 const w=spec.w-.03,front=spec.kind==='exit',m=front?walnut:trim
 const s=spec.hinge??-1
 function shape(){
  detail(0,()=>box(vertical(m),0,t/2,.0,w,t-.024,.059))
  for(const side of [1,-1]){
   if(front&&side<0)continue
   group(0,0,0,side<0?PI:0,()=>{
    for(const x of [-1,1]){
     for(const [y,h] of [[.48,.641],[1.335,.681],[1.874,.239]])raised(vertical(m),x*w*.21,y,.033,w*.342,h,.022)
    }
    const hx=-s*side*(w*.5-.126)
    box(bronze,hx,.966,.047,.07,.26,.019)
    cyl(gilt,hx,1.012,.066,.047,.032,.047,12,[Q,0,0])
    ball(bright,hx,1.012,.109,.047,.044,.042)
    cyl(black,hx,.892,.061,.011,.024,.011,8,[Q,0,0])
    for(const y of [.27,1.08,1.92])cyl(bronze,s*side*w*.5,y,.039,.015,.145)
   })
  }
  if(front){
   box(bronze,0,.765,.081,.376,.091,.05)
   box(gilt,0,.774,.113,.34,.057,.016)
   cyl(gilt,0,1.578,.077,.021,.058,.021,10,[Q,0,0])
  }
  solid(0,t/2,0,w,t-.013,.073)
  use(spec.id!,0,t/2,0,w,t,.156,{kind:front?'story':'door',radius:2.2})
 }
 if(front){
  // Exterior stop behind the latch and hinge clearances.
  box(coffee,0,t/2,-.087,w+.122,t+.074,.041)
  shape()
 }
 else moving(spec.id!,s*w*.5,0,0,'hinge',-s*(spec.into??1)*1.627,undefined,shape)
}
function wall(width:number,h:number,cuts:Cut[],style:Style){
 let edge=-width/2
 for(const cut of cuts.sort((a,b)=>a.at-b.at)){
  const {at,w,kind,id}=cut,b=cut.bottom??0,t=cut.top??2.1
  if(at-w/2<edge-.01||at+w/2>width/2+.01)throw Error('Opening outside wall '+JSON.stringify(cut)+' '+width)
  wallPatch((edge+at-w/2)/2,h/2,at-w/2-edge,h,style)
  group(at,0,0,0,()=>{
   if(kind==='gap')return
   wallPatch(0,t+(h-t)/2,w,h-t,style,false)
   if(b)wallPatch(0,b/2,w,b,style)
   const m=style.trim??walnut
   casing(w,b,t,kind==='window'?milk:m,kind==='window')
   if(kind==='window'){
    solid(0,(t+b)/2,0,w,t-b,.12)
    group(0,b,0,0,()=>sash(w,t-b,style,id,cut.shade))
   } else {
    box(m,0,.009,0,w,.022,.225)
    if(kind==='door'||kind==='exit')leaf(cut,t,m)
   }
  })
  edge=at+w/2
 }
 wallPatch((edge+width/2)/2,h/2,width/2-edge,h,style)
 trimTop(width,h,style)
}
export function divider(x1:number,z1:number,x2:number,z2:number,cuts:Cut[],style:Style,h=2.94) {
 const w=Math.hypot(x2-x1,z2-z1)
 const angle=Math.atan2(z1-z2,x2-x1)
 const transform=(v:Cut):Cut=>({...v,at:v.at-(x1===x2?(z1+z2)/2:(x1+x2)/2)})
 group((x1+x2)/2,0,(z1+z2)/2,angle,()=>wall(w,h,cuts.map(transform),style))
}
type Hole={x:number;z:number;w:number;d:number}
export const stairsHole=(i:number):Hole=>({x:stairs[i].x,z:1.4,w:1.55,d:4.8})
export function surface(x1:number,z1:number,x2:number,z2:number,y:number,up:boolean,m:M,holes:Hole[]=[],d=30) {
 const parts=[[x1,z1,x2,z2]]
 for(const {x,z,w,d} of holes){
  const i=parts.findIndex(([a,b,c,e])=>a<=x-w/2+.001&&b<=z-d/2+.001&&c>=x+w/2-.001&&e>=z+d/2-.001)
  if(i<0)throw Error('Overlapping stairwells')
  const [a,b,c,e]=parts.splice(i,1)[0]
  parts.push([a,b,x-w/2,e],[x+w/2,b,c,e],[x-w/2,b,x+w/2,z-d/2],[x-w/2,z+d/2,x+w/2,e])
 }
 for(const [a,b,c,e] of parts){
  if(c-a<.01||e-b<.01)continue
  const size=(m as Finish).scale,span=typeof size==='number'?size:1
  detail(d,()=>panel(paint(m,{offset:[a/span,b/span]}),(c+a)/2,y,(e+b)/2,c-a,e-b,[up?-Q:Q,0,0]))
 }
}
export function room(name:Room,f:number,bounds:[number,number,number,number],style:Style,edges:Partial<Record<Edge,Cut[]|false>>,low:Hole[]=[],high:Hole[]=[],highY?:number){
 const [x1,z1,x2,z2]=bounds,w=x2-x1,d=z2-z1,x=(x2+x1)/2,z=(z2+z1)/2,h=highY??(f===0?2.69:2.94)
 setRoom(name,f,...bounds)
 surface(x1,z1,x2,z2,0,true,style.floor??plank,low,f===0?20:30)
 if(f!==3)surface(x1,z1,x2,z2,h,false,style.ceiling??ceiling,high,15)
 for(const dir of ['N','S','E','W'] as const){
  const array=edges[dir]
  if(array===false)continue
  const along=dir==='N'||dir==='S',sign=(dir==='N'||dir==='E')?1:-1
  const cuts=(array??[]).map(c=>({...c,at:sign*(c.at-(along?x:z))}))
  section(dir,()=>group(along?x:dir==='W'?x1:x2,0,along?dir==='N'?z1:z2:z,({N:0,E:-Q,W:Q,S:PI})[dir],()=>wall(along?w:d,h,cuts,style)))
 }
}
export function newel(x:number,y:number,z:number,m:M=walnut){
 box(vertical(m),x,y+.461,z,.132,.922,.132)
 for(const a of [.122,.792,.948]){
  box(m,x,y+a,z,.181,.079,.181)
  box(m,x,y+a+.054,z,.162,.03,.162)
 }
 box(m,x,y+.991,z,.209,.034,.209)
 spindle(m,x,y+1.006,z,[[.071,0],[.047,.047],[.077,.083],[.08,.118],[.056,.154],[0,.172]])
}
function baluster(x:number,y:number,z:number,h:number){
 spindle(wood,x,y,z,[[.032,0],[.032,.114],[.022,.133],[.029,.158],[.022,.216],[.015,.275],[.018,.35],[.031,.424],[.03,.453],[.021,.49],[.026,.507],[.018,.525],[.021,h-.088],[.032,h-.055],[.032,h]],8)
}
function rail(x:number,z:number,z2:number,y:number,y2:number,h=.914){
 const d=Math.hypot(z-z2,y-y2),r=-Math.atan2(y-y2,z-z2)
 for(const [alt,w,t] of [[0,.102,.068],[.039,.075,.026],[-.037,.079,.037]]){
  box(vertical(walnut),x,(y+y2)/2+h+alt,(z+z2)/2,w,t,d,[r,0,0])
 }
}
export function buildStairs(i:number){
 const {x,base,top,near,far,width}=stairs[i],h=top-base,span=near-far
 const n=i===0?16:18,dy=h/n,dz=span/n,sgn=i===2?-1:1
 const bx=x-sgn*(width/2-.08),r=Math.atan2(h,span)
 box(wood,x+sgn*(width/2-.009),h-.078,1.4,.102,.192,4.823)
 const m=i===0?oak:walnut
 for(let j=0;j<n;j++){
  const z=near-j*dz,l=dy*(j+1)
  box(m,x,l-dy/2-.034,z-.015,width,dy,.033)
  detail(17,()=>panel(m,x,l-dy/2-.014,z+.002,width,dy-.023))
  detail(22,()=>panel(wood,x,l,z-dz/2,width,dz+.013,[-Q,0,0]))
  box(m,x,l-.025,z-.5*dz,width,.045,dz+.054)
  box(m,x,l-.027,z+.022,width+.009,.035,.018)
  if(i===1){
   const carpet=paint(rug,{scale:[1,1.87],offset:[0,j*.22]})
   detail(24,()=>{
    panel(carpet,x,l+.003,z-dz/2+.015,1,dz+.03,[-Q,0,0])
    panel(paint(carpet,{offset:[0,j*.22+.14]}),x,l-dy/2,z+.034,1,dy+.005)
   })
   bar(gilt,[x-.527,l-dy+.022,z+.048],[x+.527,l-dy+.022,z+.048],.012)
   for(const side of [-1,1])ball(bright,x+side*.523,l-dy+.022,z+.048,.021)
  }
  if(j>0)baluster(bx,l,z-dz*.4,.86)
 }
 const len=Math.hypot(h,span)
 box(vertical(m),x,h*.5-.097,1.4,width,.108,len,[r,0,0])
 for(const s of [-1,1])box(vertical(m),x+s*(width/2-.042),h*.5-.026,1.4,.092,.212,len,[r,0,0])
 newel(bx,0,near+.025)
 newel(bx,h,far)
 rail(bx,near,far,.04,h+.04)
 // Upper guard and skirt around the stairwell.
 if(i!==0){
 rail(bx,near,far,h,h)
 newel(bx,h,near)
 for(let j=1;j<21;j++)baluster(bx,h,near-span*j/21,.9)
 group(x,h,near,Q,()=>{
  rail(0,width/2,-width/2,0,0)
  for(let j=1;j<7;j++)baluster(0,0,width*(.5-j/7),.9)
 })
 }
 if(i!==0){
  box(vertical(m),bx,h/2-.036,1.4,.117,.124,len,[r,0,0])
  if(i>=1){
   for(let j=0;j<18;j++){
    const val=h*(j+.55)/18
    box(vertical(walnut),bx,val*.5,near-(j+.5)*span/18,.126,val,dz)
   }
  }
 }
 if(i===0){
 box(vertical(wood),bx,h/2,1.4,.09,h,span)
 block(vertical(oak),x+width/2-.027,h/2,1.409,.091,h,span)
 }
 box(m,bx,h-.058,1.4,.19,.156,span)
 box(m,x,h-.08,near,width+.04,.18,.092)
 box(m,x,h-.076,far,width+.04,.18,.078)
 // The finish flooring is 16 cm above the ceiling surface downstairs.
 box(vertical(m),x+sgn*(width/2+.006),h-.079,1.4,.052,.164,span+.028)
 solid(bx,h*.5+.49,1.4,.122,h+1.12,span+.122)
 if(i!==0)solid(x,h+.464,near,width,.978,.115)
 if(i===2)solid(x,.67,far,width,1.34,.103)
}
export function fixture(x:number,z:number,drop=.32,l=3,y=2.94,style:'glass'|'pendant'|'bare'='glass',id?:string) {
 group(x,y,z,0,()=>{
  cyl(black,0,-.036,0,.117,.066,.113)
  cyl(bronze,0,-.058,0,.123,.021)
  cyl(bronze,0,-drop*.5,0,.013,drop)
  cyl(gilt,0,-drop+.045,0,.06,.098,.034)
  if(style==='glass'){
    spindle(bronze,0,-drop,0,[[.058,.06],[.126,.02],[.203,-.01],[.234,-.057],[.233,-.079],[.215,-.09]],18)
    ball(emissive('#fff1c7',1.26),0,-drop-.097,0,.217,.124,.217,18)
    cyl(gilt,0,-drop-.228,0,.02,.043,.056)
  } else if(style==='pendant'){
    spindle(paint('#657e68',{two:true}),0,-drop,0,[[.307,-.15],[.31,-.134],[.28,-.118],[.123,-.01],[.089,.043],[0,.054]],20)
    ring(gilt,0,-drop-.151,0,.30,.013,[-Q,0,0],24)
    ball(emissive('#fff1c6',1.39),0,-drop-.135,0,.096,.107,.096)
  } else {
   ball(id?emissive('#dfd7b7',.02):emissive('#fff1cc',1.5),0,-drop-.092,0,.071,.094,.071)
  }
  if(l>0)light(0,-drop-.24,0,l,.18,id)
  if(id)use(id,0,-drop-.048,0,.45,.6,.45,{radius:4.3})
 })
}
export function wallSwitch(x:number,z:number,yaw:number,id:string){
 group(x,1.251,z,yaw,()=>{
  box(porcelain,0,0,.084,.087,.133,.026)
  for(const y of [-.05,.05])cyl(steel,0,y,.102,.004,.008,.004,6,[Q,0,0])
  box(bronze,0,0,.101,.026,.047,.017)
  moving(id,0,0,.115,'special',[-.72,0,0],undefined,()=>{
   box(milk,0,.006,.123,.013,.018,.04,[-.28,0,0])
  })
  use(id,0,0,.105,.205,.259,.106,{kind:'switch'})
 })
}
