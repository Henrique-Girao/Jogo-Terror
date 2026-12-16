import * as T from 'three'
import {getImage} from '../assets'
import type {Vec} from '../world/plan'
const {clamp}=T.MathUtils

type Ring=[number,number,number,number?,number?] // elevation, radii, offset, fold
const tau=Math.PI*2
const primitive=new T.SphereGeometry(1,13,9)
const polar=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const mat=(color:string|number,extra:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({color,roughness:.92,...extra})
function child(parent:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function add(parent:T.Object3D,geom:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
 const object=new T.Mesh(geom,m)
 parent.add(object);object.position.set(x,y,z)
 return object
}
function ball(parent:T.Object3D,m:T.Material,pos:Vec,a:number,b=a,c=a){
 const mesh=add(parent,primitive,m,...pos)
 mesh.scale.set(a,b,c)
 return mesh
}
function tube(parent:T.Object3D,m:T.Material,from:Vec,to:Vec,r1:number,r2=r1,count=8){
 const a=new T.Vector3(...from),b=new T.Vector3(...to)
 const node=add(parent,new T.CylinderGeometry(r2,r1,a.distanceTo(b),count),m)
 node.position.lerpVectors(a,b,.5)
 node.quaternion.setFromUnitVectors(polar(0,1,0),b.sub(a).normalize())
 return node
}
function surface(p:number[],uv:number[],idx:number[]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}
function fold(parent:T.Object3D,m:T.Material,rings:Ring[],n=20){
 const p:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let j=0;j<rings.length;j++){
  const [y,a,b,z=0,pleat=0]=rings[j]
  for(let i=0;i<n;i++){
   const angle=i*tau/n
   const dr=pleat*(.5+.5*Math.sin(angle*7+j*.38))
   p.push((a+dr)*Math.sin(angle),y+dr*.79,z+(b+dr)*Math.cos(angle))
   uv.push(i/n,y)
   const here=j*n+i,next=j*n+(i+1)%n
   if(j)idx.push(here-n,next-n,here,next-n,next,here)
  }
 }
 const base=(rings.length-1)*n
 for(let i=1;i<n-1;i++)idx.push(0,i+1,i,base,base+i,base+i+1)
 return add(parent,surface(p,uv,idx),m)
}
function panel(parent:T.Group,m:T.Material,pts:Vec[]){
 const p=pts.flat(),idx:number[]=[]
 for(let i=1;i<pts.length-1;i++)idx.push(0,i,i+1)
 return add(parent,surface(p,p.map(()=>0),idx),m)
}

/** Profile in source-pixel heights; the face is sculpted in depth, with
 independent skull, jaw, recessed orbits, bridge, alae and ears. */
function cranium(parent:T.Group,texture:T.Texture,skin:T.Material){
 const matte=mat(0xf1efe5,{map:texture,roughness:.76})
 const profile=[
  [5,20,12,.018],[24,146,55,.012],[58,215,81,.007],[116,278,100,.004],[192,325,112,0],
  [275,354,116,0],[380,363,115,0],[440,358,111,0],[500,358,104,0],[565,349,105,.003],
  [640,331,102,.007],[718,304,96,.011],[798,280,86,.018],[858,273,80,.022],[930,265,73,.028],
  [998,238,64,.032],[1075,194,59,.037],[1131,138,50,.048],[1185,109,38,.061],[1214,64,24,.071],[1221,17,8,.082]
 ]
 function row(px:number,k:number){
  const j=Math.max(1,profile.findIndex(r=>r[0]>=px))
  const v=profile[j-1],w=profile[j]
  return T.MathUtils.lerp(v[k],w[k],(px-v[0])/(w[0]-v[0]))
 }
 function shape(x:number,h:number,c:number){
  const X=Math.abs(x)
  const dome=(a:number,b:number,w:number,d:number)=>Math.exp(-(((X-a)/w)**2)-((h-b)/d)**2)
  const mult=clamp(c*3,0,1)
  return mult*(.011*dome(152,435,85,61)-.0109*dome(163,520,96,51)+.0093*dome(217,639,103,86)
   -.0059*dome(217,789,68,99)+.032*dome(0,748,57,77)+.019*dome(0,632,39,164)
   +.012*dome(59,756,31,34)-.007*dome(41,775,16,22)+.003*dome(0,845,71,77)
   +.0056*dome(52,928,89,28)+.0052*dome(28,959,85,35)-.0049*dome(4,1016,101,35)+.009*dome(2,1127,103,85))
 }
 const p:number[]=[],uv:number[]=[],jaw:number[]=[],idx:number[]=[]
 const n=88,rows=[1221,1216,1206,1195,...Array.from({length:81},(_,i)=>1182-i*14.6),5]
 const jawAt=rows.findIndex(v=>v<944)
 rows.splice(jawAt,0,945,940)
 for(let j=0;j<rows.length;j++){
  const h=rows[j],w=row(h,1),r=row(h,2)/1000,off=row(h,3)
  for(let i=0;i<n;i++){
   const a=i*tau/n,c=Math.cos(a),x=w*Math.sin(a)
   const mouth=Math.exp(-((x/119)**4))*Math.max(0,c)
   const y=(1022-h)*.000213
   const z=r*c+off+shape(x,h,c)
   p.push(x*.000258,y,z)
   const u=.5+(x*.982)/1254
   const mix=Math.min(1,Math.max(0,-c*3.6))
   uv.push(u+(Math.sign(x)*.168+.5-u)*mix,1-(h+(252-h)*mix)/1254)
   jaw.push(0,-.014*mouth*clamp((h-940)/5,0,1)*clamp((1221-h)/180,0,1),-.002*mouth)
   const k=j*n+i,l=j*n+(i+1)%n
   if(j)idx.push(k-n,l-n,k,l-n,l,k)
  }
 }
 const g=surface(p,uv,idx)
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)]
 const mesh=add(parent,g,matte)
 for(const s of [-1,1]){
  const ear=ball(parent,skin,[s*.086,.078,-.005],.014,.032,.021)
  ear.rotation.z=-s*.23
 }
 return mesh
}

function shadowMap(){
 const data=new Uint8Array(96*96*4)
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){
  const r=Math.hypot(x/48-1,y/48-1)
  data.set([255,255,255,Math.pow(Math.max(0,1-r*r),2.3)*250],(y*96+x)*4)
 }
 const t=new T.DataTexture(data,96,96)
 t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
export class Visitor{
 root=new T.Group()
 body=child(this.root,0,1.01)
 skull=child(this.body,0,.908,.059)
 mouth!:T.Mesh
 focus=new T.Vector3()
 private arms:T.Group[]=[]
 private elbows:T.Group[]=[]
 private legs:T.Group[]=[]
 private knees:T.Group[]=[]
 private palms:T.Group[]=[]
 private key=new T.DirectionalLight(0xffe9d2,1)
 private edge=new T.DirectionalLight(0x98c4e4,.9)
 private ambient=new T.HemisphereLight(0xddd9c9,0xc59c81,.26)
 private shade=mat(0x191b1a)
 private lapel=mat(0x292827,{roughness:.6,side:T.DoubleSide})
 private tunic=mat(0x111217,{side:T.DoubleSide})
 private collar=mat(0xbab49f,{side:T.DoubleSide})
 private skin=mat(0x8b7365)
 private brass=mat(0x847156,{metalness:.43,roughness:.47})
 private tie=mat(0x332527,{side:T.DoubleSide,roughness:.58})
 private time=0
 constructor(private scene:T.Scene){
  scene.add(this.root,this.ambient,this.key,this.edge,this.key.target,this.edge.target)
  this.root.visible=false
  const shadow=new T.MeshBasicMaterial({transparent:true,opacity:.77,color:0x090609,map:shadowMap(),depthWrite:false})
  const s=add(this.root,new T.PlaneGeometry(1.34,2.27),shadow,0,.012,-.34);s.rotation.x=-Math.PI/2
  const black=mat(0x100e0d,{roughness:.44})
  const {body,shade,skin,tunic,collar,lapel,brass}=this
  fold(body,skin,[[.66,.071,.081],[.77,.061,.069,.018],[.897,.048,.055,.042],[.977,.056,.07,.058]])
  fold(body,shade,[[-.378,.213,.152,-.043,.023],[-.351,.211,.149,-.046,.022],[-.092,.184,.138,-.03,.012],[.121,.172,.127,-.007,.008],[.264,.149,.121,0,.01],[.461,.165,.112,.014,.012],[.626,.207,.127,.009,.006],[.699,.221,.099,0,.008],[.745,.165,.095,-.003],[.779,.093,.088]],32)
  fold(body,collar,[[.721,.088,.091,.018],[.774,.083,.086,.02],[.8,.066,.07,.019]],19)
  panel(body,collar,[[-.086,.76,.14],[0,.42,.158],[.086,.76,.14],[0,.792,.139]])
  panel(body,this.tie,[[-.014,.739,.157],[.017,.739,.157],[.029,.47,.169],[0,.389,.165],[-.025,.47,.169]])
  ball(body,this.tie,[0,.748,.152],.024,.024,.016)
  for(let i=0;i<4;i++)ball(body,brass,[.033,.291-i*.118,i===0?.133:.121],.011,.011,.006)
  for(const s of [-1,1]){
   panel(body,lapel,[[s*.075,.789,.107],[s*.167,.696,.104],[s*.112,.659,.159]])
   panel(body,lapel,[[s*.076,.786,.139],[s*.147,.648,.156],[-s*.002,.303,.17]])
   panel(body,collar,[[s*.053,.8,.105],[s*.067,.738,.156],[s*.034,.694,.16],[s*.015,.748,.154]])
   tube(body,lapel,[s*.086,.032,.107],[s*.176,.117,.059],.011)
   const arm=child(body,s*.218,.659,.003)
   const elbow=child(arm,0,-.354,0)
   this.arms.push(arm);this.elbows.push(elbow)
   fold(arm,shade,[[-.388,.052,.057,-.017],[-.327,.063,.067,0,.008],[-.289,.059,.065,.004,.009],[-.107,.075,.083,0,.004],[.009,.076,.086,0,.006],[.062,.049,.056],[.078,.014,.016]])
   fold(elbow,shade,[[-.367,.053,.054],[-.347,.054,.056],[-.182,.059,.054,0,.008],[-.074,.064,.067,.003,.003],[-.014,.066,.055],[.041,.052,.052]])
   tube(elbow,collar,[0,-.358,0],[0,-.387,0],.042,.043,13)
   const hand=child(elbow,0,-.379,0)
   this.palms.push(hand)
   fold(hand,skin,[[-.129,.024,.046],[-.087,.028,.055],[-.036,.024,.038],[.009,.023,.031]])
   for(let i=0;i<4;i++){
    const u=(i-1.5)*.023,l=[.098,.119,.139,.128][i]
    const p:Vec=[0,-.113,u],q:Vec=[-.004*s,-.119-l*.51,u*1.17],r:Vec=[-.017*s,-.112-l*.85,u*1.27],e:Vec=[-.028*s,-.112-l,u*1.23]
    tube(hand,skin,p,q,.012,.009);tube(hand,skin,q,r,.0097,.0083);tube(hand,skin,r,e,.0084,.006)
    ball(hand,skin,q,.0097)
   }
   tube(hand,skin,[0,-.047,.03],[-s*.025,-.099,.073],.018,.013)
   tube(hand,skin,[-s*.025,-.099,.073],[-s*.034,-.153,.068],.013,.009)
   const thigh=child(this.root,s*.104,1.035),knee=child(thigh,0,-.511,0)
   this.legs.push(thigh);this.knees.push(knee)
   fold(thigh,tunic,[[-.562,.063,.076],[-.448,.071,.084,.003,.007],[-.264,.086,.095],[0,.095,.111]])
   fold(knee,tunic,[[-.462,.069,.082,0,.008],[-.406,.061,.076,.005,.01],[-.35,.052,.074,0,.008],[-.162,.067,.073],[-.038,.064,.073,.009,.011],[.046,.061,.066]])
   ball(knee,black,[0,-.478,.068],.072,.046,.155).rotation.y=s*.117
   ball(knee,black,[0,-.43,.017],.067,.089,.092)
  }
  // Silver moth pin on one lapel
  for(const s of [-1,1]){
   const wing=ball(body,brass,[-.105+s*.013,.626,.164],.015,.008,.003)
   wing.rotation.z=s*.44
   ball(body,brass,[-.105+s*.008,.617,.165],.009,.007,.003)
  }
 }
 async load(){
  const tex=new T.Texture(await getImage('art/visitante.webp'))
  tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.anisotropy=4
  this.mouth=cranium(this.skull,tex,this.skin)
 }
 hide(){this.root.visible=false}
 place(at:Vec,yaw:number){
  this.root.visible=true;this.root.position.fromArray(at);this.root.rotation.y=yaw
 }
 update(dt:number,talking:boolean,move:number,light:number,tilt:number){
  if(!this.root.visible)return
  this.time+=dt
  const t=this.time,w=t*3.13,gait=Math.sin(w)*move
  const {x,y,z}=this.root.position,a=this.root.rotation.y
  this.ambient.intensity=light*.88
  this.key.intensity=light*2.46
  this.edge.intensity=light*2.35
  this.key.position.set(x+Math.sin(a-.723)*1.4,y+2.63,z+Math.cos(a-.723)*1.4)
  this.edge.position.set(x+Math.sin(a+2.389)*1.3,y+2.6,z+Math.cos(a+2.389)*1.3)
  this.key.target.position.set(x,y+1.43,z)
  this.edge.target.position.copy(this.key.target.position)
  this.body.rotation.set(.063+.002*Math.sin(t*2),.013*Math.sin(t*.49)-.052*gait,.009*Math.sin(t*.8))
  this.body.position.y=1.01+Math.sin(t*1.512)*.003+Math.cos(w*2)*.011*move
  this.skull.rotation.set(.116+tilt*.267+.013*Math.sin(t*.512),.043*Math.sin(t*.498),-.042-tilt*.217)
  if(this.mouth?.morphTargetInfluences)this.mouth.morphTargetInfluences[0]=talking?.32+Math.sin(17*t)*.16+Math.sin(t*9.62)*.133:0
  for(let i=0;i<2;i++){
   const s=i?1:-1
   this.arms[i].rotation.set(.034+s*gait*.241,0,s*.108)
   this.elbows[i].rotation.set(-.096-.067*move,0,-.068*s)
   this.palms[i].rotation.y=s*(.14+.083*Math.sin(.869*t+s))
   this.legs[i].rotation.x=-s*gait*.34
   this.knees[i].rotation.x=move*Math.max(0,s*Math.cos(w))*.411
  }
 }
}
