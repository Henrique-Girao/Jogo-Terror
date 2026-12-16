import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'
import {camera} from './east'
const pipe=mat('#7b7664',undefined,undefined,.652),bottleBrown=mat('#653b23',undefined,undefined,.6)
function equipment(){
 cyl(bottleBrown,0,.122,0,.064,.239,.064,12)
 cyl(bottleBrown,0,.254,0,.064,.036,.026,12)
 cyl(black,0,.292,0,.026,.057,.026,10)
 cyl(milk,0,.144,0,.066,.116,.066,14)
 box('#643a32',0,.144,.066,.055,.027,.007)
}
function utilityShelf(x:number,z:number,yaw:number,w=2.016,lab=false){
 group(x,0,z,yaw,()=>{
  solid(0,1.096,0,w,2.149,.601)
  for(const s of [-1,1])for(const t of [-1,1])box(pipe,s*(w/2-.031),1.062,t*.271,.054,2.133,.055)
  for(let i=0;i<5;i++){
   box(pipe,0,.126+i*.467,0,w,.035,.598)
   group(0,.146+i*.467,0,0,()=>{
    if((lab&&i>=2)||i===3) {
     const n=Math.floor(w/.286)
     for(let j=0;j<n;j++)group(w*.76*(j/(n-1)-.5),0,.066+rand(-.12,.12),rand(-.49,.31),equipment)
    } else for(let j=0;j<3;j++){
     crate(w*.316*(j-1),0,.031,w*rand(.241,.294),rand(.249,.384),rand(.323,.429),rand(-.098,.08),i===1)
    }
   })
  }
 })
}
function pipes(x1:number,x2:number,z:number){
 for(let i=0;i<3;i++){
  const c=i===1?bronze:pipe,r=i===1?.04:.057,y=2.428+i*.054
  bar(c,[x1,y,z+i*.178],[x2,y,z+i*.178],r)
  for(let t=x1+.721;t<x2;t+=1.686){
   bar(black,[t-.061,y,z+i*.178],[t+.061,y,z+i*.178],r+.014)
   cyl(steel,t,(2.695+y)/2,z+i*.178,.011,2.695-y,.011,6)
  }
 }
}
function cellar(){
 room('cellar',0,[-2.2,-6.4,3,6.4],basement,{
  W:[door(-2.512,'labDoor',1.18,1,1),arch(3.876,2.321)],
  E:[arch(-2.235,2.345),arch(4.427,2.634)],S:[win(-.397,1.427,undefined,'none',1.997,2.508)]
 },[],[stairsHole(0)])
 buildStairs(0)
 box(vertical(oak),1.318,1.344,-1,1.453,2.69,.136)
 solid(1.318,1.344,-1,1.453,2.69,.136)
 fixture(1.238,5.034,.207,3.133,2.69,'bare')
 fixture(-.801,.122,.211,2.437,2.69,'bare')
 fixture(.13,-3.289,.217,2.289,2.69,'bare')
 pipes(-2.16,2.89,5.539)
 pipes(-2.16,2.89,-4.227)
 wallSwitch(-2.2,2.2,Q,'swCellar')
 utilityShelf(-.789,-5.947,0)
 group(-1.421,0,.638,Q,()=>{
  crate(.032,0,-.091,.717,.611,.812,.121)
  crate(.018,.612,-.043,.571,.495,.546,-.227,true)
  crate(.655,0,-.052,.477,.438,.623,-.011,true)
  solid(.288,.417,0,1.224,.836,.785)
 })
 // Beam over laundry passage. A lamp can be seen from the stair.
 box(vertical(oak),-1.181,2.562,-.323,.151,.218,12.14)
 for(const s of [-1,1])block(vertical(oak),-1.181,1.279,.646+s*2.139,.179,2.556,.181)
 group(1.628,0,-5.763,0,()=>{
  for(let i=0;i<5;i++)box(vertical(i%2?pine:wood),.12*i,1.127,.107*i,.187,2.198,.053,[-.121,.16,.069])
  solid(.196,.919,.201,.742,1.831,.639)
 })
}
function washer(x:number,z:number,active=false){
 group(x,0,z,Q,()=>{
  const enamel=mat(active?'#dedfd6':'#b6b9ac',undefined,undefined,.36)
  solid(0,.591,0,.992,1.172,.892)
  rounded(enamel,0,.546,0,.977,1.061,.89,.041)
  box(black,0,.062,0,.918,.105,.845)
  box(enamel,0,1.086,-.354,.977,.308,.183)
  box(steel,0,1.169,-.236,.934,.157,.091,[.236,0,0])
  for(let i=0;i<6;i++)box(i%2===1?milk:black,-.362+.072*i,1.135,-.171,.05,.062,.051)
  cyl(black,.241,1.161,-.181,.072,.097,.072,14,[Q,0,0])
  box(milk,.241,1.161,-.127,.013,.071,.017)
  for(let j=0;j<4;j++)box(bronze,0,.155+j*.022,.451,.686,.011,.013)
  if(active){
   box(steel,0,1.078,.103,.712,.028,.537)
   box(enamel,0,1.098,.103,.673,.015,.505)
   box(black,0,1.107,.302,.192,.014,.063)
   use('washer',0,.853,0,1.019,.986,.971)
  }else{
   cyl(black,0,.566,.447,.324,.048,.317,20,[Q,0,0])
   ring(steel,0,.567,.469,.276,.049,[0,0,0],24)
   ball('#464849',0,.564,.48,.249,.074,.241,18,[Q,0,0])
   box(porcelain,.264,.551,.503,.039,.134,.038)
   look('dryer','Secadora','O aquecimento queimou no verão. Desde então, estendo a roupa aqui embaixo.',0,.643,.251,1,.944,.474)
  }
  for(const h of [.071,.267])wire(pipe,[[h,1.212,-.403],[h,1.42,-.441],[h,1.512,-.61]],.022)
 })
}
function laundry(){
 room('laundry',0,[-7.8,.14,-2.2,6.4],basement,{
  E:[arch(3.876,2.321)],W:[win(3.179,1.97,undefined,'none',1.917,2.417)],S:[win(-4.591,1.909,undefined,'none',1.971,2.494)]
 })
 washer(-7.113,3.71,true)
 washer(-7.113,2.698)
 group(-7.115,0,4.899,Q,()=>{
  block(milk,0,.786,0,.994,.383,.811)
  box('#a2a593',0,.976,0,.831,.032,.672)
  for(const s of [-1,1])for(const k of [-1,1])cyl(pipe,.412*s,.316,k*.347,.027,.625)
  cyl(pipe,0,.367,0,.047,.73)
  wire(steel,[[0,.927,-.321],[0,1.257,-.321],[0,1.317,-.073],[0,1.279,.016]],.027)
 })
 group(-7.423,1.574,3.297,Q,()=>{
  box(pine,0,0,0,2.483,.063,.332)
  for(let j=0;j<3;j++){
   const x=-.826+j*.273
   box('#436d78',x,.259,.036,.252,.422,.185)
   panel(pic('soap'),x,.261,.132,.248,.422)
  }
  for(let j=0;j<3;j++)rounded(textile(j===0?'#719886':'#c9b896'),.536,.097+j*.095,0,.592,.102,.317,.046)
 })
 utilityShelf(-3.615,.611,0,1.985)
 table(-5.962,.765,0,2.081,.982,.876,oak,undefined,()=>{
  for(let i=0;i<5;i++)rounded(textile(i%2?'#d3c2ae':'#92886b'),.458,.065+i*.099,0,.734,.11,.48,.051,-.065*i)
  note('washNote',-.308,.006,.136,-.114)
  box('#568493',-.778,.203,-.105,.233,.393,.19)
  panel(pic('soap'),-.778,.204,-.006,.228,.391)
 })
 carpet(-5.985,3.491,1.075,2.639,'#c3c6b4',Q,1,'mat2')
 for(const x of [-6.279,-3.24])cyl(pipe,x,1.151,5.691,.034,2.285)
 wire('#b9b296',[[-6.29,2.136,5.699],[-4.716,2.017,5.699],[-3.211,2.133,5.699]],.01)
 for(let i=0;i<3;i++){
  const x=-5.824+i*.991
  variant(i===0?'washDry':'linens',()=>{
   fabric(textile(i===1?'#dacdc2':'#a4b5ab'),12,9,(u,v)=>[x+u*.872-.45,.652+v*1.412,.052*Math.cos(u*22)*Math.pow(1-v,.47)+5.711])
   for(const s of [-1,1])box(oak,x+s*.364,2.076,5.692,.033,.141,.057)
  })
 }
 use('line',-4.961,1.577,5.678,2.494,1.24,.297)
 pipes(-7.674,-2.267,1.269)
 fixture(-5.613,3.308,.14,3.868,2.69,'glass')
 fixture(-3.561,1.556,.163,1.863,2.69,'bare')
 wallSwitch(-2.2,2.397,-Q,'swLaundry')
}
function darkroom(){
 const s={...basement,face:mat('#8a7863','brick',1.695)}
 room('darkroom',0,[-7.8,-6.4,-2.2,.14],s,{E:[passage(-2.512)]})
 wallSwitch(-2.2,-3.422,-Q,'swLab')
 group(-5.579,0,-5.747,0,()=>{
  table(0,0,0,3.654,1.14,.934,coffee,undefined,()=>{
   for(let i=0;i<3;i++){
    const x=.039+i*.622
    box('#f0e4cc',x,.056,.122,.561,.121,.655)
    box(i===0?'#b49f79':i===1?'#8e9791':'#796d5a',x,.119,.122,.525,.009,.609)
    box(black,x,.065,.452,.18,.063,.008)
    for(let j=0;j<=i;j++)box(milk,x+(j-i/2)*.033,.068,.459,.011,.043,.006)
    group(x,.016,-.359,0,equipment)
   }
   group(-.965,0,.021,0,()=>{
    box(black,0,.028,0,.811,.051,.818)
    box(milk,0,.068,.094,.504,.028,.505)
    box(steel,0,.661,-.333,.063,1.297,.058)
    box(black,0,.914,-.114,.212,.073,.471)
    cyl(black,0,1.087,.076,.156,.332,.146)
    cyl(steel,0,.883,.076,.164,.087,.148)
    for(let i=0;i<5;i++)cyl(black,0,.714+i*.027,.076,.089+i*.007,.022,.086+i*.008)
    cyl(steel,0,.682,.076,.098,.036)
    cyl(black,0,.627,.076,.066,.086)
    for(let j=0;j<3;j++)cyl(gilt,.119,.976+j*.074,-.275,.058,.068,.058,12,[0,0,Q])
    ring(steel,0,1.096,.076,.158,.014)
   })
   variant('print',()=>panel(pic('proof'),.031,.135,.128,.472,.34,[-Q,.098,0]))
   use('develop',-.051,.351,.086,3.442,.822,1.18,{radius:2.408})
  })
 })
 utilityShelf(-2.742,-4.948,-Q,1.876,true)
 utilityShelf(-7.321,-1.541,Q,2.218,true)
 table(-5.364,-.466,PI,2.036,.914,.872,wood,undefined,()=>{
  papers(.426,.003,.166,.168,6)
  note('chemistry',.211,.025,.142,-.143)
  camera(-.621,.008,-.168,.095)
  for(let j=0;j<3;j++)cyl(black,-.354-j*.158,.093,.179,.062,.178)
 })
 wire('#6b6550',[[-7.612,2.2,-4.239],[-5.181,2.129,-4.239],[-2.414,2.207,-4.239]],.012)
 for(let i=0;i<8;i++){
  const x=-7.31+i*.549
  group(x,1.961+Math.abs(x+5.1)*.026,-4.237,[.07,rand(-.187,.136),rand(-.08,.08)],()=>{
   box(milk,0,0,0,.332,.298,.012)
   panel(pic('p'+(i%8)),0,0,.009,.307,.276)
   box(oak,.032,.159,.028,.031,.121,.043)
  })
 }
 frame(-7.73,1.691,-3.893,Q,.481,.492,5)
 fixture(-5.094,-2.688,.236,2.643,2.69,'pendant')
 light(-5.596,1.84,-5.613,1.301,.156)
 box(emissive('#ff6542',.607),-5.647,2.077,-6.242,.476,.298,.143)
 pipes(-7.621,-2.302,-1.113)
}
export function stool(){
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   bar(oak,[s*.249,.021,.379*k],[s*.202,.842,.037*k],.032,.032,6)
   box(black,s*.245,.032,.381*k,.066,.049,.072)
  }
  bar(steel,[s*.238,.412,-.217],[s*.238,.412,.217],.014)
 }
 for(let j=0;j<3;j++)box(pine,0,.231+j*.219,.288-.09*j,.439,.045,.127)
 box(oak,0,.855,0,.521,.049,.272)
}
function shop(){
 room('shop',0,[3,.14,7.8,6.4],basement,{W:[arch(4.427,2.634)],E:[win(2.726,1.851,undefined,'none',1.973,2.516)]})
 table(7.028,3.425,-Q,3.561,1.084,.948,oak,'toolsDrawer',()=>{
  box(pipe,.717,.144,.258,.762,.252,.393)
  box('#7d3830',.717,.28,.258,.776,.084,.407)
  for(const s of [-1,1])box(gilt,.717+s*.261,.234,.468,.05,.083,.03)
  for(let j=0;j<4;j++)cyl(pipe,-1.194+j*.249,.141,-.139,.104,.26,.104,10)
  book(-.578,0,.183,.314)
  papers(-.242,.013,.124,.135,3)
  for(let j=0;j<4;j++)ring(black,.062,.015+j*.027,-.089,.156,.016)
  look('bench','Bancada','Deixei metade de um rádio em algum lugar aqui embaixo. A outra metade está funcionando na cozinha.',.342,.141,0,1.259,.485,.724)
 })
 utilityShelf(5.148,.582,0,2.965)
 utilityShelf(5.485,5.937,PI,2.297)
 variant('steps',()=>{
  group(4.126,0,1.727,.273,stool)
  use('steps',4.126,.437,1.727,.771,.914,.927)
 })
 fixture(5.663,3.367,.217,3.617,2.69,'pendant')
 wallSwitch(3,2.742,Q,'swShop')
 pipes(3.26,7.641,1.448)
}
function boiler(){
 room('boiler',0,[3,-6.4,7.8,.14],basement,{W:[arch(-2.235,2.345)],N:[win(5.264,1.723,undefined,'none',1.926,2.487)]})
 group(6.787,0,-5.194,0,()=>{
  cyl(pipe,0,.962,0,.599,1.883,.599,19)
  for(const y of [.086,.534,1.514,1.898])cyl(black,0,y,0,.61,.05,.612,20)
  ball(pipe,0,1.876,0,.621,.173,.621,19)
  panel(pic('paper'),0,1.424,.615,.322,.47)
  for(const s of [-1,1])cyl(bronze,s*.211,2.311,0,.058,.756)
  solid(0,1,0,1.195,2,1.195)
 })
 group(4.258,0,-5.411,0,()=>{
  block('#707069',0,.791,.0,1.236,1.581,1.26)
  box(black,0,.477,.632,.956,.642,.096)
  for(let j=0;j<9;j++)box(pipe,0,.281+j*.052,.698,.831,.023,.028)
  cyl(steel,0,1.118,.711,.139,.123,.136,16,[Q,0,0])
  cyl(cream,0,1.118,.777,.121,.026,.12,16,[Q,0,0])
  box(black,.01,1.132,.804,.015,.134,.011,[0,0,-.332])
  cyl(pipe,0,2.071,0,.21,1.29)
 })
 group(7.666,1.406,-2.267,-Q,()=>{
  box(pipe,0,0,0,.798,.998,.176)
  box(black,0,.044,.101,.612,.697,.074)
  for(let j=0;j<4;j++)for(const s of [-1,1]){
   box('#ac9d83',s*.216,.281-j*.157,.141,.131,.117,.022)
   box(steel,s*.071,.281-j*.157,.168,.099,.069,.061,[-.18,0,0])
  }
  box('#b99c39',0,-.373,.095,.364,.084,.029)
  for(const x of [-.26,-.13,.13,.26])cyl(pipe,x,.886,-.013,.028,.811,.028,9)
  use('breaker',0,0,.095,.945,1.111,.39)
 })
 fixture(5.567,-2.177,.169,2.734,2.69,'bare')
 pipes(3.119,7.69,-4.236)
 wallSwitch(3,-.745,Q,'swBoiler')
}
export function lower(){
 cellar();laundry();shop();darkroom();boiler()
}
