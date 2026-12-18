import { getImage } from '../assets'
import { btn, numKeys } from './panel'
import { screws, dial, range, action, repeat, clamp, type PuzzleFn } from './device'
import { canRingEvan, addPage } from '../simulation/progress'
import { reception, frequencies } from '../simulation/radio'
import { type Voice } from '../simulation/voices'
import { icon } from './icon'

export const screen: PuzzleFn = (d) => {
  d.setup(
    'O televisor',
    'Gire o seletor de canais. Alguma coisa está tentando entrar no ar.',
    'Procure o canal 6. Ajuste a estabilidade em 7 para segurar a imagem e desligue o aparelho.',
  )
  let channel = 3,
    vhold = 2,
    t = 0,
    lock = 0,
    acc = 0,
    closed = false,
    queued = false,
    closeTime = 0
  const tuned = () => channel === 6 && vhold === 7
  d.draw(`<div class="tube-case">${screws}
  <div class="tube-bezel"><div class="tube-face"><canvas width="320" height="240"></canvas><i></i></div></div>
  <div class="tube-controls">
  <div class="tuner"></div>
  <label>Estabilidade ${range('vhold', 0, 10, vhold)}<output>2</output></label>
  <div class="grille"></div>${action('off', 'Desligar')}</div></div>`)
  const draw = () => {
    d.find('.tuner').innerHTML = dial('channel', 'Canal ' + channel, 23 + channel * 45)
  }
  draw()
  const canvas = d.find<HTMLCanvasElement>('canvas'),
    ctx = canvas.getContext('2d')!
  const noise = ctx.createImageData(320, 240)
  const safe = d.game.cfg.safe
  let feed: HTMLImageElement | undefined, close: HTMLImageElement | undefined
  void getImage('art/hall.webp').then((x) => (feed = x))
  void getImage('art/telefone.webp').then((x) => (close = x))
  function hint() {
    if (!tuned()) {
      lock = 0
      closeTime = 0
    }
    d.notice(
      channel === 6
        ? tuned()
          ? 'É o meu hall. De onde vem essa imagem?'
          : 'Dá para ver uma sala. Falta acertar a estabilidade.'
        : 'Só chuvisco.',
    )
  }
  function set(n: number) {
    if (queued || closed) return
    channel = n > 8 ? 2 : n
    draw()
    d.fx('static')
    hint()
  }
  d.input = (_, n) => {
    if (queued || closed) return
    vhold = n
    d.find('output').innerText = String(n)
    d.fx('click')
    hint()
  }
  function powerOff() {
    closed = true
    d.find('.tube-face').classList.add('collapse')
    d.fx('switch')
    d.done(0.47)
  }
  d.press = (id) => {
    if (id === 'channel') {
      set(channel + 1)
      return
    }
    if (!tuned()) {
      d.error(channel === 6 ? 'Quero ver o que tem ali antes.' : 'O botão de desligar está emperrado.')
      return
    }
    // Let Henry see the change on the table even if the player reaches
    // for the power button immediately after stabilising the picture.
    queued = true
    for (const control of d.board.querySelectorAll<HTMLButtonElement | HTMLInputElement>('input,button'))
      control.disabled = true
    if (closeTime >= 1.45) powerOff()
  }
  d.key = (e) => {
    const n = numKeys(e.code)
    if (n >= 2 && n <= 8) {
      set(n)
      return true
    }
    return false
  }
  d.tick = (dt) => {
    if (closed) return
    t += dt
    acc += dt
    if (tuned()) {
      const prev = lock
      lock += dt
      if (lock >= 1.9 && prev < 1.9) {
        d.fx('snap')
        d.notice('O telefone. Tem alguma coisa branca ao lado dele.')
      }
      if (lock >= 1.9 && (close || lock > 5)) closeTime += dt
      if (queued && closeTime >= 1.45) {
        powerOff()
        return
      }
    }
    if (acc < 0.068) return
    acc = 0
    const { data } = noise
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() * 0.89 + 0.03) ** 2 * 209
      data[i] = 20 + n * 0.79
      data[i + 1] = 20 + n * 0.94
      data[i + 2] = 22 + n
      data[i + 3] = 255
    }
    ctx.putImageData(noise, 0, 0)
    if (channel === 6 && feed) {
      const img = lock >= 1.9 && close ? close : feed
      const error = vhold - 7
      const y = (error ? Math.abs(t * error * 40) : 0) % 240
      ctx.globalAlpha = error ? 0.62 : 0.92
      ctx.filter = 'grayscale(1) sepia(.16) hue-rotate(128deg) contrast(1.24) brightness(1.26)'
      ctx.drawImage(img, error ? Math.sin(t * 17) * 1.9 : 0, -y, 320, 240)
      if (error) ctx.drawImage(img, 0, 240 - y, 320, 240)
      ctx.filter = 'none'
      ctx.globalAlpha = 1
    }
    ctx.fillStyle = '#ffffff12'
    ctx.fillRect(0, ((t * 125) % 310) - 60, 320, safe ? 28 : 46)
    ctx.font = '15px monospace'
    ctx.fillStyle = '#c2e8c5'
    ctx.fillText('0' + channel, 19, 32)
  }
}

export const power: PuzzleFn = (d) => {
  d.setup(
    'O quadro de força',
    'Distribua a carga entre os dois circuitos e aperte o botão geral.',
    'Mantenha o hall e o porão em I. Passe a cozinha e os quartos para II. Cada ponteiro deve marcar 6.',
  )
  const bits = [0, 0, 0, 0],
    weights = [1, 4, 2, 5]
  function draw() {
    const b = weights.reduce((sum, v, i) => sum + v * bits[i], 0),
      a = 12 - b
    d.draw(`<div class="breaker-box">${screws}
   <aside><div class="wattmeters">${[a, b]
     .map(
       (v, i) => `<div class="meter">
     <div>${repeat(13, (k) => `<i style="transform:rotate(${k * 9 - 54}deg)"></i>`)}
     <b style="transform:rotate(${v * 9 - 54}deg)"></b></div>
     <label>${i ? 'II' : 'I'} &nbsp; <em>${v}</em></label></div>`,
     )
     .join('')}</div>
    <div class="rockers">${['Hall', 'Cozinha', 'Quartos', 'Porão']
      .map((name, i) =>
        btn(
          'load' + i,
          `
     <span>${name} <b>${weights[i]}</b></span><em>I</em><i class="toggle-bar"></i><em>II</em>`,
          'rocker ' + (bits[i] ? 'flipped' : ''),
        ),
      )
      .join('')}</div>
    </aside><section><p class="wiring">Henry,<br>6 de cada lado.<br>Deixe o hall no I.<br><br>Não esqueça o geral.<br>Jo</p>${action('main', 'Geral')}</section></div>`)
  }
  d.press = (id) => {
    if (id === 'main') {
      if (bits[0]) {
        d.error('A luz do hall só funciona no primeiro circuito.')
        return
      }
      if (bits.join('') !== '0110') {
        d.fx('blackout')
        d.error('A carga ainda está desequilibrada.')
        return
      }
      d.fx('switch')
      d.board.classList.add('restored')
      d.done(0.6, 'A luz voltou.')
      return
    }
    const i = Number(id.slice(-1))
    bits[i] = 1 - bits[i]
    d.fx('switch')
    draw()
    d.notice()
  }
  draw()
}

export const phone: PuzzleFn = (d) => {
  const evan = canRingEvan(d.game.s)
  const number = evan ? '5550141' : '5550138'
  d.setup(
    'O telefone',
    evan ? 'Disque o número de Evan Ward.' : 'Disque o número do Blue Heron.',
    (evan ? 'Evan Ward • 555-0141.' : 'Blue Heron • 555-0138.') + ' Use o asterisco para corrigir.',
    evan ? 'file' : 'pub',
  )
  let n = '',
    lifted = false
  const keys = '123456789*0#'
  const letters = [
    '',
    'ABC',
    'DEF',
    'GHI',
    'JKL',
    'MNO',
    'PRS',
    'TUV',
    'WXY',
    'Apagar',
    'OPER',
    'Limpar',
  ]
  d.draw(`<div class="phone">
   <div class="handset"><i></i></div>
   <div class="phone-body">
    <output>_ _ _ – _ _ _ _</output>
    <div class="phone-keys">${[...keys].map((c, i) => btn('tone' + c, `<strong>${c}</strong><small>${letters[i]}</small>`)).join('')}</div>
    ${action('pick', 'Tirar do gancho')}
   </div>
   <i class="coiled"></i></div>`)
  function lift() {
    lifted = true
    d.find('.phone').classList.add('lift')
    d.find('[data-do="pick"]').textContent = 'Ligar'
    d.fx('answer')
  }
  function display() {
    const a = n.padEnd(7, '_')
    d.find('output').textContent =
      a.slice(0, 3).split('').join(' ') + ' – ' + a.slice(3).split('').join(' ')
  }
  d.press = (id) => {
    if (id === 'pick') {
      if (!lifted) {
        lift()
        return
      }
      if (n.length < 7) {
        d.error('São sete algarismos.')
        return
      }
      if (n !== number) {
        d.fx('busy')
        d.notice(
          n === '5550170'
            ? '“Beacon Club. Hoje só até as nove.”'
            : n === '5550156'
              ? '“Brass Rail. Para reservas, ligue amanhã.”'
              : n === '5550119'
                ? '“Gull & Anchor. Alô? Alô?”'
                : evan
                  ? n === '5550138'
                    ? 'O telefone do bar está ocupado.'
                    : 'Ninguém atende. Melhor conferir na ficha.'
                  : 'Ninguém atende. Melhor conferir na lista.',
          true,
        )
        n = ''
        display()
        return
      }
      d.fx('dial')
      d.done(0.98, 'Chamando…')
      return
    }
    if (!lifted) lift()
    const k = id.slice(4)
    if (k === '*') n = n.slice(0, -1)
    else if (k === '#') n = ''
    else if (n.length < 7) n += k
    else {
      d.error('Use o asterisco para apagar.')
      return
    }
    d.game.dtmf?.(k)
    d.notice()
    display()
  }
  d.key = (e) => {
    const n = numKeys(e.code)
    if ((n >= 0 && n <= 9) || ['Backspace', 'Delete'].includes(e.code)) {
      if (!e.repeat)
        d.press('tone' + (e.code === 'Backspace' ? '*' : e.code === 'Delete' ? '#' : String(n)))
      return true
    }
    if (e.code === 'Enter') {
      if (!e.repeat) d.press('pick')
      return true
    }
    return false
  }
}
const toFreq = (v: number) => (v / 10).toFixed(1).replace('.', ',')
export const radio: PuzzleFn = (d) => {
  d.setup(
    'O rádio da cozinha',
    'Sintonize a emissora do boletim de trânsito e aumente o volume.',
    'O jornal de sábado anuncia o boletim da WASH em 101,7 FM. Use os botões para o ajuste fino.',
    'news',
  )
  let freq = 992,
    playing = false,
    abort = false,
    boost = false
  const draw = () =>
    d.draw(`<div class="radio-shell">${screws}
   <div class="tuning"><div class="band" title="Arraste a agulha pela faixa FM"><label>FM</label>
    <i class="pointer"></i>
    <div class="marks">${repeat(11, (i) => `<b>${88 + i * 2}</b>`)}</div>
    <div class="marks am">${[53, 60, 70, 80, 90, 104, 122, 142, 160].map((i) => `<b>${i}</b>`).join('')}</div>
    <label>AM</label></div><output></output></div>
   <div class="radio-face"><div class="speaker"></div><div class="radio-right">
   <p>Ashford &nbsp; FM • AM</p>
   <div class="radio-fine">${btn('left', '−', 'metal-key')}${dial('tune', 'Sintonia', -30)}${btn('right', '+', 'metal-key')}</div>
   ${action('hear', 'Aumentar volume')}</div></div>
   ${range('frequency', 880, 1080, freq, 1, 'Frequência FM')}
   </div>`)
  const volume = () => d.find<HTMLButtonElement>('[data-do=hear]')
  function adjust(n: number, sound = true) {
    if (playing) return
    freq = clamp(Math.round(n), 880, 1080)
    boost = false
    const { station, locked } = reception(freq)
    d.find('output').textContent = toFreq(freq) + ' FM'
    d.find('.pointer').style.left = 3.6 + (92.8 * (freq - 880)) / 200 + '%'
    d.find('.knob').style.setProperty('--angle', (freq - 1000) * 2 + 'deg')
    const slider = d.find<HTMLInputElement>('input')
    slider.value = String(freq)
    slider.setAttribute('aria-valuetext', toFreq(freq) + ' FM')
    d.find('.band').classList.toggle('dial-lock', locked)
    volume().textContent = 'Aumentar volume'
    d.game.tune?.(freq)
    if (sound) d.fx('tick')
    const names = {
      ident: 'WASH. O boletim de trânsito.',
      swing: 'Uma música antiga. Conheço essa melodia.',
      poolroom: 'Um locutor anuncia os resultados da liga.',
    }
    d.notice(
      station
        ? locked
          ? names[station]
          : station === 'swing'
            ? 'Um piano atrás do chiado.'
            : 'Peguei uma estação. Mais um pouco…'
        : '',
    )
  }
  function lockPlayback(active: boolean) {
    playing = active
    d.sheet.body.classList.toggle('playback', active)
    for (const b of d.board.querySelectorAll<HTMLInputElement | HTMLButtonElement>(
      'input,button:not([data-do=hear])',
    )) {
      b.disabled = active
    }
    volume().textContent = active ? 'Avançar fala' : 'Aumentar volume'
  }
  d.input = (_, n) => adjust(n, false)
  async function listen() {
    const { station, locked } = reception(freq)
    if (!station || !locked) {
      d.fx('static')
      d.error(station ? 'Quase. Vou ajustar a sintonia.' : 'Só chiado. Preciso do boletim local.')
      return
    }
    if (freq !== frequencies[station]) adjust(frequencies[station], false)
    if (station === 'swing') {
      boost = !boost
      d.game.tune?.(freq, boost)
      volume().textContent = boost ? 'Baixar volume' : 'Aumentar volume'
      d.notice(
        boost
          ? 'O pai deixava essa estação ligada no laboratório. Revelava as fotos no compasso da música.'
          : 'Canções do Cais. Domingo também passava.',
      )
      return
    }

    const scores = station === 'poolroom'
    d.game.tune?.(freq, true)
    lockPlayback(true)
    const lines: Voice[] = scores
      ? ['score1', 'score2', 'score3', 'score4']
      : ['storm1', 'storm2', 'storm3', 'storm4']
    for (const k of lines) {
      await d.game.voice(k)
      if (abort) return
    }
    lockPlayback(false)
    if (scores) {
      addPage(d.game.s, 'score')
      d.notice('Um a zero… Igual à folha no sótão. Anotei no caderno.')
      d.game.tune?.(freq, false)
      d.fx('page')
      return
    }
    d.game.tune?.()
    d.fx('click')
    d.done(0.47, 'Laurel Lane. Aqui mesmo.')
  }
  d.press = (id) => {
    if (playing) {
      if (id === 'hear') d.game.cancelVoice()
      return
    }
    if (id === 'hear') void listen()
    else adjust(freq + (id === 'left' ? -1 : id === 'tune' ? 5 : 1))
  }
  d.key = (e) => {
    if (playing && ['Space', 'Enter', 'KeyE'].includes(e.code)) {
      if (!e.repeat) d.game.cancelVoice()
      return true
    }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      adjust(freq + (e.code === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 10 : 1))
      return true
    }
    return false
  }
  d.dispose = () => {
    abort = true
    d.game.tune?.()
    if (playing) d.game.cancelVoice()
  }
  draw()
  adjust(freq, false)
  const band = d.find('.band')
  function slide(e: PointerEvent) {
    const { left, width } = band.getBoundingClientRect()
    adjust(880 + (((e.clientX - left) / width - 0.036) * 200) / 0.928, false)
  }
  band.onpointerdown = (e) => {
    if (e.button !== 0 || playing) return
    band.setPointerCapture(e.pointerId)
    slide(e)
  }
  band.onpointermove = (e) => {
    if (band.hasPointerCapture(e.pointerId)) slide(e)
  }
}

export const tape: PuzzleFn = (d) => {
  d.setup(
    'O toca-fitas',
    'Encaixe a fita e aperte o botão de reprodução.',
    'Reproduza o lado A. Vire a fita e recue de 025 até 017. Então ouça o lado B.',
    'tape',
  )
  let inserted = false,
    side = 0,
    pos = 0,
    first = false,
    playing = false,
    t = 0,
    abort = false
  const draw = () => {
    const counter = String(pos).padStart(3, '0')
    d.draw(`<div class="deck">${screws}<div class="deck-header"><span>STEREO &nbsp; • &nbsp; C-60</span>
   <span class="counter">${[...counter].map((c) => `<i>${c}</i>`).join('')}</span></div>
   <div class="deck-middle">
    ${btn('insert', inserted ? `<div class="cassette-body"><b>${side ? 'B' : 'A'}</b><p>${side ? 'Voltar até 017' : 'Salão, depois da meia-noite'}</p><i class="reel"></i><i class="reel"></i></div>` : '<span>Encaixar a fita</span>', 'deck-door', !inserted, playing)}
    <aside><div class="leds">${repeat(12, () => '<i></i>')}</div>
    ${btn('flip', 'Virar a fita', 'metal-key', false, !inserted || playing)}
    </aside></div>
    <div class="deck-keys">
     ${btn('rewind', icon('rewind') + ' Recuar', 'metal-key', false, !inserted || playing)}
     ${btn('play', icon('play') + (playing ? ' Avançar fala' : ' Reproduzir'), 'metal-key play', inserted, !inserted)}
     ${btn('forward', icon('rewind') + ' Adiantar', 'metal-key', false, !inserted || playing)}
    </div></div>`)
    d.board.classList.toggle('running', playing)
  }
  const run = async () => {
    if (playing) {
      d.game.cancelVoice()
      return
    }
    if (!inserted) {
      d.error('Primeiro, a fita.')
      return
    }
    if (side && pos !== 17) {
      d.fx('static')
      d.error(pos > 17 ? 'Só ruído. A etiqueta indica onde começar.' : 'Recuei demais.')
      return
    }
    if (side && !first) {
      d.error('O lado A vem primeiro.')
      return
    }
    t = 0
    playing = true
    draw()
    d.fx('click')
    d.game.hiss?.(0.14)
    d.sheet.body.classList.add('playback')
    const tracks: Voice[] = side ? ['side3', 'side4', 'side5', 'side6'] : ['side1', 'side2']
    for (const k of tracks) {
      await d.game.voice(k)
      if (abort) return
      if (k === 'side1') d.fx('tray')
    }
    d.sheet.body.classList.remove('playback')
    playing = false
    d.game.hiss?.(0)
    if (!side) {
      d.fx('knock')
      d.fx('floor')
      pos = 35
      first = true
      draw()
      d.notice('Ouvi meu nome. O lado B diz “Voltar até 017”.')
    } else {
      d.fx('switch')
      pos = 46
      draw()
      d.done(0.48, 'O nome dele é Evan.')
    }
  }
  function move(dir: number) {
    if (!inserted || playing) return
    pos = clamp(pos + dir, 0, 60)
    d.fx('tick')
    draw()
    d.notice(side ? 'B   •   Recados. Voltar até 017.' : 'A   •   Salão, depois da meia-noite.')
  }
  d.key = (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      move(e.code === 'ArrowLeft' ? -1 : 1)
      return true
    }
    if (['Space', 'KeyE'].includes(e.code)) {
      if (!e.repeat) d.press(inserted ? 'play' : 'insert')
      return true
    }
    return false
  }
  d.press = (id) => {
    if (id === 'play') {
      void run()
      return
    }
    if (playing) return
    if (id === 'insert' && !inserted) {
      inserted = true
      d.fx('snap')
      draw()
      d.notice('Lado A. A fita está no começo.')
    } else if (id === 'flip' || (id === 'insert' && first)) {
      d.fx('click')
      side = 1 - side
      pos = 60 - pos
      draw()
      d.notice(side ? 'B   •   Recados. Voltar até 017.' : 'Lado A. Alguém escreveu “Salão”.')
    } else if (id === 'rewind' || id === 'forward') move(id === 'rewind' ? -1 : 1)
  }
  d.tick = (dt) => {
    if (!playing) return
    t += dt
    const n = String(Math.min(pos + Math.floor(t * 1.476), 60)).padStart(3, '0')
    d.board.querySelectorAll('.counter i').forEach((el, i) => (el.textContent = n[i]))
    const volume = 6 + Math.sin(t * 9.93) * 2 + 3 * Math.sin(t * 13.7)
    d.board
      .querySelectorAll<HTMLElement>('.leds i')
      .forEach((el, i) => (el.style.opacity = volume > i ? '1' : '.21'))
  }
  d.dispose = () => {
    abort = true
    d.game.hiss?.(0)
    if (playing) d.game.cancelVoice()
  }
  draw()
}
