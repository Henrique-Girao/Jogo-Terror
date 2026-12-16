import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'
import { carpet,border,frame,snapshot,lamp,flowers,plant,pull,drawer,leg,table,chest,book,papers,note,shelf,crate,mug,chair,rad } from './furniture'
import {recorder} from './living'
const counterTop=paint(stone,{color:'#d2c8ae',spec:.38,scale:.64}), enamel=mat('#e6e0cc',undefined,undefined,.47)
function counter(w:number,height=.91,doors=2,drawerTop=true,top=true,m:M=oak,d=.652){
 const hh=height-(drawerTop?.294:.141)
 block(vertical(m),0,height/2,-.025,w,height-.086,d-.066)
 box(coffee,0,.044,0,w-.097,.089,d-.105)
 for(let j=0;j<doors;j++){
  const x=w*((j+.5)/doors-.5),dx=w/doors
  raised(m,x,.088+hh/2,d/2-.04,dx-.016,hh-.019,.022)
  pull(x+(j%2===0?1:-1)*(dx/2-.071),.088+hh-.114,d/2+.005)
  if(drawerTop)drawer(x,height-.138,d/2-.027,dx-.008,.145,.33,m)
 }
 if(top){
  box(counterTop,0,height-.032,0,w+.005,.061,d+.054)
  detail(46,()=>panel(counterTop,0,height,0,w,d+.053,[-Q,0,0]))
 }
}
function overhead(x:number,z:number,yaw:number,w:number,n=2){
 group(x,1.441,z,yaw,()=>{
  box(oak,0,.456,0,w,.902,.329)
  box(wood,0,.898,0,w+.044,.108,.373)
  for(let j=0;j<n;j++){
   const u=w*((j+.5)/n-.5)
   raised(oak,u,.436,.17,w/n-.013,.836,.031)
   pull(u+(j%2?-1:1)*(w/n/2-.078),.146,.223)
  }
 })
}
function plate(x:number,y:number,z:number,r=.139,m:M=enamel){
 group(x,y,z,0,()=>{
  spindle(m,0,0,0,[[0,0],[.69*r,.004],[r,.027],[r,.034],[.83*r,.027],[.65*r,.015],[0,.014]],17)
  ring('#647b66',0,.028,0,r*.882,.003,[-Q,0,0],20)
 })
}
function sink(){
 counter(1.372,.822,2,false,false)
 for(const s of [-1,1]){
  box(counterTop,s*.447,.861,0,.478,.094,.687)
  box(counterTop,0,.861,s*.294,.42,.098,.098)
 }
 box(steel,0,.806,0,.441,.026,.503)
 for(const s of [-1,1]){
  box(steel,.206*s,.869,0,.019,.108,.488)
  box(steel,0,.868,s*.239,.402,.105,.011)
 }
 wire(steel,[[0,.89,-.297],[0,1.207,-.297],[0,1.236,-.083],[0,1.162,-.066]],.016,17,10)
 for(const s of [-1,1]){
  cyl(steel,s*.121,.952,-.288,.032,.092,.023)
  bar(steel,[s*.119,.999,-.289],[s*.191,1.009,-.25],.016)
 }
 variant('dirty',()=>{
  plate(.024,.825,.018,.171)
  ball('#994630',.015,.845,.046,.077,.007,.04)
  plate(.012,.843,-.015,.151)
  mug(.022,.875,.054,'#8f3a2c')
 })
 variant('clean',()=>{
  for(let i=0;i<3;i++)group(-.427,.934,i*.061-.026,[-1.265,0,0],()=>plate(0,.024,.069,.143))
  mug(-.566,.91,.193,'#8f3a2c')
 })
 for(const s of [-1,1])bar(steel,[-.531,.943,s*.185],[-.311,.943,s*.185],.007)
 for(let i=0;i<6;i++){
  const z=i*.071-.167
  wire(steel,[[-.543,.945,z],[-.514,.973,z+.014],[-.443,.944,z],[-.369,.974,z+.017],[-.31,.939,z]],.005,8,4)
 }
 cyl('#659778',.368,1.028,-.176,.053,.237,.034)
 cyl(porcelain,.368,1.157,-.176,.027,.032)
 box('#caa944',.352,.933,-.014,.11,.042,.078)
 use('sink',0,.997,.011,1.175,.362,.778)
}
function fridge(){
 const shell=mat('#dbd9be',undefined,undefined,.344)
 rounded(shell,0,.927,-.06,.897,1.823,.756,.049)
 solid(0,.906,0,.896,1.821,.833)
 box(black,0,.067,.304,.773,.124,.039)
 box('#51534a',0,.962,.32,.824,1.704,.026)
 for(let j=0;j<5;j++){
  const y=.239+j*.29
  box(milk,0,y,.34,.834,.046,.05)
  for(let i=0;i<4;i++)cyl(pick(['#996341','#b49a55','#695c44']),-.283+.178*i,y+.103,.331,.045,.17,.051,8)
 }
 rounded(shell,0,1.594,.371,.913,.516,.163,.038)
 box(steel,.333,1.554,.481,.053,.316,.074)
 moving('icebox',-.448,.546,.387,'hinge',-1.407,undefined,()=>{
  rounded(shell,0,.716,.368,.912,1.186,.169,.032)
  box(steel,.329,.967,.481,.067,.517,.1)
  for(let i=0;i<3;i++)group(-.188+.146*i,1.095-.123*i,.468,[0,0,.186-.157*i],()=>{
   panel(pic('p'+(6+i)),0,0,0,.142,.13)
   cyl(i%2?gilt:'#923f33',0,.06,.009,.022,.02,.02,9,[Q,0,0])
  })
 })
 panel(pic('calendar'),-.157,1.579,.458,.352,.379)
 use('fridge',0,.977,.316,1.022,1.708,.539)
}
function cooker(){
 block(enamel,0,.473,0,.877,.87,.658)
 box(black,0,.489,.341,.708,.472,.041)
 border(steel,0,.48,.366,.68,.453,.042,.038)
 box('#393a36',0,.467,.371,.563,.292,.012)
 bar(black,[-.332,.716,.417],[.332,.716,.417],.031)
 box(steel,0,.897,0,.891,.06,.671)
 box(enamel,0,1.01,-.283,.887,.215,.102)
 for(const x of [-.295,-.172,.172,.295]){
  cyl(black,x,1.041,-.207,.042,.051,.042,12,[Q,0,0])
  box(steel,x,1.04,-.18,.019,.061,.01,[0,0,rand(-1,1)])
 }
 box(black,0,1.055,-.224,.154,.058,.023)
 for(const s of [-1,1])for(const j of [-1,1]){
  cyl(black,s*.208,.93,j*.127,.128,.017,.128,16)
  for(const r of [.058,.09,.114])ring('#494c48',s*.208,.947,j*.127,r,.01)
 }
 const pot=mat('#923e29',undefined,undefined,.553)
 cyl(pot,.206,1.04,.131,.144,.191,.161,22)
 cyl('#aa5032',.206,1.14,.131,.154,.006)
 ring(steel,.206,1.144,.131,.159,.008,[-Q,0,0],22)
 for(const s of [1,-1])box(black,.206+.174*s,1.088,.131,.091,.024,.053)
 variant('lid',()=>{
  ball(pot,.206,1.15,.131,.162,.045,.162,16)
  cyl(black,.206,1.204,.131,.038,.033)
 })
 variant('fire',()=>ring(emissive('#fb491f',1.993),.206,.952,.131,.151,.014))
 use('stove',0,.823,.055,1.016,.963,.767)
 box(milk,0,1.946,-.114,.994,.153,.525)
 box(milk,0,2.247,-.18,.566,.602,.219)
 box(steel,0,1.909,.16,.981,.032,.053)
}
function supplies(x:number,y:number,z:number,label:string,w:number,h:number,d:number,angle=0){
 group(x,y,z,angle,()=>{
  box(label==='milk'?'#d1d9e0':'#bd9a61',0,h/2,0,w,h,d)
  panel(pic(label),0,h/2,d/2+.002,w,h)
  if(label==='milk')box('#e5e7dd',0,h+.013,0,w*.75,.026,d*.6)
 })
}
function groceries(){
 for(const x of [-.157,.162]){
  const k=mat('#bc854f','plaster',.55)
  box('#684833',x,.024,0,.271,.042,.239)
  for(const s of [-1,1]){
   box(k,x+.135*s,.177,0,.004,.354,.238)
   box(k,x,.177,s*.117,.269,.357,.005)
   wire(k,[[x-.074,.348,s*.081],[x-.059,.452,s*.081],[x+.054,.447,s*.081],[x+.072,.339,s*.081]],.009,9,6)
  }
 }
 supplies(-.153,.172,.014,'milk',.124,.253,.123,.114)
 supplies(.183,.104,-.028,'flour',.174,.334,.103,-.05)
 cyl('#c8a36e',.178,.327,.063,.031,.353,.039,9,[.112,.03,-.432])
 ball('#d0a56d',.255,.492,.079,.039,.061,.039,9,[.112,.03,-.432])
 use('bags',0,.228,.016,.745,.605,.439)
}
export function kitchenRooms(){
 setRoom('pantry',1,-4.147,-6.4,-2.2,-4.416)
 divider(-4.147,-4.416,-2.2,-4.416,[door(-3.166,'pantryDoor',1.096,1,1)],kitchen)
 divider(-4.147,-6.4,-4.147,-4.416,[],kitchen)
 group(-3.174,0,-4.416,PI,()=>divider(-.9735,0,.9735,0,[passage(-.008,1.096)],kitchen))
 group(-4.147,0,-5.408,Q,()=>divider(-.992,0,.992,0,[],kitchen))
 shelf(-3.184,-6.074,0,1.572,2.168,5,oak,(i,w)=>{
  if(i===0){crate(-.253,0,0,.672,.317,.29);crate(.392,0,.014,.436,.28,.242,.084);return true}
  if(i===2){
   variant('stored',()=>supplies(.212,.001,.052,'flour',.167,.283,.121))
   supplies(-.514,.004,-.021,'soap',.194,.24,.155)
   return true
  }
  if(i===3){
   supplies(-.502,0,-.02,'label',.209,.261,.151,.077)
   variant('spareBulb',()=>{
    const c='#cd9b4b'
    box(c,.342,.101,.068,.134,.211,.133)
    ball(porcelain,.342,.226,.068,.055,.082,.055)
    box(milk,.342,.115,.138,.12,.106,.011)
    cyl(gilt,.342,.118,.147,.038,.01,.035,10,[Q,0,0])
    use('bulb',.342,.142,.056,.395,.36,.339)
   })
   return true
  }
  for(let j=0;j<6;j++){
   const x=-w*.405+j*.227
   if(i===1||j%2===0)supplies(x,.004,.044,pick(['coffee','flour','soup']),.148,rand(.148,.28),.128,rand(-.12,.12))
   else {
    cyl('#805940',x,.086,.016,.075,.172,.075,10)
    cyl(bronze,x,.188,.016,.077,.029,.077,10)
   }
  }
  return true
 })
 use('pantry',-3.233,1.035,-5.861,1.109,.392,.415)
 fixture(-3.134,-5.134,.211,1.465)
 room('kitchen',1,[-7.8,-6.4,-2.2,.3],kitchen,{
  N:[win(-5.523,1.791,undefined,'blind',1.098,2.464)],E:[arch(-2.971,1.701)],S:[arch(-6.272,1.349)],W:[win(-4.259,1.234,undefined,'#a88750',1.061,2.473)]
 })
 group(-7.103,0,-5.836,0,fridge)
 group(-5.504,0,-5.95,0,sink)
 group(-6.478,0,-5.95,0,()=>counter(.576,.91,1))
 group(-4.531,0,-5.95,0,()=>counter(.566,.91,1))
 group(-7.348,0,-4.367,Q,()=>{
  counter(1.632,.91,3)
  supplies(.501,.915,-.131,'coffee',.118,.201,.118)
  supplies(.326,.915,-.122,'soup',.121,.159,.111)
  for(let i=0;i<4;i++)plate(-.409,.916+.025*i,-.091)
  mug(-.109,.912,.146,enamel)
 })
 group(-7.35,0,-3.107,Q,cooker)
 group(-7.348,0,-1.465,Q,()=>{
  counter(2.405,.91,4)
  group(-.451,.913,.018,0,()=>recorder('radio',.638))
  group(.531,.91,-.072,0,()=>{
   rounded('#bcbaa5',0,.145,0,.336,.291,.257,.042)
   for(const v of [-1,1])box(black,0,.289,v*.053,.233,.016,.034)
   cyl(black,.04,.121,.131,.038,.033,.036,9,[Q,0,0])
  })
  note('recipe',.088,.914,.139,.122,'paper',.161,.213)
 })
 overhead(-7.486,-1.426,Q,2.287,4)
 wallSwitch(-2.2,-1.832,-Q,'swKitchen')
 group(-4.898,0,-2.343,0,()=>{
   counter(1.142,.908,2,true,true,wood,.766)
   variant('bags',()=>group(.047,.916,.044,.027,groceries))
   box(pine,-.361,.926,-.034,.286,.036,.453,.061)
   for(let i=0;i<3;i++)ball(i===0?'#9d3628':'#788339',-.373+.068*Math.sin(i*4),.996,-.102+.069*i,.06,.056,.061)
 })
 table(-3.706,-.312,PI,1.977,.713,.786,oak,undefined,()=>{
  flowers(.676,0,-.099,.78,'#935039','#798977')
  book(-.601,.0,.059,.09,'#633c23')
  mug(-.29,0,.015,'#ac9761')
 })
 chair(-3.89,-1.12,-.061)
 frame(-3.729,1.771,.226,PI,.893,.691,2)
 fixture(-4.97,-2.277,.633,3.078,2.938,'pendant')
 fixture(-5.929,-4.744,.198,2.59)
 frame(-2.265,1.57,-.856,-Q,.492,.577,'calendar',wood)
}

