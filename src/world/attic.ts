import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'
import {camera} from './east'
function boxes(x:number,z:number,n:number,angle=0,scale=1){
 group(x,0,z,angle,()=>{
  for(let i=0;i<n;i++){
   const w=.827*scale*(1-i*.137),d=.686*scale*(1-.061*i)
   crate(rand(-.057,.061),i*.52*scale,rand(-.038,.036),w,.512*scale,d,rand(-.173,.14),!!(i%2))
  }
  solid(0,.251*n*scale,0,.891*scale,n*.509*scale,.657*scale)
 })
}
function cloth(x:number,z:number,h:number,w:number,d:number,yaw:number,tint:string){
 group(x,0,z,yaw,()=>{
  solid(0,h*.5,0,w,h,d)
  const m=textile(tint,.46)
  fabric(m,50,12,(u,v)=>{
   const a=-TAU*u,c=Math.cos(a),s=Math.sin(a),drift=1+.11*(1-v)+.023*Math.cos(u*12*TAU)*(1-v**4)
   const r=drift*Math.pow(1/Math.max(.001,c**6+s**6),.1666)
   const taper=v>.84?Math.sqrt(Math.max(0,1-((v-.84)/.16)**2)):1
   return [c*r*w*.5*taper,.032+.034*Math.sin(8*a)*(1-v)+h*(1-(1-v)**1.36),s*r*d*.5*taper]
  })
 })
}
function trunk(){
 const leather=mat('#4c3527','cloth',.39,.26)
 solid(0,.369,0,1.174,.762,.743)
 box(leather,0,.321,0,1.178,.568,.716)
 box(wood,0,.056,0,1.225,.098,.763)
 for(const s of [-1,1]){
  box(oak,0,.522,.356*s,1.209,.071,.047)
  box(oak,.569*s,.524,0,.074,.071,.717)
  box(coffee,s*.368,.294,0,.07,.498,.746)
  box(bronze,s*.368,.419,.383,.125,.129,.037)
  for(const y of [.142,.318,.498])ball(bright,s*.368,y,.372,.014,.014,.016,7)
 }
 box(gilt,0,.518,.391,.243,.154,.021)
 for(let i=-1;i<=1;i++)cyl(black,i*.061,.509,.413,.029,.041,.029,9,[Q,0,0])
 box(dark,0,.606,0,1.11,.027,.644)
 moving('lidTrunk',0,.606,-.371,'special',[-1.26,0,0],undefined,()=>{
  rounded(leather,0,.694,0,1.187,.211,.734,.065)
  box(walnut,0,.608,0,1.211,.049,.764)
  for(const s of [-1,1]){
   box(coffee,s*.368,.698,0,.071,.221,.748)
   box(gilt,s*.364,.609,.382,.131,.089,.04)
  }
  panel(pic('label'),0,.804,0,.36,.112,[-Q,0,0])
 })
 variant('cassette',()=>{
  group(0,.664,.121,-.046,()=>{
   box('#272626',0,0,0,.239,.043,.17)
   panel(pic('tape'),0,.023,0,.213,.114,[-Q,0,0])
   for(const s of [-1,1])cyl(black,s*.046,.023,0,.017,.011,.017,9)
   use('tape',0,.051,0,.549,.226,.343)
  })
 })
 use('trunk',0,.454,0,1.283,.929,.883,{radius:2.267})
}
export function attic(){
 const style={face:paint(plank,{color:'#a99271',turn:true}),floor:paint(plank,{color:'#baa589'}),trim:oak,plain:true}
 room('attic',3,[-6.22,-6.4,6.22,6.4],style,{
  N:[win(0,1.191,undefined,'none',1.044,2.292)],
  S:[win(.781,1.185,undefined,'none',.921,2.262)],E:false,W:false
 },[stairsHole(2)],[],4.453)
 const rise=3.468,angle=Math.atan2(rise,6.28),len=Math.hypot(6.28,rise)
 for(const s of [-1,1]){
  box(vertical(oak),s*6.173,.494,0,.138,1.038,12.694)
  solid(s*5.27,1.026,0,1.981,2.052,12.824)
  group(s*3.14,2.704,0,[0,0,-s*angle],()=>{
   detail(12,()=>panel(paint(plank,{color:'#ab9381'}),0,0,0,len,12.801,[Q,0,0]))
   for(let j=0;j<15;j++)box(oak,0,-.078,-6.21+j*.891,len,.174,.125)
  })
  box(vertical(oak),s*3.386,2.388,0,.164,.238,12.697)
  for(const z of [-4.523,-.229,4.337]){
   block(vertical(oak),s*3.387,1.187,z,.178,2.374,.191)
   box(vertical(wood),s*2.971,2.387,z,.123,1.29,.216,[0,0,s*.652])
  }
  for(let j=0;j<9;j++)boxes(s*4.398,-5.036+j*1.252,1+(j%3),rand(-.204,.21),rand(.756,1.079))
 }
 box(vertical(walnut),0,4.141,0,.242,.427,12.748)
 for(const z of [-4.526,-.229,4.341])box(oak,0,3.078,z,4.861,.223,.193)
 group(1.118,0,4.577,-2.917,trunk)
 carpet(.831,3.69,2.135,2.119,'#a59172',.126,1,'mat3')
 boxes(2.512,4.831,3,.136)
 boxes(2.594,3.806,2,-.124)
 chair(2.724,2.122,-1.565,coffee)
 boxes(-2.917,-3.934,2)
 boxes(-2.541,-4.843,3,.371)
 boxes(-2.118,-5.69,1)
 table(-.044,-5.336,0,1.941,.887,.925,wood,'atticDrawer',()=>{
  camera(.462,0,.091,-.275,1.246)
  papers(-.513,.014,.134,.131,7)
  note('ledger',-.17,.031,.116,.036,'paper')
  lamp(-.728,0,-.11,'atticLamp',.916,1.036)
 })
 cloth(2.949,-2.268,1.886,1.042,.819,-.223,'#c0b7a5')
 cloth(1.55,-3.567,1.265,1.246,.881,.092,'#b1aa95')
 cloth(-2.921,2.963,1.721,.882,.854,-.284,'#aea08d')
 cloth(-2.114,5.115,1.239,1.36,.945,.29,'#b4a282')
 frame(-2.617,1.219,6.327,PI,.84,1.211,3)
 group(3.068,0,-5.619,-.454,()=>{
  box(vertical(coffee),0,.742,.062,.972,1.483,.696)
  frame(0,.849,.401,0,.822,1.176,'mirror')
  solid(0,.743,0,.922,1.491,.673)
 })
 fixture(-.51,-2.716,1.417,1.748,4.186,'bare')
 fixture(.725,2.991,1.583,2.311,4.165,'bare')
 wallSwitch(-3.315,-.228,Q,'swRoof')
}
