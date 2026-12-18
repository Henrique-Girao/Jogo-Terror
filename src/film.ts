import type { Game } from './game'
import { getImage } from './assets'
import { el, moth } from './ui/icon'
import type { Voice } from './simulation/voices'
import type { Vec } from './world/plan'

interface Memory {
  image: number | string
  seconds: number
  line?: string
  spoken?: Voice
  sound?: string
  level?: number
}
const sequence: Memory[] = [
  { image: 4, seconds: 0.38, sound: 'tick' },
  { image: 10, seconds: 0.39, sound: 'breathe' },
  { image: 14, seconds: 0.39 },
  { image: 0, seconds: 0.62 },
  { image: 1, seconds: 3.1, line: 'O Blue Heron. Julho de 1989.', sound: 'dread', level: 0.18 },
  { image: 2, seconds: 3.56, line: 'Eu bebia ali quase toda noite.' },
  { image: 3, seconds: 3.26, line: '“Bota vinte na mesa.”', spoken: 'side1' },
  {
    image: 4,
    seconds: 2.73,
    line: 'Dois bêbados. Uma aposta de vinte dólares.',
    sound: 'tray',
    level: 0.23,
  },
  { image: 5, seconds: 3.81, line: '“Ele ganhou. Paga o homem, Henry.”', spoken: 'side2' },
  { image: 6, seconds: 2.77, line: 'Eu tinha o dinheiro. Não quis pagar.' },
  { image: 7, seconds: 1.23, sound: 'floor' },
  { image: 8, seconds: 1.97, line: 'Tiveram que separar a gente.', sound: 'knock' },
  { image: 9, seconds: 2.94, line: 'Eu ainda estava com tanta raiva.', sound: 'breathe' },
  {
    image: 10,
    seconds: 4.21,
    line: 'Fiquei no beco esperando até ele sair.',
    sound: 'rain',
    level: 0.24,
  },
  { image: 11, seconds: 2.19, sound: 'beat', level: 0.61 },
  { image: 12, seconds: 1.06, sound: 'stool' },
  { image: 0, seconds: 0.82, sound: 'drop', level: 0.15 },
  { image: 13, seconds: 3.8, line: 'Eu matei aquele homem.' },
  { image: 14, seconds: 2.2 },
  { image: 'art/retrato.webp', seconds: 3.7, line: 'Era ele. O homem da fotografia.', sound: 'snap' },
  { image: 'art/heron.webp', seconds: 1.82, sound: 'page' },
  {
    image: 15,
    seconds: 4.53,
    line: '“Há espaço dos dois lados de uma fotografia.”',
    spoken: 'stranger6',
  },
  {
    image: 'art/telefone.webp',
    seconds: 2.65,
    line: 'O homem do bar falou as palavras da Jo.',
    sound: 'busy',
    level: 0.19,
  },
  {
    image: 16,
    seconds: 4.35,
    line: 'O paletó era meu. Ela virou o dezesseis ao contrário.',
    sound: 'rustle',
  },
  { image: 15, seconds: 2.97, line: 'Deixou que eu procurasse um morto.' },
  { image: 0, seconds: 2.89, line: 'A Morte veio me buscar.' },
  { image: 0, seconds: 3.4, line: '“Eu nunca me engano.”', spoken: 'final' },
]
const key = (v: Memory['image']) => (typeof v === 'number' ? 'film/' + v + '.webp' : v)
export async function fall(g: Game) {
  const w = g.world,
    cam = w.camera!
  const cinema = el('#cinema')
  const images = new Map<string, HTMLImageElement>()
  const load = Promise.all(
    [...new Set(sequence.map((s) => s.image).filter(Boolean))].map(async (image) => {
      const img = await getImage(key(image))
      images.set(key(image), img)
    }),
  )
  const motion = g.cfg.motion ? 1 : 0.22
  w.mode = 'fall'
  g.hud.text('')
  g.fx('switch')
  if (!(await g.wait(g.cfg.safe ? 0.44 : 0.21, (v) => (w.socket = v * (2 - v))))) return false
  w.socket = 1
  if (!(await g.wait(0.91))) return false
  g.fx('creak')
  if (
    !(await g.wait(0.65, (v) => {
      const a = v * v
      w.camera = {
        eye: [cam.eye[0] - 0.047 * a, cam.eye[1] - 0.26 * a, cam.eye[2] + 0.18 * v],
        pitch: cam.pitch + 0.24 * a,
        yaw: cam.yaw + 0.18 * a,
        roll: -0.31 * a * motion,
        fov: 57 + v * 9,
      }
    }))
  )
    return false
  g.sound.emit('stool', 0.48, undefined, 0.73)
  if (
    !(await g.wait(1.67, (v) => {
      const a = v * (2 - v)
      const [x, y, z] = cam.eye
      const eye: Vec = [
        x - 0.047 + (1.233 - x) * v,
        y - 0.26 + (4.53 - y) * a,
        z + 0.18 + (0.616 - z) * a,
      ]
      w.camera = {
        eye,
        pitch: (cam.pitch + 0.24) * (1 - a) - 0.68 * a,
        yaw: cam.yaw + 0.18 + 0.3 * a,
        roll: -(0.31 + 0.79 * a) * motion,
        fov: 66 + 10 * v,
      }
      g.hud.shade(Math.max(0, v * 2 - 1), v * 0.62)
    }))
  )
    return false
  await load
  if (!g.active || g.s.stage !== 'fall') return false
  const gallery = document.createElement('div')
  gallery.className = 'memory'
  const caption = document.createElement('p')
  caption.className = 'memory-text'
  cinema.hidden = false
  cinema.replaceChildren(gallery, caption)
  g.sound.stopEvents()
  for (const shot of sequence) {
    const img = images.get(key(shot.image))
    if (img) gallery.replaceChildren(img)
    else gallery.replaceChildren()
    caption.textContent = shot.line || ''
    caption.hidden = !shot.line
    if (shot.spoken) g.sound.voice(shot.spoken)
    if (shot.sound) g.sound.emit(shot.sound, shot.level ?? 0.36)
    const ok = await g.wait(shot.seconds, (v, t) => {
      const envelope = Math.min(1, t * 7, (1 - v) * shot.seconds * 6)
      caption.style.opacity = String(envelope)
      gallery.style.opacity = String(
        shot.seconds < 1 && g.cfg.safe ? 0.55 : Math.min(1, 0.44 + envelope),
      )
    })
    if (!ok) return false
    if (shot.spoken) g.sound.stopVoice()
    if (shot.image === 12 || shot.image === 15) g.sound.stopEvents()
  }
  cinema.hidden = true
  cinema.replaceChildren()
  g.hud.shade(0)
  const start: Vec = [1.186, 4.27, 0.796]
  if (
    !(await g.wait(1.17, (v) => {
      const a = v * v * v
      const z = start[2] + 2.211 * v
      const step = (3.1 * (3.8 - z)) / 4.8
      w.camera = {
        eye: [start[0] + 0.14 * a, step + 0.14 + (start[1] - 2.08) * (1 - a), z],
        pitch: -0.68 - 0.64 * v,
        yaw: cam.yaw + 0.48 + v * 0.474,
        roll: -(1.1 + 1.8 * a) * motion,
        fov: 76 + v * 7,
      }
    }))
  )
    return false
  g.sound.stopEvents()
  g.fx('impact')
  cinema.hidden = false
  cinema.replaceChildren()
  g.hud.shade(1)
  if (!(await g.wait(0.287))) return false
  g.sound.stopEvents()
  return g.wait(5.3)
}

export function ending(g: Game) {
  const cinema = el('#cinema')
  cinema.hidden = false
  cinema.innerHTML = `<div class="ending">
 <div>${moth}<h1>Casa Errada</h1><span>Fim</span></div>
 <div class="closing"><p>Conceito e história original &nbsp;·&nbsp; Henrique Girão</p><p>Desenvolvimento e adaptação &nbsp;·&nbsp; Codex</p></div>
 <button class="text-btn" type="button">Voltar ao menu</button>
 </div>`
  el('button', cinema).onclick = () => g.leave()
}
