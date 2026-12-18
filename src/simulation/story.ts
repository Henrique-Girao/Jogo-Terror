import {
  has,
  mark,
  addPage,
  canRingEvan,
  displacedPortrait,
  since,
  until,
  between,
  go,
  reconcile,
  type Phase,
  type State,
} from './progress'
import { portableLamps, type Focus } from '../world/plan'
import type { Voice } from './voices'
export type Puzzle =
  | 'bags'
  | 'sink'
  | 'washer'
  | 'latch'
  | 'stove'
  | 'mist'
  | 'screen'
  | 'power'
  | 'files'
  | 'lab'
  | 'loupe'
  | 'directory'
  | 'phone'
  | 'padlock'
  | 'tape'
  | 'index'
  | 'radio'
  | 'align'
  | 'case'
  | 'hang'
  | 'bulb'
export type Fx =
  | 'letter'
  | 'tick'
  | 'zip'
  | 'pour'
  | 'beep'
  | 'open'
  | 'water'
  | 'latch'
  | 'wash'
  | 'creak'
  | 'page'
  | 'switch'
  | 'dryer'
  | 'impact'
  | 'click'
  | 'steps'
  | 'dial'
  | 'busy'
  | 'hang'
  | 'answer'
  | 'knock'
  | 'hum'
  | 'drop'
  | 'blackout'
  | 'static'
  | 'flash'
  | 'dinner'
  | 'night'
  | 'quiet'
  | 'chime'
  | 'breathe'
  | 'tray'
  | 'snap'
  | 'appear'
  | 'vanish'
  | 'reverse'
  | 'floor'
  | 'safe'
  | 'rustle'
  | 'stool'
export type Cue =
  | { kind: 'line'; text?: string; voice?: Voice; duration?: number }
  | { kind: 'pick'; title: string; options: Option[] }
  | { kind: 'page'; key: string; flip?: boolean }
  | { kind: 'puzzle'; key: Puzzle }
  | { kind: 'fx'; key: Fx }
  | { kind: 'wait'; secs: number }
  | {
      kind: 'scene'
      key:
        | 'hide'
        | 'fall'
        | 'visitor'
        | 'visitor2'
        | 'visitor3'
        | 'depart'
        | 'plate'
        | 'dark'
        | 'bright'
        | 'finish'
        | 'breathe'
        | 'bulb'
        | 'compose'
        | 'revisit'
        | 'exposure'
    }
  | { kind: 'state'; stage?: Phase; archive?: string; flag?: string; set?: Record<string, number> }
type Option = { text: string; then: Cue[] }
export type Script = Cue[]
const say = (text: string, duration?: number): Cue => ({ kind: 'line', text, duration })
const talk = (voice: Voice): Cue => ({ kind: 'line', voice })
const select = (title: string, ...options: Option[]): Cue => ({ kind: 'pick', title, options })
const option = (text: string, ...then: Cue[]): Option => ({ text, then })
const page = (key: string, flip = false): Cue => ({ kind: 'page', key, flip })
const puzzle = (key: Puzzle): Cue => ({ kind: 'puzzle', key })
const fx = (key: Fx): Cue => ({ kind: 'fx', key })
const wait = (secs: number): Cue => ({ kind: 'wait', secs })
const scene = (key: Extract<Cue, { kind: 'scene' }>['key']): Cue => ({ kind: 'scene', key })
const next = (stage: Phase): Cue => ({ kind: 'state', stage })
const done = (flag: string): Cue => ({ kind: 'state', flag })
const move = (set: Record<string, number>): Cue => ({ kind: 'state', set })
export function reduce(s: State, q: Cue) {
  if (q.kind === 'page') addPage(s, q.key)
  if (q.kind === 'state') {
    if (q.flag) mark(s, q.flag)
    if (q.archive) addPage(s, q.archive)
    if (q.set) Object.assign(s.motion, q.set)
    if (q.stage) go(s, q.stage)
    reconcile(s)
  }
}
export function againstDoor(s: State, f: Focus): Script {
  const id = f.id
  if (id === 'wardrobe' || id === 'wardrobeR') {
    if (s.stage === 'coat')
      return [
        fx('creak'),
        move({ wardrobe: 1, wardrobeR: 1 }),
        wait(0.45),
        say('Tem um paletó molhado. Está pingando no assoalho.'),
      ]
    return [
      fx('creak'),
      move({ wardrobe: s.motion.wardrobe ? 0 : 1, wardrobeR: s.motion.wardrobe ? 0 : 1 }),
    ]
  }
  if (id === 'deskDrawer' && s.stage === 'desk' && !s.motion.deskDrawer)
    return [
      fx('open'),
      move({ deskDrawer: 1 }),
      wait(0.41),
      say('A etiqueta solta. Serviço vinte e sete.'),
    ]
  if (id === 'myDrawer' && !s.motion[id]) return [fx('open'), move({ [id]: 1 }), page('sunday')]
  if (id === 'hallDrawer' && !s.motion[id]) return [fx('open'), move({ [id]: 1 }), page('bills')]
  if (id === 'guestDrawer' && !s.motion[id]) return [fx('open'), move({ [id]: 1 }), page('cat')]
  return [fx(f.kind === 'door' ? 'creak' : 'open'), move({ [id]: s.motion[id] ? 0 : 1 })]
}
const first: Script = [
  scene('visitor'),
  wait(0.7),
  talk('stranger1'),
  select(
    'O que dizer?',
    option('Quem é você?', talk('stranger2')),
    option('Como entrou aqui?', talk('stranger3'), say('Só eu tenho a chave.'), talk('stranger2')),
  ),
  say('Aqui só moro eu.'),
  talk('stranger4'),
  wait(0.35),
  select(
    'O homem da fotografia…',
    option('Nunca vi esse sujeito.', talk('stranger6')),
    option(
      'É ele que você procura?',
      talk('stranger6'),
      say('O resto da foto. Você quer que eu encontre o resto.'),
    ),
  ),
  talk('stranger5'),
  say('Tem a casa errada. Se eu achar o endereço dele, você vai embora?'),
  talk('stranger7'),
  scene('depart'),
  fx('vanish'),
  wait(0.84),
  next('archive'),
  say('A loja do pai. O livro dos negativos ainda está lá em cima.'),
]
const second: Script = [
  scene('visitor2'),
  talk('knock1'),
  say('Ele se chama Evan. Eu falei com o bar.'),
  talk('knock2'),
  select(
    'A fita',
    option('Eu só ouvi agora.', talk('knock4'), say('Uma vez. Tinha alguém lá com o meu nome.')),
    option('A fita nem é minha.', talk('knock5'), say('Isso não prova nada.')),
  ),
  talk('knock3'),
  scene('depart'),
  fx('tick'),
  next('files'),
  say('Evan, com W. Se ele era cliente, está no fichário do escritório.'),
]
const answeringMachine: Script = [
  puzzle('phone'),
  move({ receiver: 1 }),
  fx('answer'),
  wait(0.32),
  talk('machine1'),
  fx('beep'),
  wait(0.29),
  select(
    'Depois do sinal',
    option(
      'Evan, tem alguém à sua procura.',
      say('Meu nome é Henry. Tem um homem aqui em casa que…'),
      done('warned'),
    ),
    option('Escutar em silêncio.', wait(1.09)),
  ),
  fx('click'),
  talk('machine2'),
  fx('beep'),
  wait(0.38),
  talk('machine3'),
  wait(1.71),
  fx('breathe'),
  wait(0.71),
  talk('machine4'),
  fx('busy'),
  wait(0.77),
  move({ receiver: 0 }),
  fx('hang'),
  say('Essa é a minha voz. Foi o que eu disse quando o telefone tocou.'),
  page('returnCall'),
  done('dialed'),
  say('A chuva deve ter cruzado as linhas.'),
]
const last = (s: State): Script => [
  scene('visitor3'),
  wait(0.85),
  talk('address1'),
  select(
    'Entregar as provas',
    option(
      'Evan Ward. O homem do retrato.',
      say('A lavanderia trouxe o casaco dele pra cá. Tenho o canhoto e a ficha da loja.'),
    ),
    option(
      'O casaco foi entregue aqui por engano.',
      say('Olhe as iniciais no canhoto. E. W. Evan Ward, o homem da foto.'),
    ),
  ),
  ...(s.pages.includes('score')
    ? [say('O Evan acabou de ganhar uma partida lá no bar. Deu no rádio.')]
    : []),
  ...(has(s, 'warned') ? [say('Eu também liguei pra ele. Deixei um aviso.')] : []),
  talk('address2'),
  say('Laurel Lane, número sessenta e um. A minha é a dezesseis. Inverteram os algarismos.'),
  talk('address3'),
  say('Tenho. Pode ir.'),
  wait(0.84),
  talk('final'),
  wait(0.57),
  scene('depart'),
  scene('bright'),
  next('quiet'),
  fx('quiet'),
  wait(1.216),
  say('Ele foi embora.'),
  wait(0.873),
  fx('dryer'),
  say('A roupa. Tinha até esquecido.'),
]
export function actions(s: State, id: string): Script {
  const k = s.stage
  switch (id) {
    case 'mail':
      if (k === 'letter')
        return [
          fx('letter'),
          page('slip'),
          next('overlay'),
          say('Duas vias da mesma entrega. A mesa de luz ainda está no quarto dos fundos.'),
        ]
      return [
        fx('letter'),
        page('post'),
        done('mail'),
        say('Vou ter que falar com a Jo sobre aquele carro.'),
      ]
    case 'bags':
      return [
        puzzle('bags'),
        done('bags'),
        fx('rustle'),
        say('O leite primeiro. Depois guardo o resto na prateleira.'),
      ]
    case 'fridge':
      if (has(s, 'bags') && !has(s, 'fridge'))
        return [
          fx('open'),
          move({ icebox: 1 }),
          wait(0.51),
          fx('drop'),
          wait(0.4),
          move({ icebox: 0 }),
          done('fridge'),
          fx('click'),
        ]
      return [
        fx('open'),
        move({ icebox: s.motion.icebox ? 0 : 1 }),
        say(has(s, 'fridge') ? 'Amanhã preciso comprar ovos.' : 'As sacolas estão ali no balcão.'),
      ]
    case 'pantry':
      if (!has(s, 'bags')) return [say('Ainda não separei as compras.')]
      if (!has(s, 'pantry')) return [fx('rustle'), done('pantry'), say('Café, farinha. Tudo no lugar.')]
      return [say('Há café suficiente até dezembro.')]
    case 'sink':
      if (!has(s, 'dishes'))
        return [puzzle('sink'), fx('tray'), done('dishes'), say('Deixo secar aqui mesmo.')]
      if (k === 'tidy' && has(s, 'hung'))
        return [
          fx('tray'),
          done('storedDishes'),
          next('supplies'),
          say('Pronto. Só falta a lâmpada da escada.'),
        ]
      return [fx('water'), say('Por mais que aperte, essa torneira sempre pinga.')]
    case 'hamper':
      return [
        fx('rustle'),
        done('basket'),
        say('Essas camisas soltam tinta. Melhor conferir o ciclo antes de ligar a máquina.'),
      ]
    case 'washer':
      if (k === 'quiet')
        return [
          fx('open'),
          fx('rustle'),
          next('tidy'),
          say('Cheiro de sabão. O varal ainda está livre.'),
        ]
      if (has(s, 'washed'))
        return [say(since(s, 'tidy') ? 'O tambor está vazio.' : 'Deixo pra tirar mais tarde.')]
      if (!has(s, 'basket')) return [say('O cesto está no meu quarto, junto à cadeira.')]
      return [puzzle('washer'), fx('wash'), done('washed')]
    case 'washNote':
      return [page('care')]
    case 'line':
      if (k === 'tidy' && !has(s, 'hung'))
        return [
          puzzle('hang'),
          done('hung'),
          fx('rustle'),
          say('Amanhã cedo já vai estar tudo seco. Vou guardar os pratos.'),
        ]
      return [say('A corda que meu pai pôs aqui ainda aguenta.')]
    case 'sash':
      if (k === 'wind')
        return [
          fx('latch'),
          move({ sash: 0 }),
          say('O trinco está inteiro. Como é que subiu sozinho?'),
          fx('floor'),
          wait(0.45),
          next('drip'),
          fx('water'),
          say('Água correndo. No banheiro?'),
        ]
      if (!has(s, 'sash'))
        return [
          puzzle('latch'),
          move({ sash: 0 }),
          fx('latch'),
          done('sash'),
          say('Agora sim. Bem presa.'),
        ]
      if (since(s, 'quiet')) return [say('Parou de chover.')]
      return [say('Está bem trancada.')]
    case 'tap':
      if (k === 'drip' && !has(s, 'tapOff'))
        return [
          fx('click'),
          done('tapOff'),
          wait(0.52),
          say('A água está gelada. Como é que o espelho embaçou?'),
        ]
      return [say('A torneira está fechada.')]
    case 'glass':
      if (k === 'drip') {
        if (!has(s, 'tapOff')) return [say('Melhor fechar a água antes que a pia transborde.')]
        return [
          puzzle('mist'),
          page('mist'),
          next('signal'),
          fx('static'),
          say('Esse chiado… é a televisão lá embaixo.'),
        ]
      }
      return [
        say(
          s.pages.includes('mist')
            ? 'O vidro está limpo.'
            : 'Esqueci de fazer a barba. Deixo pra amanhã.',
        ),
      ]
    case 'highLamp':
      if (k === 'height')
        return [scene('bulb'), puzzle('bulb'), next('fall'), scene('fall'), next('end'), scene('finish')]
      return [done('defer'), say('A lâmpada de cima queimou de novo. Depois eu busco a escadinha.')]
    case 'bulb':
    case 'steps':
      if (k === 'supplies')
        return [
          fx(id === 'steps' ? 'stool' : 'rustle'),
          done(id),
          say(id === 'steps' ? 'Achei a escadinha.' : 'Ainda tem uma de sessenta.'),
        ]
      return [
        say(
          id === 'steps'
            ? 'Minha escadinha. É a única que cabe no carro.'
            : 'A última lâmpada reserva. Vou deixar pra depois.',
        ),
      ]
    case 'recipe':
      return [page('recipe')]
    case 'joNote':
      return [page('jo')]
    case 'stove':
      if (k === 'cook')
        return [
          puzzle('stove'),
          fx('pour'),
          scene('plate'),
          next('meal'),
          say('Quente o bastante. O jornal está na mesa de jantar.'),
        ]
      return [say(k === 'home' ? 'Quero terminar tudo antes de jantar.' : 'Já desliguei o fogão.')]
    case 'news':
    case 'meal':
      if (k === 'meal')
        return [
          fx('tray'),
          page('news'),
          scene('dark'),
          next('ring'),
          wait(1.27),
          say('A essa hora? Deve ser a Jo.'),
        ]
      if (k === 'prepare')
        return [
          puzzle('case'),
          page('case'),
          next('declare'),
          say('Sessenta e um. Era isso. Vou mostrar a ele.'),
        ]
      return [page('news')]
    case 'phone':
      if (k === 'ring')
        return [
          move({ receiver: 1 }),
          fx('answer'),
          say('Alô?'),
          wait(1.71),
          fx('breathe'),
          wait(0.71),
          say('Jo? Tá me ouvindo?'),
          fx('busy'),
          wait(0.931),
          move({ receiver: 0 }),
          fx('hang'),
          next('stopped'),
          say('Deve ser a chuva na linha.'),
          wait(0.43),
          say('Que silêncio. O relógio parou.'),
        ]
      if (k === 'callBar')
        return [
          puzzle('phone'),
          move({ receiver: 1 }),
          fx('answer'),
          wait(0.424),
          talk('bar1'),
          say('Estou procurando um homem de bigode. Camisa xadrez, jaqueta jeans.'),
          talk('bar2'),
          talk('bar3'),
          say('Pro dezesseis? Esta é a minha casa.'),
          talk('bar4'),
          fx('busy'),
          move({ receiver: 0 }),
          page('call'),
          next('coat'),
        ]
      if (canRingEvan(s)) return has(s, 'dialed') ? [page('returnCall')] : answeringMachine
      if (since(s, 'quiet'))
        return [
          fx('answer'),
          move({ receiver: 1 }),
          wait(0.53),
          say('A linha voltou. Ligo pra Jo de manhã.'),
          move({ receiver: 0 }),
          fx('hang'),
        ]
      if (k === 'home')
        return [
          fx('answer'),
          move({ receiver: 1 }),
          wait(0.725),
          say('A Jo está no trabalho. Ligo mais tarde.'),
          move({ receiver: 0 }),
          fx('hang'),
        ]
      if (k === 'encounter' || k === 'declare') return actions(s, 'visitor')
      return [fx('busy'), say('Só sinal de ocupado.')]
    case 'oldCamera':
      return [
        fx('rustle'),
        done('camera'),
        page('camera'),
        say(
          'Meu pai fotografava todo mundo que passava pela loja. Às vezes nem tirava a tampa da lente.',
        ),
      ]
    case 'keepsake':
      return has(s, 'clockPrint')
        ? []
        : [done('clockPrint'), say('O mostrador ficou bom. Vou separar a foto pra Jo.')]
    case 'clock':
      if (k === 'home' && has(s, 'camera') && !has(s, 'clockPrint')) return [scene('compose')]
      if (k === 'stopped')
        return [
          fx('tick'),
          say('Oito e dezessete. Eu dei corda na quinta.'),
          scene('revisit'),
          fx('floor'),
          wait(0.619),
          move({ guestDoor: 1 }),
          next('wind'),
          fx('latch'),
          say('Essa janela de novo…'),
        ]
      return [
        say(
          between(s, 'stopped', 'quiet')
            ? 'Ainda marca oito e dezessete.'
            : 'Está três minutos adiantado. Sempre esteve.',
        ),
      ]
    case 'tv':
    case 'remote':
      if (k === 'signal')
        return [
          puzzle('screen'),
          fx('click'),
          next('portrait'),
          say('Era o meu hall. Não tinha nada ali do lado do telefone.'),
        ]
      if (between(s, 'portrait', 'quiet')) return [say('Nem ligado na tomada está.')]
      return [move({ television: s.motion.television ? 0 : 1 }), fx('switch')]
    case 'photo':
      return [
        fx('page'),
        page('photo', true),
        say('O carimbo é da nossa loja, mas eu nunca vi esse homem.'),
        fx('blackout'),
        next('blackout'),
        wait(0.57),
        say('Ótimo. O quadro fica junto à caldeira.'),
      ]
    case 'breaker':
      if (k === 'blackout')
        return [
          puzzle('power'),
          next('encounter'),
          fx('switch'),
          wait(0.61),
          talk('empty'),
          say('Veio de cima. Perto do telefone.'),
        ]
      return [say('Os dois circuitos estão funcionando.')]
    case 'visitor':
      return k === 'encounter' ? first : k === 'declare' ? last(s) : k === 'knock' ? second : []
    case 'album':
      if (k === 'archive')
        return [
          puzzle('files'),
          page('book'),
          next('desk'),
          say('A gaveta de avulsos. Fica na minha escrivaninha.'),
        ]
      return s.pages.includes('book')
        ? [page('book')]
        : [page('jo'), say('A Jo organizou as fotos por serviço. Cada ano tem o seu caderno.')]
    case 'negative':
      return [
        fx('click'),
        page('negative'),
        move({ deskDrawer: 0 }),
        next('expose'),
        say('O laboratório no porão. Faz tanto tempo que não uso o ampliador.'),
      ]
    case 'chemistry':
      return [page('baths')]
    case 'develop':
      if (k === 'expose')
        return [
          ...(has(s, 'developed') ? [] : [page('baths'), puzzle('lab'), fx('tray'), done('developed')]),
          puzzle('loupe'),
          { kind: 'state', stage: 'lookup', archive: 'print' },
          fx('creak'),
          say('Dois copos. Quem tirou a foto estava bebendo com ele.'),
          say('Blue Heron. Será que ainda consta na lista telefônica?'),
        ]
      return s.pages.includes('print')
        ? [page('print')]
        : [say('Sem negativo não adianta ligar o ampliador.')]
    case 'directory':
      if (k === 'lookup') return [puzzle('directory'), page('pub'), next('callBar')]
      return s.pages.includes('pub')
        ? [page('pub')]
        : [say('A lista de noventa e cinco. Preciso pedir uma nova.')]
    case 'coat':
      if (k === 'coat')
        return [
          fx('rustle'),
          page('tag', true),
          say('A etiqueta está costurada pelo avesso.'),
          fx('steps'),
          wait(1.19),
          say('Tem alguém no corredor.'),
          next('danger'),
          scene('breathe'),
        ]
      return [say('O forro está seco agora.')]
    case 'hide':
      return [scene('hide'), next('attic'), say('O desenho é o fecho do baú que levei pro sótão.')]
    case 'ledger':
      return [page('pool')]
    case 'trunk':
      if (k === 'attic' && !s.motion.lidTrunk)
        return [puzzle('padlock'), fx('open'), move({ lidTrunk: 1 }), wait(0.586)]
      return [
        say(
          s.motion.lidTrunk
            ? 'Só sobraram papéis velhos.'
            : 'Um fecho de três números. Meu pai nunca trancava isso.',
        ),
      ]
    case 'tape':
      return [
        fx('click'),
        page('tape'),
        next('listen'),
        say('O toca-fitas da sala. Tomara que as correias ainda prestem.'),
      ]
    case 'stereo':
      if (k === 'listen')
        return [
          puzzle('tape'),
          page('tracks'),
          fx('knock'),
          next('knock'),
          say('As mesmas três batidas. Na porta da frente.'),
        ]
      if (s.pages.includes('tracks')) return [page('tracks')]
      return [fx('click'), say('Não tem fita no aparelho.')]
    case 'caseNote':
      return [page('tracks')]
    case 'front':
      if (k === 'knock') return second
      if (k === 'encounter' || k === 'declare') return actions(s, 'visitor')
      return [fx('latch'), say(normalOutside(s))]
    case 'index':
      if (k === 'files')
        return [
          puzzle('index'),
          page('file'),
          next('tune'),
          say('Rota Oeste. O jornal dizia que iam anunciar o desvio no rádio da cozinha.'),
        ]
      if (s.pages.includes('file')) return [page('file')]
      return [say('Uma ficha por sobrenome. Até os clientes da época do meu pai estão aqui.')]
    case 'radio':
      if (k === 'tune')
        return [
          puzzle('radio'),
          page('radio'),
          next('letter'),
          fx('drop'),
          wait(0.57),
          say('Passaram alguma coisa por baixo da porta.'),
        ]
      if (s.pages.includes('radio')) return [page('radio')]
      return [fx('dial'), talk('news1'), talk('news2'), fx('switch')]
    case 'viewer':
      if (k === 'overlay')
        return [
          puzzle('align'),
          page('address'),
          next('prepare'),
          say('A mesma rua, os números invertidos. Preciso espalhar tudo sobre a mesa de jantar.'),
        ]
      if (s.pages.includes('address')) return [page('address')]
      return [
        say('Meu pai usava essa mesa para comparar negativos. Até a menor diferença salta aos olhos.'),
      ]
    default:
      return []
  }
}
function normalOutside(s: State) {
  return until(s, 'ring')
    ? 'Vai chover. Hoje eu fico em casa.'
    : since(s, 'quiet')
      ? 'O céu já está abrindo.'
      : 'Só a minha sombra no vidro.'
}
const labels: Record<string, string> = {
  tap: 'Examinar torneira',
  glass: 'Olhar o espelho',
  oldCamera: 'Câmera de meu pai',
  phone: 'Usar telefone',
  front: 'Conferir a porta',
  mail: 'Recolher correspondência',
  clock: 'Examinar relógio',
  photo: 'Pegar fotografia',
  bulb: 'Lâmpada reserva',
  pantry: 'Prateleira da despensa',
  fridge: 'Abrir geladeira',
  sink: 'Examinar pia',
  stove: 'Examinar fogão',
  radio: 'Ligar o rádio',
  recipe: 'Ler receita',
  bags: 'Separar compras',
  tv: 'Ligar televisão',
  remote: 'Usar controle remoto',
  caseNote: 'Examinar estojo',
  stereo: 'Examinar toca-fitas',
  directory: 'Lista telefônica',
  negative: 'Pegar negativo',
  index: 'Consultar fichário',
  news: 'Ler jornal',
  meal: 'Examinar mesa',
  highLamp: 'Examinar lâmpada',
  joNote: 'Ver fotografia',
  hamper: 'Pegar cesto de roupa',
  sash: 'Conferir janela',
  coat: 'Examinar paletó',
  hide: 'Entrar no guarda-roupa',
  album: 'Consultar arquivo',
  viewer: 'Usar mesa de luz',
  washer: 'Examinar lavadora',
  line: 'Verificar varal',
  washNote: 'Ler instruções',
  steps: 'Escadinha de madeira',
  develop: 'Examinar ampliador',
  chemistry: 'Ler ficha do laboratório',
  breaker: 'Verificar quadro de força',
  tape: 'Pegar fita',
  trunk: 'Examinar baú',
  ledger: 'Examinar folha de pontuação',
  visitor: 'Falar com a visita',
}
const verbs: Record<string, string> = {
  tap: 'Fechar torneira',
  glass: 'Limpar o espelho',
  pantry: 'Guardar produtos secos',
  fridge: 'Guardar leite e manteiga',
  sink: 'Lavar a louça',
  stove: 'Preparar a sopa',
  meal: 'Jantar',
  phone: 'Atender telefone',
  sash: 'Fechar janela',
  washer: 'Lavar a roupa',
  breaker: 'Abrir quadro de força',
  trunk: 'Examinar fecho',
  develop: 'Revelar negativo',
  highLamp: 'Trocar a lâmpada',
  steps: 'Pegar escadinha',
  bulb: 'Pegar lâmpada',
  line: 'Estender roupa',
  tv: 'Ajustar televisão',
  radio: 'Sintonizar rádio',
  stereo: 'Ouvir a fita',
}
export function label(s: State, f: Pick<Focus, 'text' | 'kind' | 'id' | 'room'>, target: string) {
  if (f.text) return f.text
  const id = f.id
  if (f.kind === 'switch') {
    const lamp = portableLamps.has(id)
    return (s.off.includes(lamp ? id : f.room) ? 'Acender ' : 'Apagar ') + (lamp ? 'abajur' : 'luz')
  }
  if (f.kind === 'door' || f.kind === 'drawer') {
    const what =
      f.kind === 'drawer'
        ? 'a gaveta'
        : ['wardrobe', 'wardrobeR', 'myCloset', 'myClosetR'].includes(id)
          ? 'o guarda-roupa'
          : 'a porta'
    return (s.motion[id] ? 'Fechar ' : 'Abrir ') + what
  }
  if (id === 'oldCamera') return 'Pegar câmera instantânea'
  if (id === 'clock' && s.stage === 'home' && has(s, 'camera') && !has(s, 'clockPrint'))
    return 'Enquadrar o relógio'
  if (id === 'phone' && canRingEvan(s))
    return has(s, 'dialed') ? 'Rever a ligação' : 'Ligar para Evan Ward'
  if (id === 'phone' && s.stage === 'callBar') return 'Discar o número do bar'
  if (id === 'washer' && s.stage === 'quiet') return 'Retirar a roupa'
  if (id === 'meal' && s.stage === 'prepare') return 'Organizar provas'
  if (id === 'sink' && s.stage === 'tidy') return 'Guardar a louça'
  if (id === 'sash' && !has(s, 'sash')) return 'Fechar janela'
  if (id === 'sink' && !has(s, 'dishes')) return 'Lavar a louça'
  if (id === 'washer' && has(s, 'basket') && !has(s, 'washed')) return 'Lavar a roupa'
  if (id === 'fridge' && s.motion.icebox) return 'Fechar geladeira'
  if (id === 'tv' || id === 'remote') {
    if (s.stage === 'signal') return 'Ajustar televisão'
    if (between(s, 'portrait', 'quiet')) return 'Examinar televisão'
    if (s.motion.television) return 'Desligar televisão'
  }
  if (id === 'develop' && s.stage === 'expose' && has(s, 'developed')) return 'Examinar ampliação'
  if (id === 'pantry' && has(s, 'bags') && !has(s, 'pantry')) return 'Guardar produtos secos'
  if (id === 'fridge' && has(s, 'bags') && !has(s, 'fridge')) return 'Guardar leite e manteiga'
  if (target === id && verbs[id]) return verbs[id]
  return labels[id] ?? 'Examinar'
}
export function act(s: State, f: Pick<Focus, 'text' | 'hint' | 'kind' | 'id' | 'room'>): Script {
  if (f.id === 'family' && displacedPortrait(s)) {
    if (s.pages.includes('frame')) return [page('frame')]
    return [
      fx('tick'),
      say('Onde foi parar a foto da casa?'),
      page('frame'),
      say('A fita que o pai colou atrás da moldura continua inteira.'),
    ]
  }
  if (f.kind === 'look') return [say(f.hint ?? '')]
  if (f.kind === 'switch') {
    if (s.stage === 'blackout') return [fx('switch'), say('Sem energia.')]
    const circuit = portableLamps.has(f.id) ? f.id : f.room
    if (s.off.includes(circuit)) s.off = s.off.filter((k) => k !== circuit)
    else s.off.push(circuit)
    return [fx('switch')]
  }
  if (f.kind === 'drawer' || f.kind === 'door') return againstDoor(s, f as Focus)
  return actions(s, f.id)
}
