import * as T from 'three'
import {locate,levels,type Rect,type Room} from '../world/plan'
type WindowRect=[number,number,number,number]
interface Portal {a:Room;b:Room;corners:T.Vector3[];door?:string}
function opening(a:Room,b:Room,x:number,z:number,level:number,dx:number,dz:number,door?:string,stair=false):Portal{
 const bottom=levels[level]-(stair?.31:.08),top=levels[level]+(stair?.4:2.51)
 const corners=[]
 for(const u of [-1,1])for(const v of [-1,1])for(const y of [bottom,top])corners.push(new T.Vector3(x+dx*u,y,z+dz*v))
 return {a,b,corners,door}
}
const openings:Portal[]=[
 opening('hall','living',-2.2,4.38,1,.17,1.12),
 opening('hall','kitchen',-2.2,-2.971,1,.17,.986),
 opening('living','kitchen',-6.272,.3,1,.827,.17),
 opening('hall','study',2.2,5.046,1,.17,.734,'officeDoor'),
 opening('hall','dining',2.2,-3.566,1,.17,1.139),
 opening('landing','master',-2.2,4.988,2,.17,.726,'bedDoor'),
 opening('landing','guest',2.2,4.988,2,.17,.726,'guestDoor'),
 opening('landing','spare',2.2,-2.517,2,.17,.726,'spareDoor'),
 opening('landing','bath',-2.2,-2.517,2,.17,.726,'bathDoor'),
 opening('cellar','darkroom',-2.2,-2.512,0,.17,.726,'labDoor'),
 opening('cellar','laundry',-2.2,3.876,0,.17,1.288),
 opening('cellar','boiler',3,-2.235,0,.17,1.29),
 opening('cellar','shop',3,4.427,0,.17,1.44),
 opening('hall','cellar',1.32,1.4,1,.93,2.56,undefined,true),
 opening('hall','landing',1.32,1.4,2,.93,2.56,undefined,true),
 opening('landing','attic',-1.32,1.4,3,.93,2.56,undefined,true)
]
/** Conservative screen-space bounds. Intersect each subsequent portal with its parent. */
export class Visibility {
 private projection=new T.Matrix4()
 private p=new T.Vector4()
 private visible=new Set<string>()
 constructor(private rects:Rect[]){}
 private clip(points:T.Vector3[],parent:WindowRect){
  const {p}=this
  let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity,front=0
  for(const v of points){
   p.set(v.x,v.y,v.z,1).applyMatrix4(this.projection)
   if(p.w<.001)continue
   front++
   l=Math.min(l,p.x/p.w);r=Math.max(r,p.x/p.w);b=Math.min(b,p.y/p.w);t=Math.max(t,p.y/p.w)
  }
  if(!front)return
  if(front<points.length){
   // A near-plane intersection needs clipping against w. Reject only on
   // planes which put all of the portal corners outside.
   let left=true,right=true,under=true,above=true
   for(const v of points){
    p.set(v.x,v.y,v.z,1).applyMatrix4(this.projection)
    left&&=p.x<parent[0]*p.w;right&&=p.x>parent[2]*p.w
    under&&=p.y<parent[1]*p.w;above&&=p.y>parent[3]*p.w
   }
   if(left||right||under||above)return
   return parent
  }
  if(r<parent[0]||l>parent[2]||t<parent[1]||b>parent[3])return
  return [Math.max(parent[0],l),Math.max(parent[1],b),Math.min(parent[2],r),Math.min(parent[3],t)] as WindowRect
 }
 update(cam:T.Camera,objects:T.Mesh[],amount:Record<string,number>){
  cam.updateMatrixWorld()
  this.projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const {x,y,z}=cam.position
  let room=locate(this.rects,[x,y-1.609,z])
  if(room==='pantry')room='kitchen'
  if(room==='wc')room='dining'
  this.visible.clear()
  const visit=(r:Room,rect:WindowRect,path:Set<Room>)=>{
    this.visible.add(r)
    if(r==='kitchen')this.visible.add('pantry')
    if(r==='dining')this.visible.add('wc')
    for(const o of openings){
     if(o.a!==r&&o.b!==r)continue
     const other=o.a===r?o.b:o.a
     if(path.has(other))continue
     if(o.door){
      this.visible.add(o.door)
      if(!amount[o.door])continue
     }
     const c=this.clip(o.corners,rect)
     if(!c)continue
     path.add(other);visit(other,c,path);path.delete(other)
    }
  }
  const full:WindowRect=[-1.04,-1.04,1.04,1.04]
  visit(room,full,new Set([room]))
  // Some upper guards and wall decorations belong to the lower storey's mesh.
  if(this.visible.has('attic'))this.visible.add('landing')
  if(this.visible.has('landing'))this.visible.add('hall')
  if(Math.abs(x)<2.15&&z> -1.12&&z<3.95){
   if(y<1.65&&x>.48){this.visible.add('cellar');this.visible.add('hall')}
   if(y>1.62&&y<4.9&&x>.48){this.visible.add('hall');this.visible.add('landing')}
   if(y>4.68&&x<-.48){this.visible.add('landing');this.visible.add('attic')}
  }
  for(const o of objects){
   o.visible=this.visible.has(o.userData.room)||this.visible.has(o.userData.part)
  }
 }
}
