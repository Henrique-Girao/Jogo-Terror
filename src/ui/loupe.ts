import { asset } from '../assets'
import { has, mark } from '../simulation/progress'
import { btn } from './panel'
import { clamp, type PuzzleFn } from './device'
import './loupe.css'

import { clues, marks } from './proof'
const SIZE = 1000
const HEIGHT = (SIZE * 2) / 3
const percent = (value: number) => (100 * value) / SIZE + '%'

export const loupe: PuzzleFn = (d) => {
  const s = d.game.s
  d.setup(
    'A segunda fotografia',
    'Marque os detalhes com um toque ou clique. No teclado, use as setas e E.',
    'Circule o néon à esquerda, a mesa ao fundo e os dois copos à direita.',
    'photo',
  )
  let x = 544,
    y = 234,
    grab: number | undefined,
    leaving = false
  const read = (id: string) => has(s, 'print_' + id)
  const finished = () => clues.every((clue) => read(clue.id))
  d.draw(`<div class="proof-desk">
  <div class="proof-border">
   <div class="proof-print" role="group" aria-label="Fotografia do salão. Use as setas para deslocar a lupa e E para marcar." tabindex="0">
    <img draggable="false" class="proof-base" src="${asset('art/heron.webp')}" alt="Um homem no balcão de um bar. Um letreiro, um jogo de salão e bebidas sobre o balcão.">
    ${marks()}
    <div class="proof-glass" aria-hidden="true"><canvas width="420" height="420"></canvas><span></span></div>
   </div>
   <span>FENWICK &nbsp; • &nbsp; JUL 89 &nbsp; / &nbsp; 27</span><em>17</em>
  </div>
  <aside class="proof-tools">
   <article class="proof-slip">
    <header>Notas de prova</header>
    ${clues.map((c) => `<div>${c.question}<strong data-answer="${c.id}"></strong></div>`).join('')}
   </article>
   ${btn('keep', 'Guardar foto', 'metal-key', true, true)}
  </aside>
 </div>`)
  const frame = d.find('.proof-print')
  const lens = d.find('.proof-glass')
  const source = d.find<HTMLImageElement>('.proof-base')
  const canvas = d.find<HTMLCanvasElement>('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })!
  const keep = d.find<HTMLButtonElement>('[data-do=keep]')
  function update() {
    for (const clue of clues) {
      const found = read(clue.id)
      d.find('[data-mark="' + clue.id + '"]').classList.toggle('marked', found)
      d.find('[data-answer="' + clue.id + '"]').textContent = found ? clue.answer : ''
    }
    keep.disabled = !finished()
    keep.classList.toggle('ready', !keep.disabled)
  }
  function focus() {
    lens.style.left = percent(x)
    lens.style.top = (y * 100) / HEIGHT + '%'
    if (!source.naturalWidth) return
    const w = source.naturalWidth,
      z = w / SIZE
    const sample = 117 * z
    ctx.fillStyle = '#dfd4bd'
    ctx.fillRect(0, 0, 420, 420)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, x * z - sample / 2, y * z - sample / 2, sample, sample, 0, 0, 420, 420)
  }
  function markPoint() {
    if (leaving) return
    const clue = clues.find((c) => Math.hypot((x - c.x) / (c.rx + 22), (y - c.y) / (c.ry + 33)) <= 1.11)
    if (!clue) {
      if (x > 400 && x < 646 && y > 111 && y < 404)
        d.notice('É ele. Na foto colorida, estava mais perto da câmera.')
      else if (x > 555 && x < 672 && y > 438 && y < 569)
        d.notice('Cigarro na mão esquerda. A cinza ainda não caiu.')
      else if (x < 231 && y > 264 && y < 390) d.notice('As garrafas estão do outro lado do balcão.')
      else d.notice('Nada que me ajude. Melhor olhar o restante da foto.')
      return
    }
    if (!read(clue.id)) {
      mark(s, 'print_' + clue.id)
      d.fx('rustle')
      update()
    }
    d.notice(clue.note)
  }
  const locate = (e: PointerEvent) => {
    const r = frame.getBoundingClientRect()
    x = clamp(((e.clientX - r.left) / r.width) * SIZE, 0, SIZE)
    y = clamp(((e.clientY - r.top) / r.height) * HEIGHT, 0, HEIGHT)
    focus()
  }
  frame.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || leaving) return
    e.preventDefault()
    frame.focus({ preventScroll: true })
    grab = e.pointerId
    frame.setPointerCapture(e.pointerId)
    locate(e)
  }
  frame.onpointermove = (e) => {
    if (grab === e.pointerId || (e.pointerType === 'mouse' && grab === undefined)) locate(e)
  }
  frame.onpointerup = (e) => {
    if (e.pointerId !== grab) return
    grab = undefined
    locate(e)
    const r = frame.getBoundingClientRect()
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
      markPoint()
  }
  frame.onlostpointercapture = () => {
    grab = undefined
  }
  d.press = (key) => {
    if (key !== 'keep' || !finished() || leaving) return
    leaving = true
    d.fx('page')
    d.done()
  }
  d.key = (e) => {
    const step = e.shiftKey ? 11 : 37
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') x = clamp(x - step, 0, SIZE)
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') x = clamp(x + step, 0, SIZE)
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') y = clamp(y - step, 0, HEIGHT)
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') y = clamp(y + step, 0, HEIGHT)
    else if (
      e.code === 'KeyE' ||
      e.code === 'Space' ||
      (e.code === 'Enter' && document.activeElement === frame)
    ) {
      if (!e.repeat) {
        if (finished()) d.press('keep')
        else markPoint()
      }
      return true
    } else return false
    frame.focus({ preventScroll: true })
    focus()
    return true
  }
  if (!source.complete) source.onload = focus
  update()
  focus()
}
