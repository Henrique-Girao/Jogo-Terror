import { asset } from '../assets'
import { roomNames } from '../world/plan'
import { icon, el, arrow, pad } from './icon'
import type { Snapshot } from '../simulation/progress'
import './light-table.css'

// Titles belong to the strip, not to the last seconds of Henry's life.
// The player can only enter this viewer from the menu after the credits.
const negatives = [
  'O Blue Heron',
  'Quase toda noite',
  'Vinte dólares',
  'A aposta',
  'A bola oito',
  'A recusa',
  'Quando ele se levantou',
  'A briga',
  'Do lado de fora',
  'A espera',
  'A porta dos fundos',
  'Duas sombras',
  'O beco',
  'O homem da fotografia',
  'O outro lado da mesa',
  'O forro do paletó',
]
type Picture = { title: string; src: string; time?: string }
const reel: Picture[] = negatives.map((title, i) => ({ title, src: asset('film/' + (i + 1) + '.webp') }))

export class LightTable {
  private selected = 0
  private pictures: Picture[] = reel
  private album: Picture[]
  private image: HTMLImageElement
  private frame: HTMLElement
  private turn: (click: boolean) => void
  constructor(
    private root: HTMLElement,
    shots: Snapshot[],
    sound: (click: boolean) => void,
  ) {
    this.turn = sound
    this.album = shots.map((p) => ({
      src: p.image,
      title: p.tag === 'clock' ? 'Para Jo' : roomNames[p.room],
      time: p.stamp,
    }))
    this.root.innerHTML = `<section class="light-table" aria-label="Mesa de luz">
   <header>${arrow('back', 'Voltar')}<h2>Mesa de luz</h2><nav>
    <button type="button" data-roll="reel">Julho de 1989</button>
    ${this.album.length ? '<button type="button" data-roll="album">Meu álbum</button>' : ''}
   </nav></header>
   <div class="light-view">
    <button type="button" data-roll="prev" aria-label="Foto anterior">${icon('back')}</button>
    <figure><img draggable="false" alt=""></figure>
    <button type="button" data-roll="next" aria-label="Próxima foto">${icon('back')}</button>
   </div>
   <div class="light-legend"><span></span><p aria-live="polite"></p>
    <a hidden>${icon('download')}Salvar foto</a></div>
   <div class="film-strip-holder"><div class="contact-roll"></div></div>
  </section>`
    this.frame = el('.light-table', root)
    this.image = el<HTMLImageElement>('.light-view img', root)
    this.frame.onclick = (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('button[data-roll]')
      if (!button) return
      const which = button.dataset.roll!
      if (which === 'reel' || which === 'album') {
        this.pictures = which === 'reel' ? reel : this.album
        this.turn(true)
        this.fill()
      } else if (which === 'prev' || which === 'next') this.step(which === 'prev' ? -1 : 1)
      else {
        this.turn(false)
        this.open(Number(which))
      }
    }
    this.fill()
  }
  private fill() {
    const holder = el('.contact-roll', this.frame)
    const album = this.pictures === this.album
    this.frame.classList.toggle('light-album', album)
    for (const tab of this.frame.querySelectorAll('header [data-roll]')) {
      tab.setAttribute('aria-pressed', String((tab.getAttribute('data-roll') === 'album') === album))
    }
    holder.replaceChildren(
      ...this.pictures.map((p, i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.roll = String(i)
        button.ariaLabel = pad(i + 1) + ' · ' + p.title
        const thumb = new Image()
        thumb.draggable = false
        thumb.alt = ''
        thumb.src = p.src
        button.appendChild(thumb)
        return button
      }),
    )
    this.open(0)
  }
  private open(i: number) {
    this.selected = i
    const item = this.pictures[i]
    this.image.src = item.src
    this.image.alt = item.title
    const note = el('.light-legend', this.frame)
    el('span', note).textContent = pad(i + 1) + ' / ' + pad(this.pictures.length)
    el('p', note).textContent = item.title + (item.time ? '  ·  ' + item.time : '')
    const link = el<HTMLAnchorElement>('a', note)
    link.hidden = !item.time
    if (item.time) {
      link.href = item.src
      link.download = 'Casa-Errada-' + pad(i + 1) + '-' + item.time.replace(':', 'h') + '.jpg'
    } else link.removeAttribute('href')
    const strip = el('.contact-roll', this.frame)
    const current = strip.children[i] as HTMLElement
    strip.querySelector('[aria-current]')?.removeAttribute('aria-current')
    current.setAttribute('aria-current', 'true')
    const frame = strip.parentElement!
    frame.scrollLeft = current.offsetLeft - (frame.clientWidth - current.offsetWidth) / 2
  }
  private step(d: number) {
    const n = this.pictures.length
    this.turn(false)
    this.open((this.selected + d + n) % n)
  }
  key(e: KeyboardEvent) {
    if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD', 'Home', 'End'].includes(e.code)) {
      e.preventDefault()
      if (e.code === 'Home') this.open(0)
      else if (e.code === 'End') this.open(this.pictures.length - 1)
      else this.step(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1)
    }
  }
}
