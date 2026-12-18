import { asset } from '../assets'
import { action, type PuzzleFn } from './device'

/** The layer the player can wipe sits above the marks on the back of the silvering. */
export const mist: PuzzleFn = (d) => {
  d.setup(
    'O espelho',
    'Passe a mão no vidro embaçado. Arraste ou segure Espaço.',
    'Limpe o centro. O desenho está atrás do vidro. Se preferir, use o botão abaixo.',
  )
  d.draw(`<div class="mirror-rim">
  <div class="mirror-pane">
   <img alt="" draggable="false" src="${asset('art/mirror-steam.webp')}">
   <svg class="marks" role="img" aria-label="Um televisor com o número zero seis e sete riscos à direita" viewBox="0 0 500 650">
    <g stroke="currentColor" opacity=".82" stroke-linecap="round" fill="none">
     <path stroke-width="11" d="M103 409 Q88 363 97 262 Q99 242 121 240 Q212 231 277 240 Q293 242 297 257 Q306 341 301 393 Q297 408 284 408 Q154 411 111 401 M158 179 L206 236 L247 176"/>
     <path stroke-width="14" d="M155 274 C132 279 121 359 143 371 C173 389 205 273 159 274 M253 268 C218 277 190 370 225 374 C245 378 271 327 249 319 C234 313 218 325 213 340"/>
     <path stroke-width="10" d="M337 261 L331 319 M361 252 L353 321 M381 257 L376 310 M405 265 L398 312 M324 294 L410 278 M345 350 L341 389 M381 345 L372 392"/>
     <path stroke-width="3" d="M141 368 Q145 401 142 470 M223 375 L225 417 M289 401 Q289 423 284 455 M382 273 L389 225 M334 314 Q352 356 343 451"/>
    </g></svg>
    <canvas width="500" height="650" aria-label="Vidro coberto de vapor"></canvas>
   </div></div>
   ${action('sweep', 'Limpar o vidro')}`)
  const canvas = d.find<HTMLCanvasElement>('canvas'),
    c = canvas.getContext('2d')!
  const film = c.createLinearGradient(39, 0, 478, 500)
  film.addColorStop(0, '#9aa199')
  film.addColorStop(0.29, '#c2c3ae')
  film.addColorStop(0.73, '#8a928c')
  film.addColorStop(1, '#788383')
  c.fillStyle = film
  c.fillRect(0, 0, 500, 650)
  let random = 1996
  function rand() {
    random = (Math.imul(1664525, random) + 1013904223) >>> 0
    return random / 4294967296
  }
  for (let j = 0; j < 14500; j++) {
    const x = rand() * 500,
      y = rand() * 650,
      r = rand() ** 5 * 2.5 + 0.36
    const dark = rand() * 0.14
    c.fillStyle = 'rgba(37,42,36,' + dark + ')'
    c.beginPath()
    c.ellipse(x, y, r, r * 1.3, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = 'rgba(255,247,219,' + (dark + 0.03) + ')'
    c.fillRect(x - r * 0.32, y + r * 0.43, r * 0.84, r * 0.58)
  }
  c.globalCompositeOperation = 'destination-out'
  let done = false,
    key = false,
    automatic = false,
    travel = 0
  let from: number[] | undefined
  const swept = new Set<number>()
  function wipe(x: number, y: number) {
    if (done) return
    if (!from) from = [x, y]
    c.lineCap = 'round'
    for (let j = 0; j < 5; j++) {
      const shift = (j - 2) * 21
      c.beginPath()
      c.lineWidth = j === 4 ? 39 : 49
      c.strokeStyle = 'rgba(0,0,0,.89)'
      c.moveTo(from[0] + shift * 0.09, from[1] + shift)
      c.lineTo(x + shift * 0.09, y + shift)
      c.stroke()
    }
    from = [x, y]
    for (let i = 0; i < 60; i++) {
      const a = 103 + (i % 10) * 32.5,
        b = 215 + Math.floor(i / 10) * 38
      if (((x - a) / 43) ** 2 + ((y - b) / 70) ** 2 < 1) swept.add(i)
    }
    if (swept.size >= 41) {
      done = true
      canvas.classList.add('clear')
      d.notice('Zero seis. Sete riscos. Não consigo apagar.')
      d.find<HTMLButtonElement>('[data-do=sweep]').innerText = 'Anotar'
      d.fx('tick')
    }
  }
  function dab(e: PointerEvent) {
    const b = canvas.getBoundingClientRect()
    const x = ((e.clientX - b.left) / b.width) * 500,
      y = ((e.clientY - b.top) / b.height) * 650
    if (from) {
      const [a, v] = from,
        n = Math.ceil(Math.hypot(x - a, y - v) / 18)
      for (let j = 1; j < n; j++) wipe(a + ((x - a) * j) / n, v + ((y - v) * j) / n)
    }
    wipe(x, y)
  }
  canvas.onpointerdown = (e) => {
    if (done) return
    canvas.setPointerCapture(e.pointerId)
    from = undefined
    d.fx('rustle')
    dab(e)
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) dab(e)
  }
  canvas.onpointercancel = canvas.onpointerup = () => {
    from = undefined
  }
  function release(e: KeyboardEvent) {
    if (e.code === 'Space') key = false
  }
  window.addEventListener('keyup', release)
  d.dispose = () => window.removeEventListener('keyup', release)
  d.key = (e) => {
    if (e.code !== 'Space') return false
    if (!e.repeat) {
      if (done) d.press('sweep')
      else {
        key = true
        d.fx('rustle')
      }
    }
    return true
  }
  d.press = (id) => {
    if (id !== 'sweep') return
    if (done) {
      d.fx('page')
      d.done(0.22)
    } else {
      automatic = true
      d.fx('rustle')
    }
  }
  d.tick = (dt) => {
    if ((!key && !automatic) || done) return
    const next = travel + dt
    while (travel < next && travel < 3.8) {
      travel += 0.011
      const u = travel / 3.1
      wipe(250 - Math.cos(u * Math.PI * 4) * 186, 197 + u * 262 + Math.sin(u * 10) * 8)
    }
  }
}
