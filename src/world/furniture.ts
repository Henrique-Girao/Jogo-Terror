import {PI,Q,TAU, mat, paint, wood, walnut, coffee, pine, oak, plank, gilt, bright, steel, bronze, black, porcelain, milk, dark, cream, green, floral, brick, linoleum, stone, ceiling, rug, textile, vertical, unshadow, emissive, pic, setRoom, section, group, detail, noCast, moving, variant, solid, use, look, light, day, box, block, panel, rounded, cyl, ring, ball, spindle, bar, wire, fabric, rand, pick, type M, type Finish} from './build'
import {type Room,type Vec} from './plan'
import {room,hallStyle,common,kitchen,basement,upstairs,bathStyle,win,door,passage,arch,exitDoor,gap,divider,raised,fixture,wallSwitch,stairsHole,buildStairs,surface} from './architecture'

export function carpet(x:number,z:number,w:number,d:number,color='#fff6e9',yaw=0,repeat=1,map='rug') {
 group(x,.011,z,yaw,()=>{
  box(coffee,0,-.006,0,w-.012,.009,d-.012)
  detail(30,()=>panel(paint(rug,{color,map,scale:[w,d/repeat]}),0,0,0,w,d,[-Q,0,0]))
  for(const s of [-1,1]){
   box(textile('#b9a383'),0,-.006,s*(d/2+.013),w-.044,.006,.037)
   for(let j=0;j<Math.round(w*23);j++)box('#917b5c',-w/2+.049+j*.043,-.003,s*(d/2+.017),.006,.002,.034)
  }
 })
}
export function border(m:M,x:number,y:number,z:number,w:number,h:number,t=.04,d=.038){
 for(const s of [1,-1]){
  box(m,x,y+s*(h/2-t/2),z,w,t,d)
  box(vertical(m),x+s*(w/2-t/2),y,z,t,h-2*t,d)
 }
}
export function frame(x:number,y:number,z:number,yaw:number,w:number,h:number,img:number|string,decor:M=walnut,tilt=0) {
 group(x,y,z,[tilt,yaw,0],()=>{
  const s=Math.min(w,h),t=Math.min(.051,s*.067)
  box(coffee,0,0,.009,w,h,t*.47)
  border(decor,0,0,.012+t*.52,w,h,t,t*.83)
  border(gilt,0,0,.012+t*.74,w-t*1.55,h-t*1.55,t*.27,t*.53)
  border(decor,0,0,.012+t*.61,w-t*.47,h-t*.47,t*.28,t*.85)
  const print=typeof img==='string'?img:'p'+img, matboard=(typeof img==='number'&&img>2)||typeof img==='string'
  const q=t*(matboard?3.31:2.02)
  if(matboard)panel(cream,0,0,.012+t*.37,w-2*t,h-2*t)
  if(s>.42)detail(21,()=>panel(pic(print),0,0,.013+t*.38,w-q,h-q))
  else panel(pic(print),0,0,.013+t*.38,w-q,h-q)
 })
}
export function snapshot(x:number,y:number,z:number,img:number|string=6,yaw=.08) {
 group(x,y,z,yaw,()=>{
  box(coffee,0,.069,-.047,.051,.15,.018,[-.41,0,0])
  frame(0,.119,0,0,.19,.237,img,bronze,-.176)
 })
}
export function lamp(x:number,y:number,z:number,bulb?:string,scale=1,strength=1.46,base:M=gilt,shade='#ffe5a2') {
 group(x,y,z,0,()=>{
  cyl(coffee,0,.014,0,.123,.029,.116,20)
  spindle(bronze,0,0,0,[[.111,.026],[.098,.044],[.068,.054],[.06,.071],[.031,.09],[.031,.138]],16)
  spindle(base,0,0,0,[[.028,.077],[.07,.103],[.094,.156],[.105,.202],[.099,.232],[.072,.269],[.039,.318],[.032,.339]],16)
  for(const k of [.092,.32])ring(bright,0,k,0,k>.3?.036:.055,.006)
  cyl(bronze,0,.383,0,.019,.128)
  ball(emissive('#ffe2a1',1.5),0,.492,0,.063,.081,.063)
  const shadeM=emissive(shade,.76)
  noCast(()=>{
   const r=(u:number,v:number)=>.228-.103*v+.0075*Math.cos(u*TAU*36)
   fabric(shadeM,72,5,(u,v)=>[Math.sin(u*TAU)*r(u,v),.435+.25*v,Math.cos(u*TAU)*r(u,v)])
   for(const v of [0,1])ring(emissive('#b27235',.49),0,.435+.25*v,0,(v?.126:.23),.009,[-Q,0,0],36)
   for(let j=0;j<3;j++){
    const a=j*TAU/3
    bar(bronze,[0,.643,0],[Math.sin(a)*.12,.683,Math.cos(a)*.12],.004)
   }
   cyl(bronze,0,.631,0,.008,.156)
   ball(gilt,0,.716,0,.018,.028,.018)
  })
  light(0,.492,0,strength*.74,.115,bulb)
  if(bulb)use(bulb,0,.397,0,.357,.611,.357,{kind:'switch'})
 },[scale,scale,scale])
}
export function flowers(x:number,y:number,z:number,scale=1,color='#b9866a',vase:M=porcelain) {
 group(x,y,z,0,()=>{
  spindle(vase,0,0,0,[[.054,0],[.067,.014],[.079,.09],[.074,.151],[.037,.183],[.04,.245],[.047,.248],[.046,.259],[.04,.261]],14)
  for(let i=0;i<9;i++){
   const a=i*2.431,b=rand(-.016,.014),r=(i+1)*.017
   const dx=Math.cos(a)*r,dz=Math.sin(a)*r,h=.539-r*.7+b
   bar('#455226',[0,.21,0],[dx,h,dz],.004,.002,5)
   group(dx*.52,.317+b,dz*.52,-a+Q,()=>{
    fabric('#52632f',3,3,(u,v)=>[(u-.5)*.049*Math.sin(v*3.12),v*.079-.098*v*v-.008*u*(1-u),v*.116])
   })
   for(let j=0;j<5;j++){
    const ang=j*TAU/5
    ball(i%3===0?'#eddba8':color,dx+.028*Math.cos(ang),h+.007*Math.sin(i*j),dz+.028*Math.sin(ang),.024,.027,.017,5,[0,-ang,.54])
   }
   ball('#936126',dx,h+.014,dz,.021,.024,.022,6)
  }
 },[scale,scale,scale])
}
export function plant(x:number,z:number,scale=1,y=0,pot:M='#8b482c') {
 group(x,y,z,0,()=>{
  spindle(pot,0,0,0,[[.126,.006],[.146,.041],[.197,.323],[.22,.323],[.22,.397],[.184,.397]],16)
  cyl('#392b1e',0,.355,0,.194,.032)
  ring(coffee,0,.012,0,.153,.017)
  for(let i=0;i<21;i++){
   const a=i*2.4,h=rand(.14,.97),r=rand(.21,.54)
   group(0,.345,0,a,()=>{
    const c=pick(['#49572a','#516c33','#627443','#5a6232','#35462b'])
    const line=(t:number)=>h*(1-Math.pow(1-t,2))-.324*t**4
    bar('#31401c',[0,0,0],[0,line(.45),r*.36],.008,.004,5)
    fabric(c,4,8,(u,v)=>[(u-.5)*Math.sin(v*3.11)*.177,line(v)-Math.abs(u-.5)*.047*Math.sin(v*PI),r*(.79*v+.26*v*v)])
   })
  }
 },[scale,scale,scale])
 if(y<.1)solid(x,y+.25*scale,z,.375*scale,.49*scale,.375*scale)
}
export function pull(x:number,y:number,z:number,m:M=gilt) {
 box(bronze,x,y,z,.061,.043,.013)
 cyl(m,x,y,z+.017,.01,.047,.013,8,[Q,0,0])
 ball(m,x,y,z+.046,.024,.024,.017)
}
export function drawer(x:number,y:number,z:number,w:number,h:number,d:number,m:M,id?:string,inside?:()=>void) {
 group(x,y,z,0,()=>{
  const face=()=>{
   box(m,0,0,0,w,h,.044)
   border(m,0,0,.023,w-.035,h-.035,.024,.02)
   if(w>.75){for(const s of [-1,1])pull(s*w*.314,0,.048)}
   else pull(0,0,.046)
   if(id){
    box(oak,0,-h*.395,-d/2,w-.04,.023,d)
    for(const s of [-1,1])box(oak,s*(w*.5-.027),0,-d/2,.023,h*.82,d)
    box(oak,0,0,-d+.016,w-.053,h*.83,.03)
    use(id,0,0,.028,w,h,.11,{kind:'drawer'})
    inside?.()
   }
  }
  if(id)moving(id,0,0,0,'slide',undefined,[0,0,d*.803],face)
  else face()
 })
}
export function leg(x:number,y:number,z:number,h:number,m:M=walnut,thick=1){
 group(x,y,z,0,()=>{
  spindle(m,0,0,0,[[.037,0],[.043,.032],[.029,.07],[.021,.121],[.033,.302],[.042,.346],[.032,.377],[.044,.393],[.049,.421],[.049,.46],[.04,.485],[.039,.525],[.052,.56],[.052,.61]],9)
  box(vertical(m),0,.648,0,.107,.136,.107)
 },[thick,h/.716,thick])
}
export function table(x:number,z:number,yaw:number,w:number,d:number,h=.793,m:M=walnut,id?:string,top?:()=>void) {
 group(x,0,z,yaw,()=>{
  solid(0,h/2,0,w-.045,h,d-.031)
  for(const i of [-1,1])for(const j of [-1,1])leg(i*(w/2-.113),0,j*(d/2-.108),h-.075,m,Math.min(d*1.78,1))
  box(m,0,h-.09,-d/2+.102,w-.147,.138,.049)
  for(const i of [-1,1])box(m,i*(w/2-.104),h-.108,0,.081,.136,d-.13)
  if(id)drawer(0,h-.148,d/2-.088,w-.332,.162,d-.138,m,id)
  else box(m,0,h-.105,d/2-.102,w-.133,.126,.055)
  box(m,0,h-.052,0,w-.045,.038,d-.045)
  box(m,0,h-.026,0,w,.041,d)
  detail(42,()=>panel(m,0,h,0,w,d,[-Q,0,0]))
  if(top)group(0,h,0,0,top)
 })
}
export function chest(x:number,z:number,yaw:number,w=1.291,d=.576,h=.952,n=4,m:M=wood,id?:string,top?:()=>void,inside?:()=>void) {
 group(x,0,z,yaw,()=>{
  solid(0,h/2,0,w,h,d)
  for(const s of [-1,1]){
   for(const t of [-1,1])ball(m,s*(w/2-.088),.055,t*(d/2-.08),.065,.057,.065,7)
   box(vertical(m),s*(w/2-.058),h/2,0,.065,h-.063,d-.031)
  }
  box(coffee,0,h/2,-d/2+.028,w-.076,h-.105,.047)
  box(m,0,.127,0,w,.103,d)
  box(m,0,.193,0,w-.036,.031,d-.011)
  const l=(h-.279)/n
  for(let j=0;j<n;j++)drawer(0,h-.066-l*(j+.5),d*.5-.039,w-.2,l-.012,d-.078,m,j===0?id:undefined,j===0?inside:undefined)
  box(m,0,h-.064,0,w-.013,.035,d-.018)
  box(m,0,h-.026,0,w+.039,.043,d+.032)
  detail(37,()=>panel(m,0,h,0,w+.038,d+.029,[-Q,0,0]))
  if(top)group(0,h,0,0,top)
 })
}
export const books=['#732f27','#343e33','#354251','#626447','#914a39','#996e3a','#8d7142','#3f2721','#434b32','#9c9372']
export function book(x:number,y:number,z:number,yaw=0,color=pick(books),w=.171,d=.242,h=.044){
 group(x,y,z,yaw,()=>{
  box(color,0,.006,0,w,.012,d)
  box('#ccb88d',0,h/2,0,w-.014,h-.013,d-.012)
  box(color,0,h-.006,0,w,.012,d)
  box(color,-w*.5,h/2,0,.016,h,d)
  box(gilt,-w*.37,h+.0001,0,.003,.001,d-.02)
  box(gilt,0,h+.0002,-d*.15,w*.55,.001,.006)
 })
}
export function papers(x:number,y:number,z:number,yaw=0,n=3) {
 for(let i=0;i<n;i++)group(x+rand(-.031,.031),y+.003*i+.002,z+rand(-.023,.023),yaw+rand(-.16,.16),()=>{
  box(pick(['#d9c6a4','#efddb6','#d8d5c6']),0,0,0,.21,.003,.268)
  if(i===n-1)panel(pic('paper'),0,.002,0,.209,.266,[-Q,0,0])
 })
}
export function note(id:string,x:number,y:number,z:number,yaw:number,cover='paper',w=.218,d=.279){
 group(x,y+.006,z,yaw,()=>{
  box(unshadow(cream),0,0,0,w,.009,d)
  panel(unshadow(pic(cover)),0,.006,0,w-.007,d-.008,[-Q,0,0])
  use(id,0,.029,0,w+.085,.124,d+.062)
 })
}
export function shelf(x:number,z:number,yaw:number,w=1.384,h=2.128,n=5,m:M=walnut,fill?:(i:number,w:number,d:number,H:number)=>boolean|void,depth=.381) {
 group(x,0,z,yaw,()=>{
  const d=depth,H=(h-.175)/n
  block(vertical(m),0,h/2,-d/2+.023,w,h-.087,.042)
  solid(0,h/2,0,w,h,d)
  for(const s of [-1,1])box(vertical(m),s*(w/2-.029),h/2,0,.066,h-.05,d)
  box(m,0,h-.048,0,w+.1,.099,d+.048)
  box(m,0,h-.121,0,w+.03,.044,d+.026)
  box(m,0,.081,0,w+.025,.148,d+.028)
  for(let i=0;i<n;i++){
   const y=.116+i*H
   box(m,0,y,0,w,.037,d)
   group(0,y+.021,0,0,()=>{
    if(fill?.(i,w-.128,d,H))return
    let x=-w/2+.082
    const style=rand(0,1)
    while(x<w/2-.153){
     const thick=rand(.032,.077),height=H*rand(.61,.862),c=pick(books)
     const z=rand(.062,.12)
     if(rand()<.095&&x<w/2-.33){x+=.095;continue}
     box(c,x+thick/2,height/2,z-.112,thick-.002,height,.224)
     box('#d3c5a9',x+thick/2,height+.0001,z-.112,thick*.77,.001,.199)
     const col=style>.42?gilt:'#c6b485'
     box(col,x+thick/2,height*.737,z+.001,thick*.79,.012,.003)
     box(col,x+thick/2,height*.152,z+.001,thick*.91,.006,.003)
     if(rand()>.43)box(col,x+thick/2,height*.643,z+.001,thick*.72,.004,.003)
     x+=thick
    }
   })
  }
 })
}
export function crate(x:number,y:number,z:number,w=.496,h=.38,d=.393,yaw=0,label=false){
 group(x,y,z,yaw,()=>{
  const c=mat(pick(['#bd996c','#bc945f','#aa855a','#937450']),'plaster',1)
  box(c,0,h/2,0,w,h,d)
  box('#967247',0,h,0,.067,.004,d+.002)
  box('#876340',0,h-.041,d/2+.001,.065,.082,.004)
  if(label){
   panel(pic('label'),-.055,h*.452,d/2+.003,w*.413,.087)
  }
 })
}
export function mug(x:number,y:number,z:number,m:M=porcelain,yaw=0,coffee=true) {
 group(x,y,z,yaw,()=>{
  spindle(m,0,0,0,[[.038,.002],[.044,.009],[.049,.103],[.043,.103],[.04,.032],[0,.031]],14)
  ring(m,.049,.056,0,.029,.008,[0,0,0],10)
  if(coffee)cyl('#341809',0,.083,0,.042,.002)
 })
}
export function chair(x:number,z:number,yaw=0,m:M=wood,c='#895d46'){
 group(x,0,z,yaw,()=>{
  solid(0,.36,0,.427,.72,.431)
  for(const s of [-1,1]){
   leg(s*.198,0,.192,.419,m,.42)
   bar(m,[s*.202,0,-.18],[s*.205,1.014,-.273],.024,.031)
   bar(m,[s*.2,.178,-.18],[s*.2,.178,.184],.016)
  }
  box(m,0,.403,0,.466,.08,.462)
  rounded(textile(c),0,.468,0,.45,.082,.446,.033)
  for(let i=-2;i<=2;i++)bar(m,[i*.063,.467,-.195],[i*.073,.945,-.247],.011,.016)
  box(m,0,.937,-.265,.471,.097,.082,[-.07,0,0])
  box(m,0,.56,-.214,.428,.032,.043)
  box(m,0,.994,-.271,.496,.022,.092)
 })
}
export function rad(x:number,z:number,yaw:number,w:number) {
 group(x,0,z,yaw,()=>{
  solid(0,.311,0,w,.622,.188)
  const n=Math.round(w/.083)
  for(let j=0;j<n;j++){
   box(milk,(j-(n-1)/2)*.083,.329,0,.059,.542,.171)
   box('#c7b9a0',(j-(n-1)/2)*.083,.335,.075,.032,.37,.036)
  }
  for(const y of [.131,.542])bar(milk,[-w*.5-.014,y,0],[w*.5+.031,y,0],.033)
  for(const s of [-1,1])cyl(milk,s*(w*.5-.052),.045,0,.031,.097)
  cyl(bronze,w/2+.043,.338,0,.019,.506)
  cyl(porcelain,w/2+.043,.607,0,.044,.046)
 })
}

