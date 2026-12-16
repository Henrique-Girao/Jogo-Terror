import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'

export function cushion(m:M,x:number,y:number,z:number,w:number,h:number,d:number,pitch=0,roll=0){
 group(x,y,z,[pitch,0,roll],()=>{
  rounded(m,0,0,0,w,h,d,Math.min(w,h,d)*.347,0,2)
  const a=w*.5-.061,b=d*.5-.039
  for(const s of [-1,1]){
   const yy=s*h*.27
   wire(paint(m,{spec:.02}),[[-a,yy,b],[a,yy,b],[a+.048,yy,b-.086],[a+.048,yy,-b+.038],[a,yy,-b],[-a,yy,-b],[-a-.048,yy,-b+.038],[-a-.048,yy,b-.076],[-a,yy,b]],.008,26,4)
  }
 })
}
function settee(x:number,z:number,yaw:number,n:number,base:string,accent:string){
 const w=n*.642+.423,m=textile(base,.53),pillow=textile(accent,.33)
 group(x,0,z,yaw,()=>{
  solid(0,.443,0,w,.885,.926)
  for(const s of [-1,1]){
   for(const j of [-1,1])leg(s*(w*.5-.114),0,j*.318,.161,coffee,.766)
   rounded(m,s*(w*.5-.105),.394,.024,.226,.566,.925,.096)
   cyl(m,s*(w*.5-.115),.627,.017,.139,1.036,.121,14,[Q,0,0])
   ring(pillow,s*(w*.5-.115),.627,.539,.096,.006,[0,0,0],16)
   ball(m,s*(w*.5-.115),.627,.535,.093,.093,.023)
  }
  rounded(m,0,.211,0,w-.143,.276,.944,.062)
  box(walnut,0,.115,0,w-.085,.038,.925)
  rounded(m,0,.612,-.367,w,.795,.317,.131,[-.118,0,0])
  for(let i=0;i<n;i++){
   const a=(i-(n-1)/2)*.642
   cushion(m,a,.398,.122,.636,.193,.764,-.035)
   rounded(m,a,.762,-.236,.651,.578,.31,.125,[-.162,0,0],2)
   for(const b of [-1,1])ball(pillow,a+b*.112,.775,-.079,.015,.015,.016,6)
  }
  if(n>1)for(const s of [-1,1]){
   group(s*(w*.5-.427),.71,.087,-s*.368,()=>{
    rounded(s<0?floral:pillow,0,0,0,.427,.434,.205,.094,[-.367,.076,s*.372],2)
    ball(gilt,0,.032,.111,.016,.016,.009,7)
   })
  }
 })
}
function crt(){
 const m=mat('#3f3933',undefined,undefined,.28)
 solid(0,.836,0,1.235,1.313,.61)
 for(const x of [-1,1])for(const z of [-1,1])cyl(black,.497*x,.083,.237*z,.041,.151)
 box(walnut,0,.151,0,1.192,.084,.622)
 for(const s of [-1,1])box(walnut,s*.533,.361,0,.071,.361,.579)
 box(coffee,0,.361,-.256,1.132,.351,.037)
 box(wood,0,.569,0,1.221,.095,.648)
 box(black,-.077,.289,.03,.689,.178,.458)
 box(dark,-.159,.293,.273,.322,.058,.021)
 for(let j=0;j<7;j++)box(steel,.057+j*.027,.271,.269,.018,.012,.024)
 box(emissive('#9db78e',.6),.153,.326,.263,.061,.024,.008)
 for(let i=0;i<4;i++)box(pick(['#91654a','#353933','#242523']),.389,.217+.048*i,.082,.137,.045,.22)
 rounded(m,0,.988,-.012,1.049,.747,.593,.041)
 rounded(black,-.066,.992,.291,.879,.667,.04,.018)
 fabric(pic('screen','#716d6a'),18,12,(u,v)=>[(u-.5)*.802-.066,.998+(v-.5)*.58,.357-.096*((u-.5)**2+(v-.5)**2)])
 for(let i=0;i<28;i++)box(black,.433,.857+i*.015,.292,.092,.007,.015)
 for(let i=0;i<4;i++)box('#96928a',.436,.672+i*.047,.294,.048,.028,.023)
 box(steel,-.061,.631,.29,.087,.012,.013)
 for(const sign of [-1,1])bar(steel,[0,1.35,-.134],[sign*.389,1.846,-.147],.008,.004)
 ball(black,0,1.362,-.134,.105,.038,.066)
 use('tv',0,.978,.046,1.137,.871,.747,{radius:2.456})
}
export function recorder(id:string,scale=1,portable=false){
 const m=mat('#443d35',undefined,undefined,.47)
 group(0,0,0,0,()=>{
  rounded(m,0,.166,0,.797,.334,.248,.018)
  for(const s of [-1,1]){
   cyl(black,s*.271,.147,.124,.103,.042,.103,20,[Q,0,0])
   ring(steel,s*.271,.147,.143,.092,.006,[0,0,0],20)
   ball('#58534d',s*.271,.147,.148,.039,.039,.008)
   for(let j=0;j<13;j++){
    const w=Math.sqrt(.099**2-((j-6)*.016)**2)
    box(m,s*.271,.147+(j-6)*.016,.155,w*2,.005,.007)
   }
  }
  panel(pic('radio'),0,.277,.129,.43,.064)
  box('#c14936',-.069,.278,.134,.006,.064,.008)
  box(black,0,.123,.126,.274,.184,.026)
  box('#636562',0,.133,.143,.208,.109,.012)
  box(dark,0,.139,.153,.174,.066,.014)
  for(const s of [-1,1])cyl(porcelain,.043*s,.14,.162,.019,.009,.019,8,[Q,0,0])
  for(let i=0;i<6;i++)box(i===5?'#a1463e':steel,(i-2.5)*.039,.349,.053,.034,.036,.087,[-.09,0,0])
  for(const s of [-1,1]){
   cyl(steel,s*.308,.346,.021,.045,.05,.045,12)
   box(black,s*.25,.406,-.037,.024,.163,.037)
  }
  box(black,0,.481,-.037,.524,.032,.048)
  bar(steel,[-.33,.331,-.077],[.197,.761,-.079],.007,.004)
 },[scale,scale,scale])
 use(id,0,.206*scale,0,.844*scale,.451*scale,.372*scale)
}
function readingLamp(x:number,z:number){
 group(x,0,z,0,()=>{
  cyl(bronze,0,.036,0,.197,.069,.15)
  cyl(bronze,0,.583,0,.019,1.127)
  lamp(0,1.102,0,undefined,1.253,1.36,bronze)
  solid(0,.62,0,.318,1.232,.318)
 })
}
export function living(){
 const style={...common,face:paint(floral,{color:'#e5dfc2'}),curtain:'#7d4434'}
 room('living',1,[-7.8,.3,-2.2,6.4],style,{
  E:[arch(4.379,1.99)],N:[arch(-6.272,1.349)],S:[win(-4.959,2.379)],W:[win(2.07,1.472),win(4.867,1.477)]
 })
 wallSwitch(-2.2,3.087,-Q,'swLiving')
 group(-4.263,0,.783,-.134,crt)
 frame(-3.97,2.155,.375,0,1.034,.681,1)
 plant(-2.81,.924,1.123,0,'#b69064')
 settee(-4.947,5.199,PI,3,'#787643','#af7648')
 settee(-6.805,3.291,1.961,1,'#86452e','#ac774d')
 carpet(-4.927,3.449,3.612,3.721,'#e4ced1',0,1,'mat1')
 table(-4.893,3.373,0,1.64,.792,.443,wood,undefined,()=>{
  book(-.412,0,-.09,.046,'#32352c',.277,.363,.054)
  book(-.373,.052,-.061,-.146,'#895238',.228,.302,.043)
  cyl(coffee,.457,.009,.159,.099,.016)
  mug(.457,.018,.161,'#c8af87',-.272)
  rounded(black,.036,.021,.017,.068,.04,.273,.015,-.264)
  for(let i=0;i<7;i++)box(i===0?'#a34139':steel,.036-(i-3)*.006,.045,(i-3)*.024+.017,.043,.013,.013,-.26)
  use('remote',.035,.047,.021,.213,.127,.371)
  variant('tapeCase',()=>note('caseNote',.494,.021,-.131,.051,'tape',.211,.127))
 })
 table(-6.846,5.444,0,.611,.637,.693,walnut,undefined,()=>{
  lamp(.024,0,-.1,'reading',1.218,1.51,'#748170')
  snapshot(.14,0,.126,8,-.299)
 })
 rad(-7.565,2.039,Q,1.224)
 readingLamp(-3.123,5.672)
 group(-2.641,0,1.907,-Q,()=>{
  chest(0,0,0,1.621,.503,.86,3,wood,'musicDrawer',()=>{
   recorder('stereo',1)
   for(let i=0;i<5;i++){
    box(i%2?dark:'#756851',.578,.016+i*.034,.008,.149,.029,.129)
    box(milk,.58,.016+i*.034,.074,.117,.02,.006)
   }
   snapshot(-.579,0,.047,7,.16)
  })
 })
 frame(-2.268,1.928,1.795,-Q,1.372,.901,0)
 frame(-7.732,1.676,3.433,Q,.786,.881,2)
 plant(-7.14,1.124,.834)
 fixture(-4.807,2.967,.287,1.435)
}

