import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'
export function washstand(x:number,z:number,yaw:number,w:number){
 group(x,0,z,yaw,()=>{
  block('#d6c4a4',0,.432,-.035,w-.073,.814,.446)
  box(milk,0,.828,0,w,.094,.558)
  for(const j of [-1,1]){
   raised(milk,j*w*.232,.419,.212,w*.428,.659,.023)
   pull(j*.069,.696,.253)
   cyl(steel,j*.127,.923,-.167,.032,.108)
   ball(enamel,j*.127,.978,-.164,.045,.026,.035)
  }
  ball(porcelain,0,.855,.049,.318,.126,.204,18)
  ball('#afaa97',0,.91,.071,.253,.08,.161,18)
  wire(steel,[[0,.89,-.187],[0,1.061,-.19],[0,1.097,-.053],[0,1.047,.04]],.019,14)
  box(milk,0,1.648,-.233,.683,1.041,.089)
  border(steel,0,1.648,-.185,.674,1.026,.022,.032)
  panel(pic('mirror','#81908c'),0,1.65,-.181,.628,.978)
  box(milk,0,1.14,-.187,.772,.042,.211)
  for(const j of [-1,0,1])ball(emissive('#fff6e3',1.2),j*.231,2.244,-.184,.065)
  light(0,2.19,.014,1.07,.103)
  cyl('#819186',-.235,1.227,-.128,.037,.123)
  bar(enamel,[-.236,1.187,-.125],[-.189,1.378,-.133],.007,.011)
  box('#b8a577',w*.369,.898,0,.133,.035,.087)
  ball('#e3debd',w*.369,.927,0,.047,.022,.037)
 })
}
const enamel=porcelain
export function toilet(x:number,z:number,yaw:number){
 group(x,0,z,yaw,()=>{
  solid(0,.356,.078,.474,.713,.695)
  rounded(porcelain,0,.621,-.15,.447,.462,.194,.039)
  rounded(milk,0,.864,-.148,.481,.043,.214,.015)
  cyl(steel,-.156,.802,-.032,.022,.076,.022,9,[Q,0,0])
  ball(porcelain,0,.286,.185,.211,.166,.276)
  cyl(porcelain,0,.132,.159,.146,.235,.114)
  ball(enamel,0,.427,.166,.213,.04,.27)
  ball('#f0e6d5',0,.469,.178,.219,.041,.271)
 })
}
export function study(){
 const style={...hallStyle,face:mat('#85927c','plaster',1.4),curtain:'#734134'}
 room('study',1,[2.2,.3,7.8,6.4],style,{W:[passage(5.046,1.17)],E:[win(2.11,1.627),win(4.641,1.651)],S:[win(4.551,1.922)]})
 wallSwitch(2.2,4.15,Q,'swStudy')
 shelf(3.346,.612,0,1.683,2.374,6,walnut,(i)=>{
  if(i===3){
   book(-.456,.012,.064,.121)
   snapshot(-.067,0,.015,4,.177)
   flowers(.481,0,-.012,.679)
   return true
  }
 })
 shelf(5.101,.612,0,1.686,2.374,6,walnut,i=>{
  if(i===0||i===1){
   for(let k=-1;k<2;k++)crate(k*.471,0,.061,.402,.27,.287,0,true)
   return true
  }
 })
 plant(6.889,1.092,1.392)
 carpet(4.875,3.367,3.272,4.036,'#c7c1a8',0,1,'mat0')
 // Workbench stands clear of the wall for access from either side.
 group(5.043,0,3.485,-Q,()=>{
  table(0,0,0,2.12,.912,.811,walnut,'deskDrawer',()=>{
   box('#3f503b',0,.006,.083,.921,.012,.552)
   borderOnTable(0,.014,.083,.878,.506)
   papers(-.124,.015,-.115,.064,5)
   book(-.831,.008,.117,.062,'#424736',.245,.301,.077)
   book(-.79,.084,.096,-.142,'#814e39',.231,.264,.066)
   group(.331,.016,-.249,.051,()=>{
     box(wood,0,.027,0,.174,.051,.093)
     for(let i=0;i<4;i++)bar(i===0?gilt:black,[-.056+.033*i,.044,0],[-.082+.048*i,.231,-.022],.006)
   })
   note('directory',.14,.025,.128,-.102,'label',.242,.303)
   group(.784,0,-.166,0,()=>{
    spindle(gilt,0,0,0,[[0,.005],[.141,.005],[.127,.024],[.072,.052],[.026,.079],[.018,.311],[.031,.346],[.025,.381]])
    wire(gilt,[[0,.31,0],[-.144,.342,0],[-.171,.472,0],[.173,.468,0],[.15,.347,0],[0,.311,0]],.012)
    rounded('#245943',0,.496,.024,.348,.143,.225,.059,[-.066,0,0])
    rounded(emissive('#fff5da',1.21),0,.426,.021,.302,.033,.173,.014)
    light(0,.357,.056,.991,.09)
   })
   mug(.727,0,.188,'#dbcba8')
  })
  box(vertical(walnut),0,.464,-.347,1.92,.626,.083)
  for(const s of [-1,1]){
    box(vertical(wood),s*.741,.393,0,.453,.668,.681)
    for(let i=0;i<3;i++)drawer(s*.741,.188+.173*i,.346,.451,.161,.24,wood)
  }
  variant('filmCan',()=>{
   cyl(black,-.079,.726,.781,.047,.112)
   cyl(gilt,-.079,.776,.781,.051,.023)
   use('negative',0,.762,.768,.528,.131,.351)
  })
  chair(.103,1.081,PI+.209,coffee,'#4b3525')
 })
 // Low file cabinet and an old address card index.
 group(2.651,0,2.088,Q,()=>{
  chest(0,0,0,1.584,.561,1.124,4,wood,'recordsDrawer',()=>{
   for(let i=-1;i<2;i++)if(i!==0)crate(i*.52,.01,.016,.428,.212,.291,.04*i,true)
   box(wood,0,.103,.011,.32,.207,.284)
   for(let i=0;i<6;i++)box(i%2?cream:milk,0,.199,i*.036-.092,.28,.128,.012,[.1,0,0])
   box(gilt,0,.126,.154,.154,.063,.007)
   use('index',0,.179,0,.492,.416,.418)
  })
 })
 frame(2.268,1.97,2.176,Q,1.517,.91,1)
 frame(6.508,1.822,6.329,PI,.845,1.037,0)
 fixture(4.481,3.643,.34,2.54)
 table(6.891,5.745,PI,1.157,.683,.829,wood,undefined,()=>{
  variant('cameraBody',()=>{
   camera(0,.005,.023,.238,1.13)
   box(black,.015,.12,-.087,.341,.226,.116,.238)
   box(steel,.003,.282,.028,.161,.087,.08,.238)
   box(porcelain,.014,.284,.065,.143,.064,.012,.238)
   use('oldCamera',.023,.156,0,.422,.337,.444,{radius:2.4})
  })
  snapshot(-.36,0,-.071,5,.17)
  book(.381,.006,.138)
 })
 rad(4.59,6.153,PI,1.795)
}
function borderOnTable(x:number,y:number,z:number,w:number,d:number){group(x,y,z,[-Q,0,0],()=>border(gilt,0,0,0,w,d,.006,.003))}
export function camera(x:number,y:number,z:number,yaw:number,s=1){
 group(x,y,z,yaw,()=>{
   rounded(black,0,.083,0,.263,.166,.143,.018)
   box(steel,0,.147,0,.257,.041,.146)
   box(steel,0,.02,0,.259,.02,.141)
   box(black,0,.181,-.011,.091,.044,.128)
   cyl(black,.097,.184,0,.026,.034)
   cyl(steel,-.091,.173,0,.023,.029)
   for(const [r,z,c] of [[.064,.094,steel],[.056,.112,black],[.058,.136,steel],[.059,.165,black]] as const)cyl(c,0,.083,z,r,.044,r,14,[Q,0,0])
   ball('#264453',0,.084,.188,.042,.042,.014)
 },[s,s,s])
}
function setting(){
 spindle(porcelain,0,0,0,[[0,.006],[.093,.006],[.151,.021],[.151,.031],[.094,.018],[0,.018]],21)
 ring(gilt,0,.031,0,.143,.002)
 for(const s of [-1,1]){
  box(steel,s*.185,.012,.021,.017,.006,.174)
  ball(steel,s*.185,.013,-.07,.018,.003,.041)
 }
}
export function dining(){
 setRoom('wc',1,2.2,-1.886,4.344,.3)
 divider(2.2,-1.886,4.344,-1.886,[door(3.236,'wcDoor',1.067,-1,-1)],bathStyle)
 group(4.344,0,-.794,-Q,()=>divider(-1.094,0,1.094,0,[],bathStyle))
 toilet(3.713,-.082,PI)
 washstand(2.668,-.516,Q,.842)
 fixture(3.327,-.673,.176,1.368)
 const style={face:mat('#bf9169','plaster',1.519),trim:walnut,panel:wood,curtain:'#a47645'}
 room('dining',1,[2.2,-6.4,7.8,.3],style,{W:[arch(-3.566,2.061)],N:[win(5.34,2.41)],E:[win(-4.161,1.529),win(-1.436,1.497)]})
 group(3.272,0,-1.886,PI,()=>divider(-1.072,0,1.072,0,[passage(.036,1.067)],style))

 // The return wall faces east, toward the table.
 group(4.344,0,-.793,Q,()=>divider(-1.093,0,1.093,0,[],style))
 wallSwitch(2.2,-4.914,Q,'swDining')
 carpet(5.335,-3.886,3.436,3.247,'#dfc29d')
 table(5.374,-3.751,0,2.227,1.182,.794,wood,undefined,()=>{
  box(textile('#cfaf80'),.0,.002,.0,.453,.012,1.195)
  flowers(0,.013,.0,1.075,'#ac6953','#6e8071')
  for(const s of [-1,1]){
   group(.533*s,.006,-.307,PI,setting)
   group(.536*s,.006,.307,0,setting)
  }
  group(-.847,.0,.148,.133,()=>{
   box('#d5c7ad',0,.017,0,.286,.022,.42)
   panel(pic('newspaper'),0,.031,0,.286,.417,[-Q,0,0])
   use('news',0,.069,0,.306,.145,.469)
  })
  variant('dinner',()=>{
   spindle(milk,-.536,.021,.307,[[0,0],[.073,.009],[.121,.097],[.121,.105],[.113,.104],[.069,.023],[0,.023]])
   cyl('#b34f29',-.536,.114,.307,.108,.005)
  })
  use('meal',-.374,.062,.214,.643,.215,.706)
 })
 for(const s of [-1,1]){
  chair(5.374+.538*s,-4.581,.012*s)
  chair(5.374+.538*s,-2.899,PI+.065*s)
 }
 frame(4.412,1.618,-.762,Q,.817,.917,2)
 chest(5.915,-.11,PI,2.156,.558,1.016,4,walnut,'dinnerDrawer',()=>{
  lamp(-.692,0,-.007,'dinnerLamp',1.029,1.161,'#6c7350')
  snapshot(.112,0,.011,3,-.164)
  mug(.681,0,.094)
 })
 frame(5.948,1.988,.227,PI,1.624,.921,1)
 plant(2.945,-5.621,1.328)
 frame(7.727,1.73,-2.809,-Q,.58,.641,3)
 fixture(5.37,-3.767,.823,2.691,2.933,'glass')
 group(5.37,2.021,-3.767,0,()=>{
  for(let i=0;i<6;i++)group(0,0,0,TAU*i/6,()=>{
    wire(gilt,[[0,.076,0],[.176,-.031,0],[.363,-.082,0],[.424,.092,0]],.015,9)
    cyl(bronze,.424,.076,0,.07,.029,.058)
    cyl(emissive('#ffe0a0',.92),.424,.176,0,.121,.15,.071)
  })
 })
 rad(5.34,-6.113,0,1.73)
}
