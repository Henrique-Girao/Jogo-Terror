import { asset } from '../assets'
import { papers } from '../simulation/papers'
import { icon } from './icon'
import { btn,textBtn,type Panels } from './panel'

const symbol=(id:string,back:boolean)=>{
 if(id==='tag'&&back)return '<div class="balls"><i></i><i></i><i></i></div>'
 if(id==='post'&&back)return '<div class="stamp"><b>15</b>PORTLAND<br>MAINE</div>'
 if(id==='post')return '<div class="lettermark">J</div>'
 if(id==='negative')return `<div class="film-strip"><img alt="" src="${asset('art/heron.webp')}"><i>17 ◀</i></div>`
 if(id==='tape')return `<img alt="Cassete" class="c60" src="${asset('mats/tape.webp')}">`
 if(id==='bills')return '<div class="stamp">PAGO</div>'
 return ''
}
export function paperContent(key:string,back=false){
 const paper=papers[key]
 const lines=back?paper.verso!:paper.body
 const photo=paper.image&&!back
 const title=back?paper.backTitle:paper.title
 const head=back?'':paper.head
 const foot=back?'':paper.foot
 return `<article class="physical paper-${paper.type} item-${key} ${back?'turned':''} ${photo?'front-photo':''}">
   ${photo?`<img class="print" alt="${title}" draggable="false" src="${asset(paper.image!)}">`:''}
   <div class="ink">
   ${paper.type==='news'&&!back?`<div class="mast">${foot}</div>`:''}
   ${symbol(key,back)}
   <header>${head}</header>
   ${!photo&&!(key==='post'&&!back)?`<h2>${title}</h2>`:''}
   <div class="copy">${lines.map(line=>`<p>${line}</p>`).join('')}</div>
   ${foot&&paper.type!=='news'?`<footer>${foot}</footer>`:''}
   </div></article>`
}
export async function examine(ui:Panels,key:string,mustFlip=false,archive=false){
 const p=ui.push('inspect')
 const doc=papers[key]
 let back=false,read=false,zoom=false
 function draw(){
  const required=mustFlip&&!read
  p.html(`<div class="sheet-heading"><div>${doc.tag}</div></div>
   <div class="tray ${zoom?'enlarged':''}"><div class="item-wrap">${paperContent(key,back)}</div></div>
   <div class="sheet-tools">
    ${doc.verso?btn('flip',icon('flip')+(back?'Frente':'Virar')+' <kbd>R</kbd>','text-btn '+(required?'important':''),required):''}
    ${btn('zoom',icon('zoom')+(zoom?'Reduzir':'Ampliar')+' <kbd>Z</kbd>','text-btn')}
    ${!required?textBtn('take',archive?'Voltar':'Guardar','E',true):''}
   </div>`)
  if(!zoom)return
  const tray=p.find('.tray')
  let x=0,y=0
  tray.scrollLeft=(tray.scrollWidth-tray.offsetWidth)/2
  tray.onpointerdown=e=>{
   if(e.pointerType==='touch')return
   tray.setPointerCapture(e.pointerId)
   x=e.clientX;y=e.clientY
  }
  tray.onpointermove=e=>{
   if(!tray.hasPointerCapture(e.pointerId))return
   tray.scrollBy(x-e.clientX,y-e.clientY);x=e.clientX;y=e.clientY
  }
 }
 p.press=action=>{
  if(action==='flip'&&doc.verso){
   back=!back;read=true;zoom=false
   p.game.fx('page');draw()
  }else if(action==='zoom'){zoom=!zoom;draw()}
  else if(action==='take'){
   if(mustFlip&&!read){p.press('flip');return}
   p.game.fx('page');p.finish()
  }
 }
 p.escape=()=>p.press(zoom?'zoom':'take')
 p.key=e=>{
  if(e.repeat)return false
  if(e.code==='KeyR'){p.press('flip');return true}
  if(e.code==='KeyZ'){p.press('zoom');return true}
  if(e.code==='KeyE'){p.press('take');return true}
  if(zoom&&e.code.startsWith('Arrow')){
   const d=e.code.slice(5)
   p.find('.tray').scrollBy(d==='Left'?-90:d==='Right'?90:0,d==='Up'?-90:d==='Down'?90:0);return true
  }
  return false
 }
 draw()
 return p.result
}

