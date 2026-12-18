import { asset } from '../assets'
import { btn, numKeys } from './panel'
import { type PuzzleFn, clamp, dial, action, screws } from './device'

export const bags: PuzzleFn = (d) => {
  d.setup(
    'As compras',
    'Escolha um produto e a sacola onde ele deve ficar.',
    'Leite e manteiga vão para a geladeira. Guarde o café e a farinha na despensa.',
  )
  const goods = ['Leite', 'Café', 'Manteiga', 'Farinha']
  const sorted: number[] = []
  let active = 0
  function draw() {
    d.draw(`<div class="goods">${goods.map((g, i) => btn('item' + i, `<img draggable="false" alt="" src="${asset('art/item' + i + '.webp')}"><span>${g}</span>`, 'food ' + (sorted.includes(i) ? 'gone' : active === i ? 'lit' : ''), false, sorted.includes(i))).join('')}</div>
    <div class="sacks">${['Geladeira', 'Despensa']
      .map((g, i) =>
        btn(
          'bag' + i,
          `
     <i></i><div class="kraft"><span>${g}</span>
      <p>${
        sorted
          .filter((a) => a % 2 === i)
          .map((a) => goods[a])
          .join('  •  ') || '&nbsp;'
      }</p></div>`,
          'bag',
          i === 0,
        ),
      )
      .join('')}</div>`)
    for (const item of d.board.querySelectorAll<HTMLElement>('.food:not(.gone)')) {
      let origin: [number, number] | null = null
      item.onpointerdown = (e) => {
        item.setPointerCapture(e.pointerId)
        origin = [e.clientX, e.clientY]
      }
      item.onpointermove = (e) => {
        if (!origin) return
        item.style.setProperty(
          'transform',
          `translate(${e.clientX - origin[0]}px,${e.clientY - origin[1]}px)`,
        )
        item.style.zIndex = '5'
      }
      item.onpointercancel = () => {
        origin = null
        item.style.cssText = ''
      }
      item.onpointerup = (e) => {
        if (!origin) return
        origin = null
        item.style.cssText = ''
        const bag = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.bag')
        if (bag) {
          active = Number(item.dataset.do!.slice(-1))
          d.press(bag.dataset.do!)
        }
      }
    }
  }
  d.press = (id) => {
    if (active < 0) return
    const i = Number(id.slice(-1))
    if (id.startsWith('item')) {
      if (sorted.includes(i)) return
      active = i
      d.fx('rustle')
      draw()
      d.notice('Para onde vai ' + (i < 2 ? 'o ' : 'a ') + goods[i].toLowerCase() + '?')
    } else if (id.startsWith('bag')) {
      if (active % 2 !== i) {
        d.error(i ? 'Isso estraga fora da geladeira.' : 'Não precisa ficar no frio.')
        return
      }
      sorted.push(active)
      d.fx('rustle')
      d.notice()
      active = goods.findIndex((_, i) => !sorted.includes(i))
      draw()
      if (active < 0) d.done(0.72, 'Tudo separado. Agora é só guardar.')
    }
  }
  d.key = (e) => {
    const n = numKeys(e.code)
    if (n > 0 && n < 5) {
      d.press('item' + (n - 1))
      return true
    }
    if (e.code === 'KeyA' || e.code === 'KeyD') {
      d.press(e.code === 'KeyA' ? 'bag0' : 'bag1')
      return true
    }
    return false
  }
  draw()
}

export const sink: PuzzleFn = (d) => {
  d.setup(
    'A louça',
    'Esfregue os restos de molho. Arraste a esponja ou mantenha Espaço pressionado.',
    'Passe sobre cada mancha. Também dá para segurar o botão de esfregar até terminar e depois abrir a torneira.',
  )
  d.draw(`<div class="sink-basin"><i class="drain"></i><div class="ceramic">
  <canvas width="420" height="420" aria-label="Restos de molho no prato"></canvas>
  <div class="froth"></div></div>
  <i class="sponge"></i><i class="stream"></i><i class="faucet"></i>
  </div>
  <div class="sink-actions">${btn('scrub', 'Esfregar <kbd>Espaço</kbd>', 'metal-key hold')}${btn('rinse', 'Abrir torneira', 'metal-key', true)}</div>`)
  const c = d.find<HTMLCanvasElement>('canvas')
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  let seed = 131,
    auto = false,
    drag = false,
    dirty = true,
    rinsed = false,
    t = 0,
    remaining = 0,
    step = 0.2
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const offsets = [
    [149, 198],
    [261, 140],
    [261, 270],
  ]
  for (const [x, y] of offsets)
    for (let i = 0; i < 164; i++) {
      ctx.fillStyle = ['#6733126d', '#94431c97', '#8f260f48', '#642b094b', '#a35418d3'][i % 5]
      ctx.beginPath()
      const a = r() * 6.28,
        rad = r() ** 1.5 * 55
      ctx.ellipse(
        x + Math.cos(a) * rad,
        y + Math.sin(a) * rad,
        2 + r() ** 3 * 18,
        1 + r() * 6,
        r() * 6,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  const alpha = () => {
    const data = ctx.getImageData(0, 0, 420, 420).data
    let n = 0
    for (let j = 3; j < data.length; j += 16) n += data[j]
    return n
  }
  remaining = alpha()
  const foam = d.find('.froth'),
    sponge = d.find('.sponge')
  const wash = (x: number, y: number) => {
    if (!dirty) return
    sponge.style.left = 50 + (x - 210) * 0.155 + '%'
    sponge.style.top = 50 + (y - 210) * 0.192 + '%'
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 53, 0, Math.PI * 2)
    ctx.fillStyle = '#111d'
    ctx.fill()
    if (!foam.lastElementChild || r() > 0.23) {
      const i = document.createElement('i')
      i.style.cssText = `left:${x / 4.2}%;top:${y / 4.2}%;width:${0.8 + r() * 1.49}em`
      if (foam.childElementCount > 48) foam.firstElementChild!.remove()
      foam.appendChild(i)
    }
  }
  const start = () => {
    if (dirty) {
      auto = true
      d.fx('water')
    }
  }
  const hold = d.find('.hold')
  hold.onpointerdown = (e) => {
    hold.setPointerCapture(e.pointerId)
    start()
  }
  hold.onpointerup = hold.onpointercancel = () => {
    auto = false
  }
  const onPlate = (e: PointerEvent) => {
    const b = c.getBoundingClientRect()
    wash(((e.clientX - b.left) * 420) / b.width, ((e.clientY - b.top) * 420) / b.height)
  }
  c.onpointerdown = (e) => {
    if (!dirty) return
    drag = true
    c.setPointerCapture(e.pointerId)
    d.fx('water')
    onPlate(e)
  }
  c.onpointermove = (e) => {
    if (drag) onPlate(e)
  }
  c.onpointercancel = c.onpointerup = () => {
    drag = false
  }
  const release = (e: KeyboardEvent) => {
    if (e.code === 'Space') auto = false
  }
  window.addEventListener('keyup', release)
  d.dispose = () => window.removeEventListener('keyup', release)
  d.key = (e) => {
    if (e.code === 'Space' && dirty) {
      if (!e.repeat) start()
      return true
    }
    return false
  }
  d.press = (id) => {
    if (id === 'scrub' && dirty) start()
    if (id === 'rinse') {
      if (dirty) {
        d.error('Ainda tem molho no fundo.')
        return
      }
      d.fx('water')
      rinsed = true
      d.board.classList.add('rinsing')
      d.done(1.55, 'Pronto. Para o escorredor.')
    }
  }
  d.tick = (dt) => {
    if (rinsed || !dirty || (!auto && !drag)) return
    t += dt
    step += dt
    if (auto) {
      const [x, y] = offsets[Math.floor(t * 1.09) % 3]
      wash(x + Math.sin(t * 14) * 35, y + Math.cos(t * 7) * 35)
    }
    if (step > 0.083) {
      step = 0
      if (alpha() / remaining < 0.069) {
        ctx.clearRect(0, 0, 420, 420)
        dirty = false
        auto = drag = false
        sponge.classList.add('rest')
        hold.setAttribute('disabled', '')
        d.fx('tray')
        d.notice('Agora é só enxaguar na torneira.')
      }
    }
  }
}

export const washer: PuzzleFn = (d) => {
  d.setup(
    'Roupa de cor',
    'Ajuste a água e o ciclo. Ponha o sabão antes de ligar.',
    'Para as camisas, use água fria, ciclo normal e uma medida de sabão. As instruções também estão na estante.',
  )
  let heat = 1,
    cycle = 2,
    scoops = 0
  function draw() {
    d.draw(`<div class="enamel washer-controls">${screws}<div class="maker">Windsor <em>•</em> 300</div>
   <div class="wash-band"><label>Água ${dial('heat', ['Fria', 'Morna', 'Quente'][heat], -76 + heat * 76)}</label>
    <label>Ciclo ${dial('cycle', ['Normal', 'Leve', 'Pesado'][cycle], -76 + cycle * 76)}</label>
    <label>Sabão ${btn(
      'scoop',
      `<i class="measure"><i style="height:${scoops * 48}%"></i></i>
     <span>${['Vazio', '1 medida', '2 medidas'][scoops]}</span>`,
      'dial',
    )}</label>
    ${action('run', 'Ligar')}</div>
    <div class="wash-lid"><i></i><span class="caretag">Camisas · fria<br>Normal · 1 medida</span></div></div>`)
  }
  d.press = (id) => {
    if (id === 'heat') heat = (heat + 1) % 3
    if (id === 'cycle') cycle = (cycle + 1) % 3
    if (id === 'scoop') scoops = (scoops + 1) % 3
    if (id === 'run') {
      if (heat || cycle || scoops !== 1) {
        d.error(
          heat
            ? 'Essa água vai desbotar as minhas camisas.'
            : cycle
              ? 'Vou usar o ciclo que está na etiqueta.'
              : !scoops
                ? 'Faltou o sabão.'
                : 'Vai transbordar de espuma.',
        )
        return
      }
      d.board.classList.add('washing')
      d.fx('switch')
      d.done(0.9, 'O tambor está enchendo.')
      return
    }
    d.fx(id === 'scoop' ? 'pour' : 'click')
    draw()
    d.notice()
  }
  draw()
}
export const latch: PuzzleFn = (d) => {
  d.setup(
    'A janela',
    'Baixe a folha da janela até o batente e gire o trinco.',
    'Puxe pela alça até encostar embaixo. O botão de baixar também move a folha inteira.',
  )
  d.draw(`<div class="sash-box"><div class="sash-view"></div><div class="upper-pane"></div>
   <div class="lower-pane"><div class="shine"></div><div class="cross"></div>
    ${btn('grip', '<i></i>', 'grip')}</div>
   <div class="lockpoint">${btn('lever', '<i></i>', 'lever')}</div></div>
   <div class="latch-tools">${action('lower', 'Baixar')}${btn('lever', 'Girar o trinco', 'metal-key')}</div>`)
  const pane = d.find('.lower-pane'),
    grip = d.find('.grip')
  grip.ariaLabel = 'Baixar a janela'
  d.find('.lever').ariaLabel = 'Virar o fecho'
  let shift = 0,
    drag = false,
    origin = 0,
    closing = false
  const adjust = (v: number) => {
    shift = clamp(v)
    pane.style.transform = 'translateY(' + (-46 + 46 * shift) + '%)'
    if (shift >= 1) {
      d.fx('drop')
      d.notice('Agora o fecho encaixa.')
      d.find('[data-do="lower"]').setAttribute('disabled', '')
      d.find('.latch-tools [data-do="lever"]').setAttribute('data-primary', '')
      drag = closing = false
    }
  }
  pane.onpointerdown = (e) => {
    if (shift === 1) return
    pane.setPointerCapture(e.pointerId)
    drag = true
    origin = e.clientY - shift * pane.offsetHeight * 0.46
    d.fx('creak')
  }
  pane.onpointermove = (e) => {
    if (drag) adjust((e.clientY - origin) / (pane.offsetHeight * 0.46))
  }
  pane.onpointerup = pane.onpointercancel = () => {
    drag = false
    if (shift > 0.85 && shift < 1) closing = true
  }
  d.tick = (dt) => {
    if (closing) adjust(shift + dt * 1.48)
  }
  d.press = (id) => {
    if (id === 'lower' || id === 'grip') {
      if (shift < 1) {
        closing = true
        d.fx('creak')
      }
    } else if (id === 'lever') {
      if (shift < 1) {
        d.error('O trinco ainda não alcança a outra metade.')
        return
      }
      d.find('.lever').classList.add('turned')
      d.fx('click')
      d.done(0.54, 'Trancada.')
    }
  }
  adjust(0)
}

export const stove: PuzzleFn = (d) => {
  d.setup(
    'O jantar',
    'Escolha uma boca para a panela. Ajuste o fogo conforme a receita.',
    'O papel ao lado do rádio recomenda fogo baixo e a boca da frente à direita.',
    'recipe',
  )
  let selected = 0,
    heat = 0
  function draw() {
    d.draw(`<div class="enamel stove-body">${screws}<div class="stove-grill">
   ${['Atrás à esquerda', 'Atrás à direita', 'Frente à esquerda', 'Frente à direita'].map((name, i) => btn('ring' + i, `<i></i><span class="pot"><i></i></span><span class="accessible">${name}</span>`, 'burner ' + (selected === i ? 'lit' : ''))).join('')}
   </div><div class="stove-controls"><p>Fogo</p>
    ${dial('heat', ['Desligado', 'Baixo', 'Médio', 'Alto'][heat], -118 + heat * 77)}
    ${action('start', 'Aquecer')}</div></div>`)
  }
  d.press = (id) => {
    if (id.startsWith('ring')) {
      selected = Number(id.slice(-1))
      d.fx('tray')
      draw()
      d.notice(
        ['Fundo esquerdo.', 'Fundo direito.', 'Frente, à esquerda.', 'Frente, à direita.'][selected],
      )
      return
    }
    if (id === 'heat') {
      heat = (heat + 1) % 4
      d.fx('click')
      draw()
      d.notice()
      return
    }
    if (selected !== 3 || heat !== 1) {
      d.error(
        selected !== 3
          ? 'Essa boca não é a que a mãe usava.'
          : !heat
            ? 'Falta ligar o fogo.'
            : 'Vai queimar o fundo da panela.',
      )
      return
    }
    d.fx('switch')
    d.fx('water')
    d.board.classList.add('boiling')
    d.done(1.85, 'Guardo um pouco para a Jo.')
  }
  draw()
}

const garment = (i: number) => `<div class="fabric-piece piece-${i}"><i></i></div>`
export const hang: PuzzleFn = (d) => {
  d.setup(
    'O varal',
    'Prenda as peças no varal com os pregadores.',
    'Escolha cada espaço livre na corda para pendurar uma peça.',
  )
  const slots = [-1, -1, -1]
  function draw() {
    const count = slots.filter((n) => n > -1).length
    const next = slots.indexOf(-1)
    d.draw(`<div class="line-rack">${slots.map((n, i) => btn('slot' + i, `<i class="pin"></i><i class="pin"></i>${n === -1 ? '<span>Pendurar</span>' : garment(n)}`, 'line-slot', i === next, n >= 0)).join('')}</div>
   <div class="folded">${['Camisa de flanela', 'Toalha de rosto', 'Camisa xadrez'].map((name, i) => (i < count ? '' : `<div class="bundle piece-${i}">${name}</div>`)).join('')}</div>`)
  }
  d.press = (id) => {
    const pos = Number(id.slice(-1))
    if (slots[pos] !== -1) return
    slots[pos] = slots.filter((n) => n !== -1).length
    d.fx('rustle')
    draw()
    if (slots.every((n) => n >= 0)) d.done(1, 'Bom. Amanhã guardo tudo.')
  }
  draw()
}

export const bulb: PuzzleFn = (d) => {
  d.setup(
    'A lâmpada',
    'Gire a lâmpada queimada para soltá-la.',
    'Use o botão de girar para soltar a lâmpada. Pegue a reserva e gire de novo.',
  )
  let phase = 0,
    progress = 0
  function draw() {
    d.draw(`<div class="bulb-fixture"><i class="cord"></i><div class="socket"></div>
   <div class="bulb-glass ${phase === 2 ? 'fresh' : ''}" style="--lower:${(phase === 2 ? 1 - progress / 2 : progress / 2) * 1.34}em;--turn:${progress * 165}deg">
    <div class="cap"></div><div class="globe"><i></i></div></div>
   </div><div class="bulb-tools">${action('spin', phase === 0 ? 'Girar para a esquerda' : phase === 1 ? 'Pegar a reserva' : 'Girar para a direita')}</div>`)
    if (phase === 1) d.find('.bulb-glass').classList.add('removed')
  }
  d.press = () => {
    if (phase === 1) {
      phase = 2
      progress = 0
      d.fx('rustle')
      draw()
      d.notice('Agora é só apertar.')
      return
    }
    progress++
    d.fx('click')
    const glass = d.find('.bulb-glass')
    glass.style.setProperty('--turn', (phase === 2 ? 1 : -1) * progress * 165 + 'deg')
    glass.style.setProperty('--lower', (phase === 2 ? 1 - progress / 2 : progress / 2) * 1.34 + 'em')
    if (progress === 2) {
      if (phase === 0) {
        phase = 1
        glass.classList.add('removed')
        d.find('.metal-key').textContent = 'Pegar a reserva'
        d.notice('A de sessenta deve servir.')
      } else d.done(0.37)
    }
  }
  draw()
}
