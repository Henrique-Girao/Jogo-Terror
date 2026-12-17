import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'
import {cushion,recorder} from './living'
import {washstand,toilet,camera} from './east'
import {stool} from './basement'
function wardrobe(x:number,z:number,yaw:number,id:string,coat=false){
 group(x,0,z,yaw,()=>{
  solid(0,1.126,0,1.771,2.231,.694)
  for(const s of [-1,1]){
   for(const k of [-1,1])ball(coffee,s*.772,.073,k*.223,.068,.08,.077)
   box(vertical(wood),s*.83,1.173,0,.113,2.078,.712)
   spindle(walnut,s*.852,.208,.349,[[.055,0],[.054,.084],[.043,.12],[.04,.22],[.034,1.64],[.056,1.689],[.053,1.882]])
  }
  box(vertical(coffee),0,1.17,-.33,1.692,2.075,.082)
  box(walnut,0,2.21,0,1.823,.146,.787)
  box(wood,0,2.294,0,1.888,.039,.804)
  box(wood,0,.175,0,1.827,.17,.747)
  box(wood,0,1.923,0,1.619,.036,.683)
  bar(gilt,[-.809,1.746,0],[.809,1.746,0],.023)
  const suit=(x:number,m:M,tie:boolean)=>{
   group(x,0,0,0,()=>{
    wire(steel,[[0,1.678,0],[0,1.745,-.036],[0,1.783,-.005],[0,1.743,.043],[0,1.626,.018]],.006)
    bar(wood,[0,1.621,0],[0,1.487,.251],.018)
    bar(wood,[0,1.621,0],[0,1.487,-.251],.018)
    rounded(m,0,1.013,0,.152,1.035,.399,.072)
    bar(m,[0,1.431,-.204],[.043,.707,-.239],.082,.058)
    bar(m,[.004,1.437,.196],[.058,.727,.241],.087,.061)
    box(m,.081,1.287,.064,.031,.531,.105,[.357,0,.021])
    if(tie){
     fabric('#83372e',3,5,(u,v)=>[.106,1.477-.516*v,(u-.47)*.079])
     box(cream,.058,1.19,.289,.079,.105,.011,[0,.23,-.068])
    }
   })
  }
  for(let i=0;i<4;i++)suit(-.656+i*.181,textile(['#886544','#7c6553','#4c5352','#59673e'][i]),false)
  if(coat)variant('jacket',()=>{
   suit(.316,textile('#544737'),true)
   use('coat',.341,1.214,.217,.445,.876,.288)
  })
  for(const s of [-1,1]){
   const leaf=s<0?id:id+'R'
   moving(leaf,.778*s,1,.341,'hinge',1.705*s,undefined,()=>{
    box(vertical(walnut),.387*s,1.188,.352,.769,1.855,.067)
    raised(vertical(wood),.387*s,1.454,.398,.579,1.119,.021)
    raised(wood,.387*s,.564,.398,.578,.407,.017)
    pull(.088*s,1.109,.405)
    use(leaf,.387*s,1.19,.389,.761,1.867,.127,{kind:'door',radius:2.13})
   })
  }
  if(coat)use('hide',.17,.82,.285,.976,.945,.236,{radius:2.45})
 })
}
function bed(x:number,z:number,yaw:number,double:boolean,pattern:M,cl:M=walnut) {
 group(x,0,z,yaw,()=>{
  const w=double?1.976:1.347
  solid(0,.408,0,w+.091,.821,2.213)
  for(const s of [-1,1]){
   box(cl,s*(w/2-.044),.296,0,.082,.248,2.146)
   for(const j of [-1,1]){
    const h=j<0?1.181:.686
    box(vertical(cl),s*(w/2-.038),h*.5,j*1.063,.118,h,.117)
    box(cl,s*(w/2-.038),h,j*1.063,.145,.043,.144)
    ball(cl,s*(w/2-.038),h+.079,j*1.063,.068,.08,.067)
   }
  }
  box(wood,0,.743,-1.068,w-.129,.826,.084)
  box(walnut,0,1.137,-1.038,w-.146,.096,.091)
  for(const s of [-1,1])raised(wood,w*.222*s,.872,-.998,w*.407,.382,.041)
  box(wood,0,.445,1.065,w-.115,.377,.087)
  box(cl,0,.631,1.064,w-.144,.071,.098)
  rounded(textile('#d5c5ae'),0,.459,0,w-.024,.278,2.022,.098)
  // Quilted counterpane drapes over the sides and bunches toward the foot.
  fabric(pattern,32,25,(u,v)=>{
   u=1-u
   const t=(u-.5)*2,a=Math.abs(t),r=Math.min(1.02,a*1.22)
   const h=.635-.41*Math.pow(Math.max(0,a-.75)*4,2.1)-.296*Math.max(0,v-.884)*7.25
   return [Math.sign(t)*w*.5*r+.011*Math.cos(v*16),h+.008*Math.cos(u*61+v*23)+.024*Math.sin(v*PI*6+u*7),-.568+Math.min(v,.894)*1.754+.022*Math.sin(u*11)]
  })
  cushion(textile('#ebdfc5',.319),0,.643,-.476,w-.022,.098,.289,-.171)
  for(const s of double?[-1,1]:[0]){
   rounded(textile('#eae1d2'),s*.435,.714,-.786,double?.779:.936,.225,.479,.1,[.387,.031,-.06+s*.031],2)
  }
  cushion(textile(double?'#514f39':'#ae7f54'),0,.663,.757,w-.144,.104,.352,.018)
 })
}
function bedside(x:number,z:number,yaw:number,lightId:string,bookId?:string) {
 chest(x,z,yaw,.632,.542,.721,2,wood,undefined,()=>{
  lamp(.119,0,-.048,lightId,.808,.925,'#73725a')
  if(bookId)note(bookId,-.143,.004,.083,.112,'paper',.14,.194)
  else{
   book(-.139,.0,.087,.127)
   mug(-.118,.042,.055,'#638281')
  }
 })
}
export function laundryBasket(x:number,y:number,z:number,rot=0){
 group(x,y,z,rot,()=>{
  cyl(textile('#ac815a'),0,.21,0,.224,.414,.284,14)
  for(let i=0;i<8;i++)ring('#825a38',0,.031+i*.055,0,.228+i*.008,.009)
  ring(oak,0,.421,0,.286,.021)
  for(let i=0;i<11;i++)bar(oak,[.218*Math.sin(TAU*i/11),0,.218*Math.cos(TAU*i/11)],[.29*Math.sin(TAU*i/11),.431,.29*Math.cos(TAU*i/11)],.012)
  for(let j=0;j<5;j++)rounded(textile(pick(['#747f84','#ddd6c9','#acb6a5','#ad9a7e'])),rand(-.072,.073),.402+j*.019,rand(-.072,.073),.353,.122,.211,.05,[rand(-.25,.29),j*1.39,.18])
  fabric(textile('#c5b78a'),8,10,(u,v)=>[(u-.5)*.23,.561-.369*Math.pow(v,2)+.034*Math.sin(u*TAU*2),.307-.247*(1-Math.sin(v*Q))**2])
 })
}
function master(){
 room('master',2,[-7.8,.3,-2.2,6.4],{face:mat('#92a49a','plaster',1.1),trim:wood,floor:textile('#b6a68d',.627),curtain:'#455b56'},{
  E:[passage(4.988)],W:[win(1.344,1.334),win(5.091,1.491)],S:[win(-4.945,1.997)]
 })
 wallSwitch(-2.2,4.031,-Q,'swMaster')
 wardrobe(-5.972,.843,0,'myCloset')
 carpet(-5.43,3.288,3.097,3.456,'#cdd5d0',0,1,'mat1')
 bed(-6.452,3.097,Q,true,paint(floral,{color:'#d1bba5'}))
 bedside(-7.271,4.551,Q,'bedside','joNote')
 bedside(-7.271,1.664,Q,'bedsideB')
 frame(-7.723,1.904,3.167,Q,1.485,.836,1)
 chest(-2.672,2.401,-Q,1.694,.578,1.138,4,walnut,'myDrawer',()=>{
  snapshot(.191,0,-.09,7,.123)
  book(-.32,.012,.092,.09)
  flowers(.573,.005,.052,.946,'#c1907c',steel)
  box(black,-.612,.072,.041,.262,.144,.156)
  panel(pic('radio'),-.612,.071,.124,.223,.082)
 })
 frame(-2.269,1.951,2.387,-Q,.777,.981,'mirror',bronze)
 rad(-4.946,6.17,PI,1.861)
 chair(-3.994,1.074,-.172,wood,'#4a7154')
 variant('clothes',()=>{
  laundryBasket(-3.583,.008,1.894)
  use('hamper',-3.583,.318,1.894,.681,.724,.769,{radius:2.399})
 })
 plant(-6.906,5.599,.917)
 fixture(-4.434,3.265,.301,2.348)
}
function guest(){
 room('guest',2,[2.2,.3,7.8,6.4],{...upstairs,curtain:'#7b654a'},{
  W:[passage(4.988)],S:[win(4.905,1.977,'sash','#986249')],E:[win(1.948,1.598,undefined,'blind')]
 })
 wallSwitch(2.2,4.114,Q,'swGuest')
 carpet(5.196,3.715,2.791,3.047,'#d0ccb0',0,1,'mat3')
 bed(6.33,4.267,-Q,false,textile('#717c6f'))
 bedside(7.241,3.122,-Q,'guestLamp')
 wardrobe(4.787,.831,0,'wardrobe',true)
 frame(7.73,1.793,4.413,-Q,.763,.926,2)
 chest(2.678,2.295,Q,1.591,.519,1.18,4,wood,'guestDrawer',()=>{
  book(.422,0,.062,.011,'#674a35',.234,.342,.063)
  papers(.196,0,.074,-.178)
  lamp(-.476,.0,-.024,'guestTable',.821,.908)
 })
 frame(2.27,1.998,2.272,Q,.937,.655,6)
 chair(6.429,1.181,-.651,oak)
 plant(6.932,5.562,.937)
 rad(5.001,6.137,PI,1.379)
 fixture(4.969,3.023,.283,1.757)
 variant('wet',()=>{
  for(let j=0;j<6;j++){
   const z=5.725-j*.587
   const m=mat('#342821','plaster',.114,.626)
   group(4.835+Math.sin(j*3.061+.986)*.137,.016,z,.238*Math.cos(j),()=>{
    ball(m,0,0,-.069,.056,.002,.086)
    ball(m,0,0,.051,.043,.002,.042)
    for(let k=0;k<5;k++)ball(m,rand(-.086,.077),0,rand(.066,.187),.009,.001,.013,6)
   })
  }
 })
}
function spare(){
 room('spare',2,[2.2,-6.4,7.8,.3],{face:paint(green,{color:'#b2ceca'}),trim:milk}, {
  W:[passage(-2.517)],N:[win(5.6,1.998,undefined,'blind')],E:[win(-2.41,1.69,undefined,'blind')]
 })
 wallSwitch(2.2,-3.458,Q,'swSpare')
 const fill=(i:number)=>{
  if(i===3){
   snapshot(.292,0,.044,6,.19)
   camera(-.249,0,0,-.05)
  }else{
   for(let j=-1;j<=1;j++)crate(j*.451,0,.012,.419,.253,.34,.063*j,true)
  }
  return true
 }
 shelf(3.329,-6.003,0,1.622,2.186,5,oak,fill)
 shelf(3.434,-.069,PI,1.586,2.279,5,walnut,fill)
 shelf(5.107,-.069,PI,1.698,2.279,5,walnut)
 frame(7.726,1.70,-4.529,-Q,.923,.774,5)
 frame(7.726,1.617,-.91,-Q,.73,.853,4)
 carpet(4.918,-3.109,2.477,3.214,'#b2bba9',0,1,'mat0')
 table(5.508,-5.401,0,2.394,.923,.835,wood,'archiveDrawer',()=>{
  book(-.886,.002,.156,.011,'#816136',.313,.432,.094)
  book(-.885,.097,.156,.114,'#81533e',.312,.428,.06)
  lamp(.921,0,-.101,'archiveLamp',.901,1.4,bronze)
  camera(.513,.014,-.102,-.183)
  book(-.145,0,.102,.059,'#513936',.437,.471,.093)
  panel(pic('label'),-.124,.099,.024,.235,.112,[-Q,.059,0])
  use('album',-.147,.102,.089,.651,.235,.587)
  papers(-.315,0,-.217,.132,6)
 })
 chair(6.161,-4.319,-2.912)
 group(7.08,0,-1.247,-Q,()=>{
  crate(0,0,0,.741,.612,.756,.164,true)
  crate(.072,.622,.119,.562,.477,.502,-.058)
  crate(0,0,.806,.571,.526,.589,-.076,true)
  solid(0,.39,.316,.746,.78,1.42)
 })
 table(7.22,-2.773,-Q,1.754,.731,.861,coffee,undefined,()=>{
  box(black,0,.072,.0,.694,.141,.449)
  box(steel,0,.129,.016,.67,.037,.418)
  panel(emissive('#fcffe6',.75),0,.153,0,.623,.37,[-Q,0,0])
  for(let i=0;i<3;i++)panel(pic('p'+(i+4)),(i-1)*.171,.155,.0,.139,.108,[-Q,0,0])
  use('viewer',0,.137,.0,.786,.298,.585)
  crate(.572,.009,.026,.327,.286,.357,0,true)
  book(-.609,.003,.042)
 })
 fixture(4.655,-2.807,.436,2.687,2.94,'pendant')
}
function bath(){
 room('bath',2,[-7.8,-6.4,-2.2,.3],bathStyle,{
  E:[passage(-2.517)],W:[win(-3.241,1.449,undefined,'blind',1.228,2.52)],N:[win(-4.219,1.39,undefined,'blind',1.129,2.471)]
 })
 wallSwitch(-2.2,-3.464,-Q,'swBath')
 washstand(-4.901,-.193,PI,2.437)
 group(-4.901,0,-.193,PI,()=>{
  use('tap',0,.996,0,.557,.306,.448,{radius:2.29})
  use('glass',0,1.657,-.167,.68,1,.12,{radius:2.31})
  variant('stream',()=>{
   cyl(emissive('#b3dde2',.72),0,1.009,.04,.009,.091,.007,8)
   for(let i=0;i<4;i++)ring(steel,.008,.99-.004*i,.046,.034+i*.012,.003,[-Q,0,0],18)
   ball('#bacdd2',-.024,.988,.059,.018,.021,.016)
  })
  variant('steam',()=>{
   panel(paint(milk,{color:'#b4b7af',scale:.53}),0,1.65,-.179,.621,.966)
  })
 })
 toilet(-7.226,-1.323,Q)
 carpet(-5.041,-1.443,2.108,1.047,'#a0c5bc',0,1,'mat2')
 group(-6.581,0,-5.425,0,()=>{
  solid(0,.381,0,2.112,.762,.934)
  rounded(milk,0,.346,0,2.078,.634,.917,.136)
  rounded(porcelain,0,.631,0,2.165,.138,1.051,.069)
  rounded('#b6b8a4',0,.692,0,1.845,.043,.845,.02)
  bar(steel,[-.972,.678,0],[-.972,2.059,0],.024)
  bar(steel,[-.972,2.059,0],[-.734,2.059,0],.025)
  cyl(steel,-.705,2.047,0,.101,.093,.05,13,[0,0,.317])
  bar(steel,[-1.103,2.362,.479],[1.092,2.362,.479],.025)
  fabric(textile('#abb9a2'),31,8,(u,v)=>[u*(.91-v*.167)-.996,.463+1.875*v+.015*Math.cos(u*27),.49+.049*Math.sin(u*57)])
 })
 chest(-2.773,-5.23,-Q,1.215,.632,1.126,3,milk,'linenDrawer',()=>{
  for(let j=0;j<3;j++)rounded(textile(j===1?'#809888':'#e1d5bb'),0,.06+.11*j,0,.584,.111,.373,.05)
 })
 plant(-3.127,-.631,.913)
 fixture(-4.869,-3.051,.276,3.123)
 wallSwitch(-2.2,-1.411,-Q,'swBathB')
}
function landing(){
 room('landing',2,[-2.2,-6.4,2.2,6.4],hallStyle,{
  W:[door(4.988,'bedDoor',1.18,1,1),door(-2.517,'bathDoor',1.18,1,1)],
  E:[door(4.988,'guestDoor',1.18,-1,1),door(-2.517,'spareDoor',1.18,-1,1)],
  S:[win(0,1.678,undefined,'#dbc599')],N:[win(.236,1.867,undefined,'#e2ceae')]
 },[stairsHole(1)],[stairsHole(2)])
 section('atticStair',()=>buildStairs(2))
 // Shallow cupboard underneath the attic staircase.
 box(vertical(wood),-1.324,1.419,-1.031,1.495,2.858,.119)
 group(-1.312,0,-1.111,PI,()=>{
  raised(walnut,0,1.099,0,1.143,2.169,.062)
  raised(wood,0,1.107,.093,.92,1.845,.05)
  pull(.389,1.142,.211)
  use('linen',0,1.125,.184,1.243,2.174,.383,{kind:'look',text:'Armário do corredor',hint:'Lençóis de flanela e cobertores. Preciso pôr tudo no sol antes do inverno.'})
 })
 fixture(.013,-3.41,.275,2.841)
 fixture(-.004,4.973,.243,1.481)
 // At the top of the flight the chair is just within reach of the fitting.
 fixture(1.313,-.275,.571,0,2.94,'bare','highLamp')
 variant('placedStool',()=>group(1.322,0,-1.463,PI,stool))
 wallSwitch(-2.2,-3.594,Q,'swLanding')
 carpet(0,1.334,.828,5.288,'#bbad99',0,2)
 carpet(-.058,-4.101,2.216,2.842)
 rad(.25,-6.159,0,1.589)
 table(1.681,-4.608,-Q,1.49,.542,.802,wood,undefined,()=>{
  lamp(-.373,0,.007,'upperLamp',.917,1.362,'#a99d80')
  snapshot(.323,0,.06,8,-.152)
  book(.589,0,.024,-.171)
 })
 frame(2.135,1.874,-4.568,-Q,1.367,.876,1)
 frame(-2.134,1.735,-4.818,Q,.811,.903,2)
 plant(-1.553,-5.653,.865)
 chest(-.063,5.836,PI,1.399,.426,.747,3,walnut,'upperDrawer',()=>{
  snapshot(-.438,0,0,3,.098)
  flowers(.19,0,0,1)
 })
}
export function upper(){
 landing();master();guest();bath();spare()
}

