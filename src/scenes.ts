import {MathUtils} from 'three'
import type {Game} from './game'
import {guestReady,arrival} from './render/house'
import {voices} from './simulation/voices'
import {actions,type Cue,type Puzzle} from './simulation/story'
import {has,mark,normal,between,since,until} from './simulation/progress'
import {aim,dist,viewpoint,direction} from './simulation/walk'
import {type Vec} from './world/plan'
import {el,icon,moth} from './ui/icon'
import {fall,ending} from './film'

type Scene=Extract<Cue,{kind:'scene'}>['key']
const {clamp,lerp}=MathUtils
const ease=(t:number)=>t*t*(3-2*t)
const mix=(p:Vec,q:Vec,t:number)=>p.map((v,i)=>lerp(v,q[i],t)) as Vec
export class Scenes {
 liveView=false
 private stormTimer=0
 private nextStorm=36
 private nextNoise=19
 private glimpse?:{key:'man'|'windowFigure',watched:number,away:number}
 private fright=0
 private stalk=0
 private fadeLight=0
 private runningOut=false
 private inCamera=false
 private darkFloor=0
 constructor(private g:Game){}
 get w(){return this.g.world}
 get s(){return this.g.s}
 get cinema(){return el('#cinema')}
 reset(){
  this.liveView=false
  this.fright=this.stalk=this.stormTimer=this.fadeLight=0
  this.glimpse=undefined
  this.nextStorm=26;this.nextNoise=25;this.runningOut=false
  this.cinema.hidden=true;this.cinema.replaceChildren()
  if(this.s.stage==='danger')this.armDanger()
 }
 cancel(name:Puzzle){
  if(name==='bulb'){this.w.mode='free';this.w.camera=undefined;this.w.climbing=false}
 }
 private async blink(change:()=>void,speed=.44){
  const g=this.g
  if(!await g.wait(speed,v=>g.hud.shade(ease(v))))return false
  change()
  return g.wait(speed*1.14,v=>g.hud.shade(1-ease(v)))
 }
 async play(id:Scene):Promise<boolean>{
  const g=this.g,w=this.w
  switch(id){
   case 'visitor':case 'visitor2':case 'visitor3':return this.encounter(id)
   case 'depart':return this.depart()
   case 'compose':g.lens.toggle();return true
   case 'exposure':return g.lens.shoot()
   case 'revisit':return g.lens.compare()
   case 'plate':{
    w.lamp=1
    const ok=await g.wait(.86)
    w.lamp=0;return ok
   }
   case 'dark':{
    w.mode='fade'
    if(!await g.wait(.82,v=>g.hud.shade(v)))return false
    g.sound.fx('tray')
    w.dark=.54
    if(!await g.wait(.84))return false
    const ok=await g.wait(.96,v=>{w.dark=.54*(1-v);g.hud.shade(1-v)})
    w.mode='free';return ok
   }
   case 'bright':{
    g.sound.hush(2.1)
    const ok=await g.wait(.66,v=>{w.dark=.86*(1-v);w.blue=0})
    w.mode='free';return ok
   }
   case 'breathe':
    g.sound.emit('floor',.63,[3.4,3.6,4.9]);g.hud.caption('Passos em direção ao quarto')
    return true
   case 'hide':return this.hide()
   case 'bulb':return this.climb()
   case 'fall':return fall(g)
   case 'finish':g.finish();return true
   default:return true
  }
 }
 credits(){ending(this.g)}
 private async climb(){
  const g=this.g,w=this.w
  w.mode='fade'
  const lamp=g.house.focus.find(f=>f.id==='highLamp')!.at
  const feet:Vec=[1.30,4.709,-2.554]
  const reach:Vec=[1.288,5.181,-.866]
  const facing=aim(reach,[lamp[0],lamp[1]-.044,lamp[2]])
  // Start looking down at the same folding steps that Henry carried up.
  // Both views point south, on the same side of the yaw discontinuity.
  const low=aim(feet,[1.322,3.74,-1.463])
  if(!await this.blink(()=>{
   w.climbing=true
   w.camera=g.cfg.motion?{eye:feet,...low,fov:64}:{eye:reach,...facing,fov:58}
   g.fx('stool')
  },.29))return false
  if(!await g.wait(.57))return false
  let footfall=0
  return g.wait(g.cfg.motion?2.32:1.02,v=>{
   if(v>.25+footfall*.34&&footfall<2){
    g.sound.emit(footfall++?'wood2':'wood1',.41,undefined,.86)
   }
   if(!g.cfg.motion)return
   const t=ease(v)
   const p=mix(feet,reach,t)
   const weight=ease(clamp((v-.13)/.32,0,1))+ease(clamp((v-.51)/.32,0,1))
   p[1]=feet[1]+.5*(reach[1]-feet[1])*weight
   const turn=ease(clamp((v-.17)/.83,0,1))
   w.camera={eye:p,pitch:lerp(low.pitch,facing.pitch,turn),yaw:lerp(low.yaw,facing.yaw,t),
    roll:.019*Math.sin(weight*Math.PI),fov:64-8*t}
  })
 }
 private async encounter(id:Scene){
  const g=this.g,w=this.w
  this.clearEvents()
  w.mode='talk'
  const last=id==='visitor3',back=id==='visitor2'
  const seat:Vec=back?[-.44,0,4.99]:[-.963,0,last?1.57:1.039]
  const at:Vec=back?[-.527,0,2.725]:[-.119,0,last?3.216:3.674]
  const focus:Vec=[at[0],1.697,at[2]]
  const b=aim([at[0],1.9,at[2]],viewpoint(seat))
  if(!await this.blink(()=>{
   w.setPose(seat,focus)
   const eye=viewpoint(seat)
   w.actor={at,yaw:b.yaw+Math.PI,gait:0,light:last?.927:.769,tilt:back?.46:.1}
   w.camera={eye,...aim(eye,focus),fov:back?50:last?45:54}
   w.dark=back?.49:.36
   g.sound.emit('appear',back?.47:.38)
  },back?.18:.42))return false
  g.hud.caption(back?'Uma respiração atrás de mim':'Os ruídos da casa ficam distantes',2.1)
  return g.wait(.46)
 }
 private async depart(){
  const g=this.g,w=this.w,last=this.s.stage==='declare'
  if(w.actor)w.actor.tilt=.49
  if(!await g.wait(.43,v=>{g.hud.shade(ease(v));w.dark=.49+.51*v}))return false
  w.actor=undefined;w.camera=undefined;w.mode='fade'
  if(!await g.wait(.31))return false
  const ok=await g.wait(last?.61:.5,v=>{g.hud.shade(1-v);w.dark=1-v*(last?.14:1)})
  return ok
 }
 private clearEvents(){
  this.w.storm=this.w.shake=this.w.edge=this.w.blue=this.w.red=0
  this.w.actor=undefined;this.w.dark=0
  this.fright=this.stormTimer=this.fadeLight=0
  this.glimpse=undefined
  this.g.hud.shade(0)
 }
 calm(){
  this.clearEvents()
  this.g.sound.stopEvents()
  this.s.motion.television=0
  this.s.motion.receiver=0
  this.s.off=[]
 }
 armDanger(){
  this.runningOut=false
  this.stalk=0
  this.s.areaTime=0
  this.w.actor=undefined;this.w.mode='free'
  this.w.camera=undefined
  this.s.flash=false
  this.g.hud.shade(0,.39,.32)
 }
 private async hide(){
  const g=this.g,w=this.w,s=this.s
  this.runningOut=true
  w.mode='hidden'
  if(!await this.blink(()=>{
   const eye:Vec=[4.886,4.464,1.289]
   w.camera={eye,...aim(eye,[4.18,4.99,3.597]),fov:64}
   w.actor={at:[2.48,3.1,4.868],yaw:2.62,gait:1,light:.17,tilt:.36}
   w.dark=.04
   g.fx('creak')
  },.34))return false
  const p=g.ui.push('holding')
  p.escape=undefined
  p.html(`<div class="slats"><i></i></div><div class="breath">
    <span class="whisper" aria-live="polite"></span>
    <span class="listen">Espere os passos pararem.</span>
    <button type="button" class="hold-air"><i></i><span>${g.input.touch?'Segure aqui':'Segure Espaço'}</span></button>
    </div>`)
  this.liveView=true
  let held=false,dt=0,miss=0,present=false,leaving=false,grace=0,lastStep=-1
  const control=p.find('.hold-air')
  control.onpointerdown=e=>{control.setPointerCapture(e.pointerId);held=true}
  control.onpointerup=control.onpointercancel=()=>{held=false}
  p.key=e=>{
   if(e.code==='Space'||e.code==='KeyE'){g.input.keys.add(e.code);return true}
   return false
  }
  const assist=s.deaths>=2
  const arrive=3.76,hold=assist?2.5:4.16,exit=arrive+hold
  p.tick=delta=>{
   dt+=delta
   const t=ease(clamp(dt/arrive,0,1))
   const actor=w.actor!
   const pressed=held||g.input.held
   const progress=clamp((dt-arrive)/hold,0,1)
   control.classList.toggle('pressed',pressed)
   if(!present&&dt>=arrive){
    present=true
    p.find('.listen').textContent='Prenda o fôlego.'
    g.sound.hush(.71)
    g.hud.caption('Os passos cessaram.')
    g.sound.voice('wait')
    p.find('.whisper').textContent='“'+voices.wait[1]+'”'
   }
   if(!present){
    actor.at=mix([2.51,3.1,4.846],[4.56,3.1,2.389],t)
    actor.at[2]+=.32*Math.sin(t*Math.PI)
    actor.yaw=2.37+t*.56;actor.light=.19+t*.35
    if(Math.floor(dt/.79)!==lastStep){
     lastStep=Math.floor(dt/.79);g.sound.emit('wood'+lastStep%4,.59,actor.at,.74)
    }
    if(dt>2.56)p.find('.listen').textContent='Quando ele parar, segure.'
   }else if(dt<exit){
    actor.gait=0
    actor.tilt=.48+ease(progress)*.58
    actor.at[2]=2.389-.175*progress
    p.find('.hold-air i').style.width=progress*100+'%'
    if(pressed){miss=Math.max(0,miss-delta*.54);grace=.23}
    else if((grace-=delta)<0)miss+=delta
    const tolerance=assist?1.92:1.16
    g.hud.shade(0,.28+miss*.26,miss/tolerance)
    if(miss>=tolerance){g.sound.stopVoice();p.finish('lost');return}
   }else{
    if(!leaving){
     p.find('.whisper').textContent=''
     leaving=true;p.find('.listen').textContent='Respire devagar.'
     g.sound.stopVoice();g.fx('breathe');control.hidden=true
    }
    const t=ease(clamp((dt-exit)/2.71,0,1))
    actor.at=mix([4.56,3.1,2.2],[2.34,3.1,4.83],t)
    actor.yaw=2.91-t*2
    actor.gait=.76
    actor.light=.5*(1-t)
    if(t>=1)p.finish()
   }
  }
  const result=await p.result
  this.liveView=false
  g.sound.stopVoice()
  if(!result)return false
  if(result==='lost'){await this.retry();return false}
  if(!await this.blink(()=>{
   this.exitCloset()
   s.motion.wardrobe=s.motion.wardrobeR=0
   g.fx('latch')
  },.44))return false
  return true
 }
 private exitCloset(){
  const w=this.w
  w.camera=w.actor=undefined
  w.mode='free'
  w.setPose([4.846,3.1,2.627],[2.28,4.39,4.994])
  this.runningOut=false;this.clearEvents()
 }
 private async retry(){
  const g=this.g,w=this.w,s=this.s
  this.runningOut=true
  w.mode='hidden'
  g.sound.emit('appear',.71)
  if(!await g.wait(.46,v=>{w.shake=.86*v;g.hud.shade(v,.6,.68)}))return false
  s.deaths++
  this.cinema.hidden=false
  this.cinema.innerHTML='<div class="lost"><h2>Ele me ouviu.</h2><p>Entre no guarda-roupa. Quando os passos pararem, segure o fôlego.</p></div>'
  if(!await g.wait(2.47))return false
  this.cinema.hidden=true;this.cinema.replaceChildren()
  this.exitCloset()
  w.setPose([4.92,3.1,2.438],[4.94,4.06,1.19])
  s.motion.wardrobe=s.motion.wardrobeR=s.motion.guestDoor=1
  this.armDanger()
  g.save()
  return true
 }

 /** The first apparition waits beyond a blind turn. Upstairs the figure
  * stays at the glass until the player looks away, approaches or takes a photo. */
 private sightings(dt:number){
  const w=this.w,s=this.s
  const eye=w.eye,feet=s.pose.at
  const cellar=s.stage==='lookup'&&w.room==='cellar'&&feet[1]<-2.65
  const landing=s.stage==='overlay'&&w.room==='landing'&&feet[1]>1.91&&feet[1]<3.27
  const key=cellar?'man':landing?'windowFigure':undefined
  if(this.glimpse&&this.glimpse.key!==key)this.dismiss(false)
  if(!key)return
  if(!this.glimpse){
   if(s.seen.includes(key))return
   this.glimpse={key,watched:0,away:0}
   w.actor=cellar?
    {at:[-.694,-2.85,4.133],yaw:-2.18,gait:0,tilt:.72,light:.265}:
    {at:[.305,3.1,-5.31],yaw:2.49,gait:0,tilt:.11,light:.29}
   this.g.sound.emit(cellar?'breathe':'floor',cellar?.55:.45,w.actor.at,.77)
   this.g.hud.caption(cellar?'Uma respiração perto da escada':'O assoalho range junto à janela')
  }
  const look=this.glimpse,figure=w.actor!
  const [x,y,z]=figure.at
  const spotted=w.sees([x,y+1.62,z])
  if(spotted){
   look.away=0
   look.watched+=dt
   if(look.watched>=.18&&!s.seen.includes(key))s.seen.push(key)
  }else if(look.watched>0)look.away+=dt

  const attention=ease(clamp((look.watched-.39)/(cellar?1.54:2.25),0,1))
  const yaw=Math.atan2(eye[0]-x,eye[2]-z)-figure.yaw
  const turn=Math.atan2(Math.sin(yaw),Math.cos(yaw))
  figure.turn=clamp(turn,-1.36,1.36)*attention
  figure.tilt=cellar?.72-.58*attention:.11+.431*attention
  if(dist(figure.at,feet)<1.57||cellar&&look.watched>3.9||look.away>.36&&look.watched>.18){
   if(!s.seen.includes(key))s.seen.push(key)
   this.dismiss(spotted)
  }
 }
 dismiss(flicker:boolean){
  const look=this.glimpse
  if(!look)return
  if((flicker||look.watched>0)&&!this.s.seen.includes(look.key))this.s.seen.push(look.key)
  if(flicker){
   this.fadeLight=.52
   this.g.sound.emit('snap',.29,this.w.actor?.at,.84)
  }
  this.w.actor=undefined
  this.glimpse=undefined
 }

 explore(dt:number){
  const s=this.s,w=this.w,g=this.g
  const {at}=s.pose
  if(s.stage==='danger'){
   const limit=13+s.deaths*4
   this.stalk=s.areaTime/limit
   const f=clamp((this.stalk-.41)/.54,0,1)
   if(f>0){
    w.actor={at:mix([1.05,3.1,4.99],[3.91,3.1,3.607],f),yaw:2.062,gait:.9,light:.3+f*.31,tilt:.13}
    if(Math.floor((s.areaTime-dt)*1.42)!==Math.floor(s.areaTime*1.42))g.sound.emit('wood2',.73,w.actor.at,.74)
   }
   g.hud.shade(0,.27+.51*f,f)
   if(s.areaTime>=limit&&!this.runningOut)void this.retry()
   return
  }
  if(!has(s,'defer')&&s.stage==='home'&&at[1]>1.17&&at[1]<3.16&&Math.abs(at[0]-1.32)<.72){
   void g.run(actions(s,'highLamp'));return
  }
  if(guestReady(s)&&dist(arrival,at)<1.74){
   void g.run(actions(s,'visitor'));return
  }
  if(s.stage==='home'&&!has(s,'mail')&&s.elapsed>10&&w.room==='hall'&&!s.seen.includes('doormat')){
   s.seen.push('doormat')
   g.hud.note('As cartas caíram no capacho, junto à porta da frente.',5)
  }
  if(normal(s))return
  if(this.fadeLight>0){
   this.fadeLight-=dt
   w.dark=clamp(this.fadeLight*3,0,.86)*(g.cfg.safe?.43:.95)
   w.shake=.09*w.dark
  }
  this.sightings(dt)
  if(this.stormTimer>0){
   this.stormTimer-=dt
   w.storm=Math.max(0,Math.sin(this.stormTimer*4.9))**2*.95
  }else w.storm=0
  if((this.nextStorm-=dt)<=0){
   this.nextStorm=26+Math.random()*24
   this.stormTimer=.61
   void g.wait(.784).then(v=>{if(v&&!normal(s))g.sound.emit('thunder',.27)})
  }
  if((this.nextNoise-=dt)<=0){
   this.nextNoise=17+Math.random()*26
   const upstairs:Vec=at[1]<2?[.79,3.22,2.433]:[-.44,.34,4.3]
   const roll=Math.random()
   if(roll<.36){g.sound.emit('pipe',.44,[-2.1,-2,-1.4]);g.hud.caption('Três pancadas nos canos')}
   else if(roll<.71){g.sound.emit('steps',.57,upstairs,.736);g.hud.caption(at[1]<2?'Passos no andar de cima':'Passos no hall')}
   else g.sound.emit('floor',.44,upstairs,.67)
  }
  const once=(key:string,when:boolean,doIt:()=>void)=>{
   if(when&&!s.seen.includes(key)){s.seen.push(key);doIt()}
  }
  once('initial',s.stage==='wind'&&at[1]>1.81,()=>{
   g.sound.emit('creak',.51,[4.94,4.4,6.31]);s.motion.guestDrawer=1
  })
  once('print',s.stage==='signal'&&w.room==='living',()=>{
   g.sound.emit('pipe',.43,[.1,-1.1,2.01]);g.hud.caption('O encanamento bate três vezes')
  })
  once('room',s.stage==='portrait'&&w.room==='hall',()=>{
   g.sound.emit('letter',.239,[-1.66,.86,1.87],.7);s.motion.hallDrawer=1
  })
  once('pitchblack',s.stage==='blackout'&&at[1]<-1.44,()=>{
   g.sound.emit('creak',.82,[.13,.98,5.98],.85);g.hud.caption('Uma porta se abre no térreo')
   s.motion.officeDoor=1
  })
  once('spare',s.stage==='archive'&&at[1]>3.06,()=>{
   g.sound.emit('steps',.36,[5.09,3.12,-2.63]);s.motion.archiveDrawer=1
  })
  once('echo',s.stage==='desk'&&w.room==='study',()=>{
   s.motion.officeDoor=0;this.fadeLight=.54
   g.sound.emit('latch',.57,[2.26,.98,5.06])
   g.hud.caption('A porta se fecha')
  })
  w.red=w.room==='darkroom'&&s.stage==='expose'?1:0
  once('negative',s.stage==='expose'&&w.room==='darkroom',()=>{
   this.fadeLight=.73;g.fx('reverse');s.motion.labDoor=0
   g.hud.caption('O trinco do laboratório')
  })
  once('coat',s.stage==='coat'&&at[1]>1.64,()=>{
   s.motion.guestDoor=1;g.sound.emit('water',.29,[4.96,4.61,1.09]);g.hud.caption('Pingos no assoalho')
  })
  once('attic',s.stage==='attic'&&w.room==='attic',()=>{
   g.sound.emit('reverse',.231,[-.4,6.8,-5.2])
   this.fadeLight=.64;s.motion.atticDrawer=1
  })
  once('lost',s.stage==='listen'&&w.room==='landing'&&at[1]<3.29,()=>{
   g.sound.emit('steps',.68,[-1.4,6.4,1.94]);g.hud.caption('Alguém ficou no sótão')
  })
  once('window',s.stage==='files'&&w.room==='study'&&s.areaTime>2.76,()=>{
   s.motion.recordsDrawer=1;this.fadeLight=.59
   g.sound.emit('open',.61,[2.95,.83,2.12])
  })
  once('voice',s.stage==='tune'&&w.room==='hall',()=>{
   g.sound.emit('reverse',.29,[-1.7,.88,2.26])
   void g.run([{kind:'line',voice:'mirror'}])
  })
  once('photo',s.stage==='overlay'&&w.room==='spare',()=>{
   this.fadeLight=.81;g.sound.emit('snap',.58,[7.19,4.2,-2.62])
  })
  once('final',s.stage==='prepare'&&w.room==='dining',()=>{
   this.fadeLight=1.4;g.sound.emit('pipe',.63,[.41,.31,5.89])
   g.hud.caption('Três batidas junto à entrada')
  })
 }
}
