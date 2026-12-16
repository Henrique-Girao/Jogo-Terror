import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'

function telephone(){
 const ebony=mat('#201c19',undefined,undefined,.8)
 rounded(ebony,0,.044,0,.303,.077,.253,.016)
 rounded(ebony,0,.094,-.077,.251,.126,.111,.019)
 group(0,.094,.031,[-0,0,0],()=>{
  rounded(ebony,0,0,0,.269,.073,.176,.02,[.425,0,0])
  group(0,.036,-.003,.0,()=>{
   group(0,.0,0,[.419,0,0],()=>{
    box(steel,0,0,0,.124,.011,.138)
    for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
     box(porcelain,k*.035,.011,(j-1.5)*.03,.026,.024,.022)
     box(ebony,k*.035,.024,(j-1.5)*.03,.006,.001,.009)
    }
   })
  })
 })
 for(const s of [-1,1])rounded(ebony,s*.081,.164,-.079,.023,.071,.106,.008)
 moving('receiver',0,.188,-.077,'slide',undefined,[0,.097,.091],()=>{
  wire(ebony,[[-.157,.176,-.069],[-.094,.217,-.069],[0,.222,-.069],[.094,.217,-.069],[.157,.176,-.069]],.026,13,10)
  for(const s of [-1,1]){
   rounded(ebony,s*.151,.184,-.073,.073,.064,.088,.02,[0,0,-s*.4])
   cyl(ebony,s*.144,.159,-.073,.047,.034,.044,12,[0,0,-s*.4])
  }
 })
 const curve:Vec[]=[]
 for(let i=0;i<=74;i++){
  const t=i/74
  curve.push([-.175-.064*Math.sin(t*PI)+.011*Math.sin(t*PI*32),.174-.133*t-.046*Math.sin(t*PI)+.01*Math.cos(t*PI*32),-.071+t*.12])
 }
 wire(black,curve,.004,80,5)
 wire(ebony,[[-.175,.042,.052],[-.159,.04,.072],[-.128,.063,.066]],.006,8)
 use('phone',0,.121,0,.389,.313,.34)
}
export function regulator(x:number,y:number,z:number,yaw:number,id='clock'){
 group(x,y,z,yaw,()=>{
  box(coffee,0,-.274,.119,.399,.626,.149)
  box(walnut,0,-.552,.129,.445,.068,.169)
  box(walnut,0,-.612,.124,.368,.067,.166)
  box(dark,0,-.371,.195,.216,.295,.022)
  moving(id+'Pend',0,-.091,.227,'clock',undefined,undefined,()=>{
   cyl(gilt,0,-.246,.22,.008,.353)
   cyl(gilt,0,-.414,.22,.067,.023,.069,16,[Q,0,0])
   ball(bright,0,-.414,.232,.05,.05,.018)
  })
  for(const s of [-1,1])spindle(wood,s*.157,-.534,.216,[[.034,0],[.034,.038],[.024,.081],[.019,.228],[.031,.256],[.031,.356]],10)
  box(wood,0,-.538,.182,.469,.043,.168)
  cyl(wood,0,0,.156,.32,.174,.315,8,[Q,0,0])
  ring(walnut,0,0,.265,.253,.026,[0,0,0],24)
  ring(bright,0,0,.262,.219,.011,[0,0,0],32)
  cyl(cream,0,0,.25,.213,.024,.213,32,[Q,0,0])
  panel(pic('clock'),0,0,.264,.36,.36)
  for(let k=0;k<60;k++)group(0,0,0,[0,0,k*PI/30],()=>{
   box(k%5?bronze:black,0,.198,.266,k%5?.003:.006,k%5?.009:.02,.006)
  })
  moving(id+'Hour',0,0,.279,'clock',undefined,undefined,()=>box(black,0,.046,.276,.016,.141,.008))
  moving(id+'Min',0,0,.285,'clock',undefined,undefined,()=>box(dark,0,.072,.286,.01,.201,.009))
  ball(gilt,0,0,.299,.017)
  use(id,0,-.149,.188,.616,.921,.256,{radius:2.5})
 })
}
function rack(){
 cyl(coffee,0,.035,0,.224,.065,.18,12)
 spindle(wood,0,0,0,[[.152,.056],[.114,.099],[.073,.115],[.055,.172],[.071,.215],[.047,.288],[.032,1.294],[.051,1.4],[.031,1.49],[.033,1.741],[.057,1.79],[.047,1.847],[.011,1.879]])
 for(let i=0;i<6;i++)group(0,0,0,i*TAU/6,()=>{
  wire(wood,[[0,1.387,0],[0,1.49,.151],[0,1.688,.229],[0,1.722,.272],[0,1.68,.294]],.018,11)
  ball(gilt,0,1.675,.294,.024)
 })
 for(const i of [1,3])group(0,0,0,i*TAU/6,()=>{
  const c=textile(i===1?'#574e39':'#614433')
  fabric(c,19,12,(u,v)=>[.168*(1.111-v*.638)*Math.sin(u*TAU),.474+v*1.2+.044*Math.sin(u*TAU*3),.238+(.141-.101*v)*Math.cos(u*TAU)+.021*Math.sin(u*TAU*6)])
  for(const s of [-1,1])bar(c,[s*.086,1.493,.238],[s*.174,.77,.298],.104,.066)
 })
 solid(0,.917,0,.449,1.82,.462)
}
function mail(){
 variant('post',()=>{
  for(let j=0;j<3;j++)group(-.04+j*.09,.019+.003*j,5.954-.072*j,j*.45-.21,()=>{
   box(cream,0,0,0,.268,.004,.151)
   panel(pic('mail'),0,.004,0,.263,.149,[-Q,0,0])
  })
  use('mail',.059,.054,5.794,.636,.151,.513,{radius:2.46})
 })
}
export function entrance(){
 room('hall',1,[-2.2,-6.4,2.2,6.4],hallStyle,{
  N:[win(0,2.15,undefined,'#c3ab86',.767,2.582)],
  W:[arch(4.379,1.99),arch(-2.971,1.701)],
  S:[exitDoor(0,'front'),win(-1.201,.558,undefined,'none',.768,2.113),win(1.201,.558,undefined,'none',.768,2.113)],
  E:[door(5.046,'officeDoor',1.17,-1,1),arch(-3.566,2.061)]
 },[stairsHole(0)],[stairsHole(1)])
 section('stairs',()=>buildStairs(1))
 table(-1.774,1.681,Q,1.947,.51,.872,walnut,'hallDrawer',()=>{
  group(-.579,0,.038,.157,telephone)
  lamp(.014,0,-.052,'hallLamp',1.066,1.93)
  snapshot(.444,0,-.052,4,-.199)
  flowers(.736,0,-.023,.931,'#b36d58','#829378')
  papers(.325,.003,.096,.207,2)
  variant('foreign',()=>note('photo',-.312,.009,.117,-.159,'face',.132,.175))
 })
 // Salon hang, the telephone and the lamp are recognizable from the menu.
 group(-2.133,0,1.643,Q,()=>{
  frame(-.897,1.563,0,0,.461,.603,3)
  frame(-.866,2.102,.006,0,.306,.321,4)
  frame(-.232,2.042,0,0,.811,.649,5,wood)
  frame(.543,1.767,0,0,.572,.671,6)
  frame(.648,2.394,0,0,.374,.298,8)
  frame(1.079,1.659,0,0,.319,.423,7,bronze)
  look('family','Retratos','A foto da casa foi tirada antes de o carvalho cair. Ainda dá pra ver o balanço.',.534,1.757,.046,.48,.63,.118)
 })
 for(let i=0;i<5;i++){
  frame(i>=3?2.049:2.133,[1.47,1.99,2.491,3.619,4.488][i],3.109-.82*i,-Q,.558,i===3?.535:.618,[6,4,7,3,5][i],i%2?wood:walnut)
  if(i===1)frame(2.133,2.569,3.097-.82*i,-Q,.368,.363,[0,8,0,6][i],wood)
 }
 wallSwitch(-2.2,2.985,Q,'swHall')
 carpet(-.714,1.574,1.494,6.1,'#e4c7a1',0,2)
 carpet(-.164,5.692,2.08,.954,'#d7ad85',0,1,'mat2')
 group(1.747,0,5.876,-Q,rack)
 group(-1.839,0,5.895,Q,()=>{
  cyl(bronze,0,.261,0,.136,.512,.172,12)
  for(let i=0;i<3;i++){
   const r=i*.238-.313
   group((i-1)*.033,.0,.026,[i*.102,0,r],()=>{
    cyl(i===1?'#3a3c31':black,0,.438,0,.022,.666,.067,8)
    wire(wood,[[0,.759,0],[0,.863,0],[.036,.922,0],[.086,.892,0],[.085,.859,0]],.013,10)
   })
  }
  solid(0,.314,0,.337,.633,.337)
 })
 mail()
 regulator(-2.2,1.942,-.094,Q)
 frame(-2.133,1.762,-1.354,Q,.914,.624,0,coffee)
 fixture(-.562,4.486,.243,2.26)
 fixture(-.589,-1.623,.226,2.389)
 fixture(-.229,-5.287,.291,1.337)
 rad(.039,-6.057,0,1.411)
 plant(1.525,-5.705,1.165)
 chair(-1.537,-5.793,.242,wood,'#795039')
 frame(2.129,1.712,-5.418,-Q,.833,.997,2)
 carpet(-.012,-3.954,2.95,2.168,'#e4e7c8',0,1,'mat0')
 // Closed riser at the stairs to the basement leaves a clear run from the back hall.
}

