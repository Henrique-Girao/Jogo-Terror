import { asset } from '../assets'
import { btn, numKeys } from './panel'
import { icon, pad } from './icon'
import { screws, wheel, action, repeat, clamp, wrap, type PuzzleFn } from './device'

const tabs = (name: string, labels: string[], active: number) =>
  '<nav class="catalog-tabs">' +
  labels.map((v, i) => btn(name + i, v, i === active ? 'active' : '')).join('') +
  '</nav>'
const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']

export const files: PuzzleFn = (d) => {
  d.setup(
    'O arquivo da família',
    'Procure o ano, o mês e o número do serviço no carimbo da foto.',
    'Vire a fotografia. O serviço é o 27, de julho de 1989.',
    'photo',
  )
  let year = 3,
    month = 9
  const jobs = [
    'Flores do jardim',
    'Aniversário da Jo',
    'Casamento • igreja',
    'Comunhão da Liz',
    'Praia do farol',
    'Barco da família Bell',
    'Quadro de formatura',
    'Cópia sem moldura',
    'Retrato de estúdio',
    'Reunião da turma',
    'Casas • companhia de seguros',
    'Três irmãos',
  ]
  function draw() {
    d.draw(`<div class="catalog files">${tabs('year', ['1987', '1988', '1989', '1990', '1991'], year)}
   <article class="archive-sheet"><div class="folio-title">FENWICK &nbsp; FOTOGRAFIA <small>Serviços nº 24 a 29</small></div>
   ${tabs('month', months, month)}
   <section class="archive-rows">${repeat(6, (i) => {
     const j = (i + year * 13 + month * 7) % jobs.length
     const target = year === 2 && month === 6 && i === 3
     return btn(
       'file' + i,
       `<em>${24 + i}</em><span>${target ? 'Prova • retirar no balcão' : jobs[j]}</span><i>${target ? 'avulso' : ['pago', 'entregue', 'cópia', 'correio'][j % 4]}</i>`,
     )
   })}</section>
   <div class="binder">${'<i></i>'.repeat(4)}</div></article>
   <div class="archive-footer"><em>${months[month]} &nbsp; ${1987 + year}</em><span>H. Mercer</span></div></div>`)
  }
  d.press = (id) => {
    if (id.startsWith('file')) {
      const row = Number(id.slice(4))
      if (year === 2 && month === 6 && row === 3) {
        d.fx('page')
        d.done(0.38, 'Sem retirada. É esse.')
        return
      }
      d.notice(
        [
          'Outra família.',
          'Esse envelope foi despachado pelo correio.',
          'A Jo já entregou essa encomenda.',
          'Esse número está certo. Tenho que conferir a data.',
          'Uma moldura para a sala de espera do dentista.',
          'São os meninos da vizinha.',
        ][row],
        true,
      )
      d.fx('page')
      return
    }
    if (id.startsWith('year')) year = Number(id.slice(4))
    else month = Number(id.slice(5))
    d.fx('page')
    d.notice()
    draw()
  }
  draw()
}

export const lab: PuzzleFn = (d) => {
  d.setup(
    'O ampliador',
    'Ligue a luz de segurança. Confira o tempo de exposição no lacre.',
    'Acenda a luz vermelha. Exponha por 8 segundos e passe a folha pelas cubas I, II e III.',
    'negative',
  )
  let seconds = 5,
    red = false,
    stage = -1,
    time = 0
  const steps = ['Revelador', 'Interrupção', 'Fixador']
  function draw() {
    d.board.classList.toggle('redlight', red)
    d.draw(`<div class="lab-device">
   <aside class="laboratory">${screws}
    ${btn('red', '<i></i>Luz vermelha', 'safety-bulb ' + (red ? 'on' : ''))}
    <p>Segundos</p>${wheel('time', pad(seconds))}
    ${action('expose', stage < 0 ? 'Expor' : stage === 0 ? 'Expondo' : 'Exposto', stage >= 0)}
   </aside>
   <div class="lab-print" data-phase="${stage}"><div class="lab-frame">
    <img src="${asset('art/heron.webp')}" alt="Ampliação" draggable="false"><i></i></div>
    <div class="timer"><i></i></div>
   </div></div>
   <div class="baths">${[1, 0, 2].map((i) => btn('bath' + i, `<i></i><span>${'I'.repeat(i + 1)} &nbsp; ${steps[i]}</span>`, 'bath ' + (i < stage - 1 ? 'used' : ''), false, i < stage - 1)).join('')}</div>`)
  }
  d.press = (id) => {
    if (stage === 0) return
    if (id === 'red') {
      if (stage > 0) {
        d.error('Antes da luz branca, preciso fixar a imagem.')
        return
      }
      red = !red
      d.fx('switch')
      draw()
      d.notice(red ? 'Agora posso ajustar a exposição.' : '')
      return
    }
    if (id.startsWith('time')) {
      if (stage < 0) {
        seconds = clamp(seconds + (id.endsWith('+') ? 1 : -1), 1, 15)
        d.fx('tick')
        draw()
        d.notice()
      }
      return
    }
    if (id === 'expose') {
      if (!red) {
        d.error('A luz comum vai velar o papel.')
        return
      }
      if (seconds !== 8) {
        d.error('Não foi esse o tempo que anotei no lacre da lata.')
        return
      }
      d.fx('hum')
      stage = 0
      draw()
      d.notice('A imagem ainda está escondida no papel.')
      return
    }
    if (!id.startsWith('bath')) return
    if (stage < 0) {
      d.error('Tenho que expor a folha primeiro.')
      return
    }
    const index = Number(id.slice(-1))
    if (index !== stage - 1) {
      d.error('A ficha diz para usar a cuba ' + 'I'.repeat(stage) + ' agora.')
      return
    }
    d.fx('water')
    stage++
    d.find('.lab-print').dataset.phase = String(stage)
    d.find('[data-do="' + id + '"]').classList.add('used')
    d.find('[data-do="' + id + '"]').toggleAttribute('disabled', true)
    d.notice(
      [
        '',
        '',
        'Outra foto do mesmo homem. Desta vez dá para ver o salão.',
        'A imagem parou de escurecer. Falta o fixador.',
        'Agora posso usar a lupa.',
      ][stage],
    )
    if (stage === 4) {
      d.board.classList.remove('redlight')
      d.done(1.25)
    }
  }
  d.tick = (dt) => {
    if (stage !== 0) return
    const old = time
    time += dt
    if (Math.floor(old) < Math.floor(time)) d.fx('tick')
    d.find('.timer i').style.width = (time / seconds) * 100 + '%'
    d.find('.laboratory output').textContent = pad(Math.max(0, Math.ceil(seconds - time)))
    if (time >= seconds) {
      stage = 1
      d.fx('click')
      draw()
      d.notice('As cubas. Primeiro, o revelador.')
    }
  }
  draw()
}

const venues = [
  [
    ['Ashford Bakery', 'Pães e doces', '0197'],
    ['Bee’s', 'Tortas', '0186'],
    ['Miller & Sons', 'Confeitaria', '0182'],
    ['The Oven', 'Pães', '0195'],
  ],
  [
    ['Beacon Club', 'Música ao vivo', '0170'],
    ['Blue Heron', 'Salão de bilhar', '0138'],
    ['Brass Rail', 'Choperia', '0156'],
    ['Gull & Anchor', 'Cais central', '0119'],
  ],
  [
    ['Bridge Garage', 'Oficina', '0121'],
    ['Carter’s Auto', 'Autopeças', '0102'],
    ['Joe’s Repair', 'Mecânica', '0155'],
    ['Lester', 'Guinchos', '0134'],
  ],
]
export const directory: PuzzleFn = (d) => {
  d.setup(
    'A lista telefônica',
    'Encontre o estabelecimento do letreiro e anote o número.',
    'Na ampliação, o letreiro à esquerda diz Blue Heron. Procure em Bares.',
    'print',
  )
  let page = 0
  function draw() {
    d.draw(`<article class="directory catalog">${tabs('page', ['Padarias', 'Bares', 'Oficinas'], page)}
   <div class="yellow-page"><header><span>Ashford</span><small>Comércio &nbsp; / &nbsp; 1995</small></header>
    ${venues[page].map(([name, type, num], i) => btn('shop' + i, `<b>${name}</b><em></em><span>555-${num}</span><small>${type}</small>`, 'listing')).join('')}
    <footer>Lista local &nbsp; • &nbsp; ${74 + page}</footer>
   </div></article>`)
  }
  d.press = (id) => {
    const i = Number(id.slice(-1))
    if (id.startsWith('page')) {
      page = i
      d.fx('page')
      draw()
      d.notice()
      return
    }
    if (page === 1 && i === 1) {
      d.fx('page')
      d.done(0.52, 'Blue Heron, 555-0138.')
      return
    }
    d.error('Esse nome não combina com o letreiro da foto.')
  }
  draw()
}

export const padlock: PuzzleFn = (d) => {
  d.setup(
    'O baú de couro',
    'A ordem das cores está no canhoto. Que números elas representam?',
    'Na tabela de bilhar do sótão, as bolas lisas violeta, amarela e verde são 4, 1 e 6.',
    'tag',
  )
  const nums = [0, 0, 0]
  let index = 0
  const draw = () => {
    d.draw(`<section class="trunk-face">
   <i class="strap"></i><i class="strap"></i>
   <article class="padlock">${screws}<div class="bale"></div><span class="etching">STANDARD &nbsp; Nº 3</span>
   <div class="pad-wheels">${nums.map((v, i) => `<div>${btn('up' + i, '+')}<output>${v}</output>${btn('dn' + i, '−')}</div>`).join('')}</div>
   ${action('open', 'Abrir fecho')}</article></section>
   ${d.game.s.pages.includes('pool') ? btn('ref-pool', icon('book') + ' Folha de pontuação', 'text-btn') : ''}`)
  }
  function check() {
    if (nums.join('') !== '416') {
      d.fx('latch')
      d.error('O fecho não cede. Deve haver uma tabela com os números das bolas por aqui.')
      return
    }
    d.fx('snap')
    d.board.classList.add('unlatched')
    d.done(0.62)
  }
  d.press = (id) => {
    if (id === 'open') {
      check()
      return
    }
    const i = Number(id.slice(-1))
    nums[i] = wrap(nums[i] + (id.startsWith('up') ? 1 : -1), 10)
    d.fx('tick')
    draw()
    d.notice()
  }
  d.key = (e) => {
    if (e.repeat) return false
    const n = numKeys(e.code)
    if (n >= 0 && n <= 9) {
      nums[index] = n
      index = (index + 1) % 3
      d.fx('tick')
      draw()
      return true
    }
    if (e.code === 'Enter') {
      check()
      return true
    }
    return false
  }
  draw()
}
const groups = [
  [
    ['Evans, Guy', '0130'],
    ['Frey, Emily', '0141'],
    ['Gibbs, Mary', '0166'],
    ['Hill, Anna', '0150'],
  ],
  [
    ['Parker, Evan', '0141'],
    ['Reed, Harry', '0179'],
    ['Ross, Edith', '0109'],
    ['Swan, Brent', '0152'],
  ],
  [
    ['Walker, Eric', '0140'],
    ['Ward, Evan', '0141'],
    ['Watson, Evan', '0114'],
    ['Wright, Ed', '0124'],
  ],
  [
    ['Young, Irene', '0192'],
    ['Young, Ed', '0172'],
    ['Zimmer, Paul', '0141'],
    ['Zimmer, Ruth', '0141'],
  ],
]
export const index: PuzzleFn = (d) => {
  d.setup(
    'O fichário de clientes',
    'Cruze o nome da fita com as iniciais do canhoto e o final do telefone.',
    'Procure W. O nome é Evan, e o telefone termina em 41.',
    'tracks',
  )
  let tab = 1
  const draw = () =>
    d.draw(`<div class="catalog index">${tabs('tab', ['E – H', 'P – S', 'W', 'Y – Z'], tab)}
  <div class="index-file">
    <div class="folio-title">FENWICK <small>Cadastro • retirada e entrega</small></div>
    ${groups[tab].map(([name, suffix], i) => btn('name' + i, `<span>${name}</span><em>555-${suffix}</em>`, 'namecard')).join('')}
  </div><div class="boxpull"><i></i></div></div>
   ${btn('ref-tag', icon('book') + ' Canhoto de lavanderia', 'text-btn')}`)
  d.press = (id) => {
    const i = Number(id.slice(-1))
    if (id.startsWith('tab')) {
      tab = i
      d.fx('page')
      draw()
      d.notice()
      return
    }
    if (tab === 2 && i === 1) {
      d.fx('open')
      d.done(0.6, 'Evan Ward. O número é o mesmo.')
      return
    }
    d.error('Uma das informações não bate com a gravação e o canhoto.')
  }
  draw()
}

export const align: PuzzleFn = (d) => {
  d.setup(
    'A mesa de luz',
    'Gire a via de cima e arraste até coincidir as quatro cruzes.',
    'Gire duas vezes. Depois desloque para a esquerda e para baixo com as setas ou arraste a folha. Confirme quando as marcas se unirem.',
    'slip',
  )
  let x = 4,
    y = -2,
    rot = 2
  const layer = (top: boolean) => `<div class="carbon ${top ? 'upper' : 'under'}">${'<i>+</i>'.repeat(4)}
  <span class="via-label">${top ? '2ª VIA   /   ENTREGA' : 'ROTA OESTE'}</span>
  <b>61</b>
  ${top ? '<div class="sign">E. Ward</div>' : '<div class="against">LAUREL &nbsp; ______</div>'}</div>`
  d.draw(`<div class="lightbox">${screws}${layer(false)}${layer(true)}</div>
   <div class="registration">${btn('rotate', '↻ Girar', 'metal-key')}${btn('left', '←', 'metal-key')}${btn('up', '↑', 'metal-key')}${btn('down', '↓', 'metal-key')}${btn('right', '→', 'metal-key')}${action('check', 'Conferir')}</div>`)
  const top = d.find('.carbon.upper')
  const solved = () => !x && !y && rot % 4 === 0
  const update = () => {
    top.style.transform = `translate(${x}em,${y}em) rotate(${rot * 90}deg)`
    top.classList.toggle('joined', solved())
    d.notice(solved() ? 'As marcas se encontraram. Já dá para ler.' : '')
  }
  let dragging = false,
    dx = 0,
    dy = 0,
    scale = 1
  top.onpointerdown = (e) => {
    scale = parseFloat(getComputedStyle(top).fontSize)
    dx = e.clientX - x * scale
    dy = e.clientY - y * scale
    dragging = true
    top.setPointerCapture(e.pointerId)
    top.classList.add('held')
    d.fx('page')
  }
  top.onpointermove = (e) => {
    if (!dragging) return
    x = clamp((e.clientX - dx) / scale, -6, 6)
    y = clamp((e.clientY - dy) / scale, -3, 3)
    update()
  }
  top.onpointerup = top.onpointercancel = () => {
    dragging = false
    top.classList.remove('held')
    x = Math.abs(x) < 0.95 ? 0 : Math.round(x)
    y = Math.abs(y) < 0.95 ? 0 : Math.round(y)
    update()
    if (solved()) d.fx('snap')
  }
  d.press = (id) => {
    if (id === 'check') {
      if (solved()) {
        d.fx('snap')
        d.done(0.54)
      } else d.error(rot % 4 ? 'A via de cima está virada.' : 'Ainda vejo as cruzes em dobro.')
      return
    }
    if (id === 'rotate') rot++
    if (id === 'left' || id === 'right') x = clamp(x + (id === 'left' ? -1 : 1), -6, 6)
    if (id === 'up' || id === 'down') y = clamp(y + (id === 'up' ? -1 : 1), -3, 3)
    update()
    d.fx(solved() ? 'snap' : 'page')
  }
  d.key = (e) => {
    if (e.code.startsWith('Arrow')) {
      d.press(e.code.slice(5).toLowerCase())
      return true
    }
    if (e.code === 'KeyR') {
      if (!e.repeat) d.press('rotate')
      return true
    }
    return false
  }
  update()
}
const evidence = ['file', 'radio', 'address']
const evidenceNotes = ['Ficha de cliente', 'Boletim da ponte', 'Comprovante']
const assignment = [
  ['Evan Watson', 'Henry Mercer', 'Evan Ward'],
  ['Laurel Lane', 'Laurel Road', 'Laurel Court'],
  ['16', '61', '41'],
]
const question = [
  'Qual é o nome do homem da foto?',
  'Qual das ruas fica na Rota Oeste?',
  'Qual é o número que surgiu na mesa de luz?',
]
export const conclude: PuzzleFn = (d) => {
  d.setup(
    'Na mesa de jantar',
    'Compare as provas e escreva o endereço da entrega.',
    'Confira Ward na ficha, Laurel Lane no boletim e 61 nas duas vias sobrepostas.',
  )
  const chosen = [-1, -1, -1]
  let slot = 0
  const draw = () => {
    d.draw(`<div class="evidence">${evidence.map((id, i) => btn('ref-' + id, `<i>${['FENWICK', 'WASH', 'ENTREGA'][i]}</i><b>${icon('zoom')}${evidenceNotes[i]}</b>`, 'fragment')).join('')}</div>
  <article class="envelope"><div class="postmark">ASHFORD<br><small>ME</small></div>
    <b>Destinatário</b><span class="address-field">${assignment.map((opts, i) => btn('field' + i, opts[chosen[i]] || ['Nome', 'Rua', 'Nº'][i], slot === i ? 'selected' : '')).join('')}</span><div>ASHFORD, MAINE</div>
  </article>
  <div class="assign">${slot === -1 ? action('finish', 'Fechar o envelope') : assignment[slot].map((k, i) => btn('opt' + i, k, 'scrap')).join('')}</div>`)
    d.notice(slot === -1 ? 'É para lá que devo mandá-lo?' : question[slot])
  }
  d.press = (id) => {
    const i = Number(id.slice(-1))
    if (id === 'finish') {
      const err = chosen.findIndex((v, i) => v !== [2, 0, 1][i])
      if (err !== -1) {
        slot = err
        draw()
        d.error(
          [
            'Preciso conferir o nome na ficha.',
            'Nem toda rua Laurel fica do outro lado da ponte.',
            'Esse número não é o do comprovante.',
          ][err],
        )
        return
      }
      d.fx('letter')
      d.done(0.78, 'Agora ele vai entender.')
      return
    }
    if (id.startsWith('field')) slot = i
    else if (id.startsWith('opt')) {
      chosen[slot] = i
      slot = chosen.indexOf(-1)
    }
    d.fx('page')
    draw()
  }
  d.key = (e) => {
    const n = numKeys(e.code)
    if (!e.repeat && n >= 1 && n <= 3 && slot >= 0) {
      d.press('opt' + (n - 1))
      return true
    }
    return false
  }
  draw()
}
