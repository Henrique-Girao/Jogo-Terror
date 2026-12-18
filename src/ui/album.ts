import { dragToRead, readingKey } from './reading'
import { between, type Snapshot, type State } from '../simulation/progress'
import { roomNames } from '../world/plan'
import { icon, pad } from './icon'
import { btn, textBtn, type Panels } from './panel'

const altered = (s: State, item: Snapshot) => item.tag === 'clock' && between(s, 'stopped', 'quiet')
function title(s: State, item: Snapshot) {
  const label = item.tag === 'clock' ? 'Para Jo' : roomNames[item.room]
  return label + '  ·  ' + (altered(s, item) ? '20:17' : item.stamp)
}
export function contactSheet(s: State) {
  if (!s.album.length)
    return '<h2>Álbum</h2><p class="jot">Não tirei nenhuma foto. Levante a câmera com V e fotografe com a ação de interagir.</p>'
  return `<h2>Álbum <small>${pad(s.album.length)} / 12</small></h2>
  <div class="contacts">${s.album
    .map((photo, i) =>
      btn(
        'instant' + i,
        `<img alt="" draggable="false" src="${photo.image}"><span>${title(s, photo)}</span>`,
        'mini-print',
      ),
    )
    .reverse()
    .join('')}</div>`
}

export async function inspectPhoto(
  ui: Panels,
  item: Snapshot,
  mode: 'kept' | 'new' | 'compare' = 'kept',
) {
  const p = ui.push('snapshot')
  const s = ui.game.s
  const removable = mode === 'kept' && item.tag !== 'clock'
  let zoom = false,
    ask = false
  function draw() {
    const desc =
      mode === 'compare'
        ? 'A foto de hoje à tarde'
        : mode === 'new'
          ? 'Cópia instantânea'
          : 'Álbum de fotografias'
    p.html(`<div class="sheet-heading">${desc}</div>
   <div class="tray ${zoom ? 'enlarged' : ''}"><div class="instant ${mode === 'new' && !zoom ? 'developing' : ''}">
     <div class="silver"><img draggable="false" alt="Foto tirada em ${roomNames[item.room]}" src="${item.image}"></div>
     <div class="margin-note">${title(s, item)}</div>
   </div></div>
   <div class="sheet-tools">${
     ask
       ? textBtn('cancel', 'Cancelar', '', true) + textBtn('remove', 'Retirar esta foto do álbum')
       : (removable ? textBtn('ask', 'Retirar') : '') +
         btn('zoom', icon('zoom') + (zoom ? 'Reduzir' : 'Ampliar') + ' <kbd>Z</kbd>', 'text-btn') +
         btn('save', icon('download') + 'Salvar foto', 'text-btn') +
         textBtn('close', mode === 'new' ? 'Guardar' : 'Voltar', 'E', true)
   }
   </div>`)
    if (zoom) dragToRead(p.find('.tray'), true)
  }
  p.press = (k) => {
    if (k === 'zoom') {
      zoom = !zoom
      draw()
    }
    if (k === 'close') {
      p.game.fx('page')
      p.finish()
    }
    if (k === 'save') {
      const a = document.createElement('a')
      a.download =
        'Casa-Errada-' + pad(s.album.indexOf(item) + 1) + '-' + item.stamp.replace(':', 'h') + '.jpg'
      a.href = item.image
      a.click()
    }
    if (k === 'ask' && removable) {
      ask = true
      draw()
    }
    if (k === 'cancel') {
      ask = false
      draw()
    }
    if (k === 'remove' && ask && removable) {
      const index = s.album.indexOf(item)
      if (index >= 0) s.album.splice(index, 1)
      p.game.fx('rustle')
      p.finish('removed')
    }
  }
  p.escape = () => p.press(ask ? 'cancel' : zoom ? 'zoom' : 'close')
  p.key = (e) => {
    if (!ask && readingKey(p.find('.tray'), e.code)) return true
    if (e.repeat) return false
    if (e.code === 'KeyZ' && !ask) {
      p.press('zoom')
      return true
    }
    if (e.code === 'KeyE' && !ask) {
      p.press('close')
      return true
    }
    return false
  }
  draw()
  return p.result
}
