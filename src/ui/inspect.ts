import { marks } from './proof'
import { dragToRead, readingKey } from './reading'
import { asset } from '../assets'
import { papers } from '../simulation/papers'
import { icon } from './icon'
import { btn, textBtn, type Panels } from './panel'

const symbol = (id: string, back: boolean) => {
  if (id === 'tag' && back) return '<div class="balls"><i></i><i></i><i></i></div>'
  if (id === 'post' && back) return '<div class="stamp"><b>15</b>PORTLAND<br>MAINE</div>'
  if (id === 'post') return '<div class="lettermark">J</div>'
  if (id === 'negative')
    return `<div class="film-strip"><img alt="" src="${asset('art/heron.webp')}"><i>17 ◀</i></div>`
  if (id === 'tape') return `<img alt="Cassete" class="c60" src="${asset('mats/tape.webp')}">`
  if (id === 'bills') return '<div class="stamp">PAGO</div>'
  return ''
}
export function paperContent(key: string, back = false) {
  const paper = papers[key]
  const lines = back ? paper.verso! : paper.body
  const photo = paper.image && !back
  const title = back ? paper.backTitle : paper.title
  const image = photo
    ? `<img class="print" alt="${title}" draggable="false" src="${asset(paper.image!)}">`
    : ''
  const head = back ? '' : paper.head
  const foot = back ? '' : paper.foot
  return `<article class="physical paper-${paper.type} item-${key} ${back ? 'turned' : ''} ${photo ? 'front-photo' : ''}">
   ${photo && key === 'print' ? `<div class="marked-copy">${image}${marks()}</div>` : image}
   <div class="ink">
   ${paper.type === 'news' && !back ? `<div class="mast">${foot}</div>` : ''}
   ${symbol(key, back)}
   <header>${head}</header>
   ${!photo && !(key === 'post' && !back) ? `<h2>${title}</h2>` : ''}
   <div class="copy">${lines.map((line) => `<p>${line}</p>`).join('')}</div>
   ${foot && paper.type !== 'news' ? `<footer>${foot}</footer>` : ''}
   </div></article>`
}
export async function examine(ui: Panels, key: string, mustFlip = false, archive = false) {
  const p = ui.push('inspect')
  const doc = papers[key]
  let back = false,
    read = false,
    zoom = false
  const clip = new ResizeObserver(refresh)
  function refresh() {
    if (!p.live) return
    const tray = p.find('.tray')
    const more =
      p.find('.physical').getBoundingClientRect().bottom > tray.getBoundingClientRect().bottom + 3
    p.find('.read-next').hidden = !more
    tray.classList.toggle('continues', more)
  }
  p.cleanup = () => clip.disconnect()
  function draw() {
    clip.disconnect()
    const required = mustFlip && !read
    p.html(`<div class="sheet-heading"><div>${doc.tag}</div></div>
   <div class="document-view">
    <div class="tray ${zoom ? 'enlarged' : ''}" role="region" aria-label="${doc.tag}"><div class="item-wrap">${paperContent(key, back)}</div></div>
    <button type="button" data-do="scroll" class="read-next" aria-label="Ler mais abaixo" hidden><span>Ler mais</span> ${icon('back')}</button>
   </div>
   <div class="sheet-tools">
    ${doc.verso ? btn('flip', icon('flip') + (back ? 'Frente' : 'Virar') + ' <kbd>R</kbd>', 'text-btn ' + (required ? 'important' : ''), required) : ''}
    ${btn('zoom', icon('zoom') + (zoom ? 'Reduzir' : 'Ampliar') + ' <kbd>Z</kbd>', 'text-btn')}
    ${!required ? textBtn('take', archive ? 'Voltar' : 'Guardar', 'E', true) : ''}
   </div>`)
    const tray = p.find('.tray')
    clip.observe(tray)
    clip.observe(p.find('.item-wrap'))
    tray.onscroll = refresh
    refresh()
    if (zoom) dragToRead(tray, !!doc.image && !back)
  }
  p.press = (action) => {
    if (action === 'scroll') {
      const tray = p.find('.tray')
      tray.scrollBy(0, Math.max(tray.clientHeight * 0.82, tray.clientHeight - 56))
      refresh()
    } else if (action === 'flip' && doc.verso) {
      back = !back
      read = true
      zoom = false
      p.game.fx('page')
      draw()
    } else if (action === 'zoom') {
      zoom = !zoom
      draw()
    } else if (action === 'take') {
      if (mustFlip && !read) {
        p.press('flip')
        return
      }
      p.game.fx('page')
      p.finish()
    }
  }
  p.escape = () => p.press(zoom ? 'zoom' : 'take')
  p.key = (e) => {
    if (readingKey(p.find('.tray'), e.code)) return true
    if (e.repeat) return false
    if (e.code === 'KeyR') {
      p.press('flip')
      return true
    }
    if (e.code === 'KeyZ') {
      p.press('zoom')
      return true
    }
    if (e.code === 'KeyE') {
      p.press('take')
      return true
    }
    return false
  }
  draw()
  return p.result
}
