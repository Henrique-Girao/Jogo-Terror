import { defaultPose, type Room, type Focus } from '../world/plan'
export const phases = [
  'home',
  'cook',
  'meal',
  'ring',
  'stopped',
  'wind',
  'drip',
  'signal',
  'portrait',
  'blackout',
  'encounter',
  'archive',
  'desk',
  'expose',
  'lookup',
  'callBar',
  'coat',
  'danger',
  'attic',
  'listen',
  'knock',
  'files',
  'tune',
  'letter',
  'overlay',
  'prepare',
  'declare',
  'quiet',
  'tidy',
  'supplies',
  'height',
  'fall',
  'end',
] as const
export type Phase = (typeof phases)[number]
export interface Snapshot {
  image: string
  room: Room
  stamp: string
  tag: 'clock' | 'empty' | 'room'
}
export interface State {
  version: 1
  stage: Phase
  pose: ReturnType<typeof defaultPose>
  elapsed: number
  areaTime: number
  flags: string[]
  pages: string[]
  album: Snapshot[]
  tracked?: string
  motion: Record<string, number>
  off: string[]
  visited: Room[]
  flash: boolean
  stations: number
  deaths: number
  date: number
  seen: string[]
}
export const fresh = (): State => ({
  version: 1,
  stage: 'home',
  pose: defaultPose(),
  elapsed: 0,
  areaTime: 0,
  flags: [],
  pages: [],
  album: [],
  motion: { sash: 1 },
  off: [],
  visited: ['hall'],
  flash: false,
  stations: 0,
  deaths: 0,
  date: Date.now(),
  seen: [],
})
export const has = (s: State, id: string) => s.flags.includes(id)
export function mark(s: State, id: string) {
  if (!has(s, id)) s.flags.push(id)
}
export function addPage(s: State, key: string) {
  if (!s.pages.includes(key)) s.pages.push(key)
}
export function phase(s: State) {
  return phases.indexOf(s.stage)
}
export function since(s: State, p: Phase) {
  return phase(s) >= phases.indexOf(p)
}
export function until(s: State, p: Phase) {
  return !since(s, p)
}
export function between(s: State, a: Phase, b: Phase) {
  return since(s, a) && until(s, b)
}
export const chores = ['mail', 'fridge', 'pantry', 'dishes', 'sash', 'washed', 'clockPrint'] as const
export const canRingEvan = (s: State) => between(s, 'tune', 'declare') && s.pages.includes('file')
export const displacedPortrait = (s: State) => between(s, 'attic', 'quiet')
export const weatherBroadcast = (s: State) => !!s.motion.television && !between(s, 'signal', 'quiet')
export const normal = (s: State) => until(s, 'ring') || since(s, 'quiet')
export const chapterLabels = [
  'Antes da chuva',
  'Linha cruzada',
  'O avesso da foto',
  'Achados e perdidos',
  'A última mesa',
  'Do outro lado da ponte',
  'Depois da chuva',
]
export const chapterStarts: Phase[] = ['home', 'ring', 'archive', 'lookup', 'attic', 'files', 'quiet']
export function chapter(s: State) {
  let k = chapterStarts.length - 1
  while (k > 0 && until(s, chapterStarts[k])) k--
  return k
}
export function householdTime(s: State) {
  const start = 16 * 60 + 40 + chores.filter((k) => has(s, k)).length * 20
  const mins =
    s.stage === 'home'
      ? start
      : ((
          {
            cook: 1160,
            meal: 1180,
            quiet: 1281,
            tidy: 1288,
            supplies: 1302,
            height: 1309,
            fall: 1310,
            end: 1310,
          } as Partial<Record<Phase, number>>
        )[s.stage] ?? 1217)
  return {
    h: Math.floor(mins / 60),
    m: mins % 60,
    label: String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'),
  }
}
export function go(s: State, next: Phase) {
  if (next !== s.stage) delete s.tracked
  s.stage = next
  s.areaTime = 0
  if (next === 'wind') s.motion.sash = 1
  if (next === 'drip') {
    s.motion.bathDoor = 1
    s.motion.sash = 0
  }
  if (next === 'signal') {
    s.motion.sash = 0
    s.motion.television = 0
  }
  if (next === 'blackout') s.flash = true
  if (next === 'encounter') {
    s.motion.labDoor = 1
  }
  if (next === 'archive') {
    s.motion.spareDoor = 1
  }
  if (next === 'coat') s.motion.guestDoor = 1
  if (next === 'danger') {
    s.motion.wardrobe = s.motion.wardrobeR = s.motion.guestDoor = 1
    s.flash = false
  }
  if (next === 'attic') s.motion.guestDoor = 1
  if (next === 'knock') s.motion.officeDoor = 0
  if (next === 'files') s.motion.officeDoor = 1
  if (next === 'letter') s.motion.spareDoor = 1
  if (next === 'quiet') {
    s.off = []
    s.flash = false
    s.stations = 0
    s.motion.television = 0
    s.motion.sash = 0
    for (const key of [
      'wardrobe',
      'wardrobeR',
      'icebox',
      'myCloset',
      'myClosetR',
      'labDoor',
      'deskDrawer',
      'pantryDoor',
      'lidTrunk',
    ])
      s.motion[key] = 0
  }
}
// Carry the selected activity through its individual steps. Only offer a
// task that exists in the current chapter and is still available.
const related: Record<string, string[]> = {
  mail: ['oldCamera', 'clock'],
  oldCamera: ['clock'],
  bags: ['fridge', 'pantry'],
  fridge: ['pantry'],
  pantry: ['fridge'],
  hamper: ['washer'],
}
export function follow(s: State, id: string) {
  if (checklist(s).some((t) => !t.done && t.id === id)) s.tracked = id
}
export function reconcile(s: State) {
  if (s.stage === 'home' && chores.every((k) => has(s, k))) go(s, 'cook')
  if (s.stage === 'supplies' && has(s, 'bulb') && has(s, 'steps')) go(s, 'height')
  if (s.tracked) {
    const active = checklist(s).filter((t) => !t.done)
    if (active.some((t) => t.id === s.tracked)) return
    const next = related[s.tracked]?.find((id) => active.some((t) => t.id === id))
    if (next) s.tracked = next
    else delete s.tracked
  }
}
export interface Task {
  id: string
  goal: string
  place: Room
  detail: string
  tip: string
  done?: boolean
}
function task(id: string, place: Room, goal: string, detail: string, tip: string, done = false): Task {
  return { id, goal, place, detail, tip, done }
}
export function checklist(s: State): Task[] {
  if (s.stage === 'home')
    return [
      task(
        'mail',
        'hall',
        'Recolher a correspondência',
        'Ouvi o carteiro enquanto guardava o carro.',
        'Olhe para baixo, junto à porta de entrada. As cartas caíram no capacho.',
        has(s, 'mail'),
      ),
      ...(has(s, 'mail') || has(s, 'camera')
        ? [
            has(s, 'camera')
              ? task(
                  'clock',
                  'hall',
                  'Fotografar o relógio para Jo',
                  'O relojoeiro de Portland pediu uma foto do mostrador.',
                  'Vá até o relógio do hall, perto do telefone. Deixe um pouco de espaço, mire no mostrador e levante a câmera com V ou a ação de interagir. Quando ele estiver no centro, use a ação de novo.',
                  has(s, 'clockPrint'),
                )
              : task(
                  'oldCamera',
                  'study',
                  'Buscar a câmera do pai',
                  'Jo quer uma foto do relógio para mostrar ao relojoeiro. A câmera instantânea ficou no escritório.',
                  'Abra a porta ao lado da entrada, em frente à sala de estar. A câmera está sobre uma mesinha no canto mais distante, junto à janela.',
                ),
          ]
        : []),
      ...(!has(s, 'bags')
        ? [
            task(
              'bags',
              'kitchen',
              'Separar as compras',
              'Deixei as sacolas no balcão da cozinha.',
              'Entre pela sala de estar e passe pelo arco ao lado da televisão. As sacolas estão na ilha.',
            ),
          ]
        : [
            task(
              'fridge',
              'kitchen',
              'Guardar o leite',
              'Leite e manteiga vão na geladeira.',
              'A geladeira fica no canto, ao lado da pia.',
              has(s, 'fridge'),
            ),
            task(
              'pantry',
              'pantry',
              'Guardar as compras secas',
              'Ainda tenho que guardar o café e a farinha.',
              'Abra a porta clara ao lado da pia e olhe para a prateleira do meio.',
              has(s, 'pantry'),
            ),
          ]),
      task(
        'sink',
        'kitchen',
        'Lavar a louça',
        'Prometi que não ia mais deixar louça de molho de um dia para o outro.',
        'A pia fica sob a janela, entre a geladeira e a despensa.',
        has(s, 'dishes'),
      ),
      task(
        'sash',
        'guest',
        'Fechar a janela de hóspedes',
        'Vai chover. O vento já está virando as cortinas.',
        'Suba a escada principal. Siga pelo corredor até a porta à esquerda de quem olha a frente da casa. A janela fica de frente para a rua.',
        has(s, 'sash'),
      ),
      has(s, 'basket')
        ? task(
            'washer',
            'laundry',
            'Lavar a roupa',
            'Levar o cesto até a lavanderia no porão.',
            'No térreo, contorne a escadaria pelos fundos. Desça pelo vão sob os degraus e vire à direita. A máquina é a de tampa em cima.',
            has(s, 'washed'),
          )
        : task(
            'hamper',
            'master',
            'Buscar a roupa suja',
            'Deixei o cesto no meu quarto.',
            'Suba a escada principal, dê meia-volta e siga pelo corredor. No fim, entre à direita. O cesto está ao lado da cadeira.',
          ),
    ]
  if (s.stage === 'supplies')
    return [
      task(
        'bulb',
        'pantry',
        'Pegar a lâmpada reserva',
        'A última caixa está na despensa da cozinha.',
        'Olhe na prateleira acima da farinha.',
        has(s, 'bulb'),
      ),
      task(
        'steps',
        'shop',
        'Buscar a escadinha',
        'Guardo a escadinha de madeira na oficina, no porão.',
        'Desça pela escada que começa nos fundos do hall. Vire à esquerda ao chegar ao porão. A escadinha está junto à estante.',
        has(s, 'steps'),
      ),
    ]
  if (canRingEvan(s))
    return [
      primary(s),
      task(
        'phone',
        'hall',
        'Ligar para Evan (opcional)',
        'O telefone dele está na ficha. Talvez ainda dê tempo de avisar.',
        'Use o telefone no aparador do hall. Na ficha de Evan Ward consta o número 555-0141.',
        has(s, 'dialed'),
      ),
    ]
  return [primary(s)]
}
export function current(s: State): Task {
  if (s.stage !== 'home' && s.stage !== 'supplies' && !s.tracked) return primary(s)
  const tasks = checklist(s)
  return (
    (s.tracked ? tasks.find((t) => !t.done && t.id === s.tracked) : undefined) ??
    tasks.find((t) => !t.done) ??
    task('front', 'hall', 'Conferir o caderno', '', '')
  )
}
function primary(s: State): Task {
  switch (s.stage) {
    case 'cook':
      return task(
        'stove',
        'kitchen',
        'Aquecer o jantar',
        'Uma panela de sopa no fogão. Já está ficando tarde.',
        'Use a boca da frente à direita, em fogo baixo, como diz a receita junto ao rádio.',
      )
    case 'meal':
      return task(
        'meal',
        'dining',
        'Sentar à mesa',
        'A sopa está servida. Quero ver o que saiu no jornal.',
        'Vá pela passagem em frente à cozinha, do outro lado do hall. Olhe para a tigela junto ao jornal.',
      )
    case 'ring':
      return task(
        'phone',
        'hall',
        'Atender o telefone',
        'O telefone do hall está tocando.',
        'Fica no aparador em frente à escada, perto do abajur.',
      )
    case 'stopped':
      return task(
        'clock',
        'hall',
        'Ver por que o relógio parou',
        'O pêndulo parou de bater quando desliguei.',
        'O relógio está na parede entre o aparador do telefone e a cozinha.',
      )
    case 'wind':
      return task(
        'sash',
        'guest',
        'Conferir a janela lá em cima',
        'É a janela do quarto de hóspedes. Tenho certeza de que deixei o trinco no lugar.',
        'Volte ao quarto de hóspedes no andar de cima. Olhe para o trinco na janela que dá para a rua.',
      )
    case 'drip':
      return has(s, 'tapOff')
        ? task(
            'glass',
            'bath',
            'Limpar o espelho',
            'Só um vidro embaçado. Mas tem alguma coisa desenhada ali, do lado de dentro.',
            'Olhe acima da pia. Passe a mão no espelho até enxergar a reflexão. Também é possível manter Espaço pressionado.',
          )
        : task(
            'tap',
            'bath',
            'Fechar a torneira do banheiro',
            'Escuto o barulho da água do outro lado do corredor.',
            'Saia do quarto de hóspedes e siga por trás da escada do sótão. O banheiro é a porta no fundo à esquerda, em frente ao quarto dos arquivos.',
          )
    case 'signal':
      return task(
        'tv',
        'living',
        'Desligar a televisão',
        'Dá pra ouvir o chiado daqui de cima.',
        'Na sala de estar, procure o televisor ao lado da passagem para a cozinha. Use os números do espelho. Canal 6. Estabilidade 7.',
      )
    case 'portrait':
      return task(
        'photo',
        'hall',
        'Examinar o que apareceu na mesa',
        'No lugar em que o telefone aparece na televisão, há uma coisa branca.',
        'Olhe entre o telefone e a base do abajur. Examine os dois lados da fotografia.',
      )
    case 'blackout':
      return task(
        'breaker',
        'boiler',
        'Restabelecer a luz',
        'O quadro de força fica perto da caldeira, no porão.',
        'Nos fundos do hall, desça por baixo da escada principal. Dê a volta na escada pelo depósito. Na sala da caldeira, procure o painel metálico na parede oposta à entrada.',
      )
    case 'encounter':
      return task(
        'visitor',
        'hall',
        'Voltar ao telefone',
        'Tem alguém me chamando do hall.',
        'Suba do porão e volte para o centro do hall. Olhe na direção da entrada.',
      )
    case 'archive':
      return task(
        'album',
        'spare',
        'Consultar o arquivo de fotografias',
        'O carimbo no verso parece ser da loja do pai. Jo deixou os registros no quarto dos fundos.',
        'No alto da escada, vire à direita. O livro marrom está sob a janela. Procure o serviço 27 de julho de 1989.',
      )
    case 'desk':
      return (s.motion.deskDrawer ?? 0) > 0.5
        ? task(
            'negative',
            'study',
            'Retirar o negativo',
            'A lata de filme está na gaveta aberta.',
            'Olhe para dentro da gaveta, de pé junto à cadeira.',
          )
        : task(
            'deskDrawer',
            'study',
            'Abrir a gaveta da escrivaninha',
            'Os negativos avulsos ficam na mesa grande do escritório.',
            'O escritório fica ao lado da entrada, à direita de quem entra na casa. Vá até o lado da cadeira e mire nos puxadores da gaveta comprida.',
          )
    case 'expose':
      return has(s, 'developed')
        ? task(
            'develop',
            'darkroom',
            'Examinar a ampliação',
            'É o mesmo homem, em outro instante. O que havia ao redor dele?',
            'Na bancada do laboratório, use a lupa sobre o néon, a mesa de bilhar e os dois copos no balcão.',
          )
        : task(
            'develop',
            'darkroom',
            'Revelar o quadro 17',
            'Guardaram outro negativo junto com o retrato. Talvez dê para ver onde ele estava.',
            'O laboratório fica atrás da porta nos fundos do porão, do mesmo lado da lavanderia. A ficha na mesa indica 8 segundos. Banhos I, II e III, nessa ordem.',
          )
    case 'lookup':
      return task(
        'directory',
        'study',
        'Procurar o bar na lista telefônica',
        'O letreiro aparece à esquerda da ampliação. Há uma lista em cima da mesa do escritório.',
        'O letreiro diz Blue Heron. Abra a lista em cima da escrivaninha e selecione o estabelecimento na página de bares.',
      )
    case 'callBar':
      return task(
        'phone',
        'hall',
        'Ligar para o bar',
        'Anotei o número na página da lista. Pode ser que alguém reconheça a descrição.',
        'Use o telefone do hall. Disque 555-0138 e confirme a ligação.',
      )
    case 'coat':
      return task(
        'wardrobe',
        'guest',
        'Procurar o paletó',
        'Um embrulho para um hóspede. Só há um quarto onde eu guardaria isso.',
        'No quarto de hóspedes, abra as portas do guarda-roupa e examine a etiqueta no paletó marrom.',
      )
    case 'danger':
      return task(
        'hide',
        'guest',
        'Entrar no guarda-roupa',
        'Há passos na escada. Preciso ficar fora de vista.',
        'Aproxime-se do guarda-roupa aberto. Quando os passos pararem, mantenha o fôlego preso até que se afastem.',
      )
    case 'attic':
      return (s.motion.lidTrunk ?? 0) > 0.5
        ? task(
            'tape',
            'attic',
            'Recolher a fita',
            'Tem uma fita no fundo do baú.',
            'Examine a fita de etiqueta clara dentro do baú aberto.',
          )
        : task(
            'trunk',
            'attic',
            'Investigar o baú do sótão',
            'O desenho no canhoto é igual ao fecho do baú de couro.',
            'Suba a escada estreita no andar de cima. O baú fica sob a janela do lado da rua. Consulte as cores das bolas na folha sobre a mesa, do lado oposto.',
          )
    case 'listen':
      return task(
        'stereo',
        'living',
        'Ouvir os dois lados da fita',
        'O gravador da sala de estar ainda funciona.',
        'Procure o aparelho sobre a cômoda, do lado da porta do hall. Ouça o lado A e vire a fita. No lado B, recue até 017.',
      )
    case 'knock':
      return task(
        'front',
        'hall',
        'Ver quem está batendo',
        'Três batidas. Iguais às da fita.',
        'Vá até a porta de entrada no térreo. Alguém espera por dentro.',
      )
    case 'files':
      return task(
        'index',
        'study',
        'Descobrir o sobrenome de Evan',
        'Ele deixou o telefone com o balconista. O fichário de clientes do pai tem uma seção por inicial.',
        'Procure o fichário sobre a cômoda do escritório. O canhoto indica E. W. Na gravação, o telefone termina em 41.',
      )
    case 'tune':
      return task(
        'radio',
        'kitchen',
        'Ouvir o boletim no rádio',
        'Há duas ruas Laurel na cidade. Preciso descobrir qual delas fica na rota da lavanderia.',
        'A emissora local é 101,7 FM, segundo o jornal. O rádio portátil fica na cozinha, perto do fogão.',
      )
    case 'letter':
      return task(
        'mail',
        'hall',
        'Conferir a entrada',
        'Alguma coisa passou pela fenda da porta da frente.',
        'Olhe para o capacho, no mesmo lugar onde recolheu a correspondência de tarde.',
      )
    case 'overlay':
      return task(
        'viewer',
        'spare',
        'Examinar as duas vias',
        'Dá para ler o número se eu sobrepuser as duas vias na mesa de luz.',
        'A mesa de luz fica sob a janela lateral do quarto dos fundos, no andar de cima. Gire a folha até fazer os sinais de registro coincidirem e então encaixe as duas partes.',
      )
    case 'prepare':
      return task(
        'meal',
        'dining',
        'Organizar as provas na mesa',
        'Um nome. Uma rua. Um número. Se eu puder mostrar o caminho, ele vai embora.',
        'Use a mesa da sala de jantar para comparar a ficha de cliente, o boletim e o comprovante de entrega.',
      )
    case 'declare':
      return task(
        'visitor',
        'hall',
        'Mostrar o endereço',
        'Ele está esperando no hall, junto à entrada.',
        'Volte para perto do telefone e olhe na direção da porta de entrada.',
      )
    case 'quiet':
      return task(
        'washer',
        'laundry',
        'Tirar a roupa da máquina',
        'A máquina terminou faz tempo. Ainda dá para estender a roupa hoje.',
        'Na lavanderia do porão, abra a máquina de tampa em cima.',
      )
    case 'tidy':
      return !has(s, 'hung')
        ? task(
            'line',
            'laundry',
            'Estender a roupa',
            'O varal fica ao lado do tanque.',
            'É a corda presa entre as duas barras junto à janela baixa.',
          )
        : task(
            'sink',
            'kitchen',
            'Guardar a louça',
            'Já deve estar tudo seco no escorredor.',
            'Volte para a pia da cozinha. Os pratos estão à esquerda da torneira.',
          )
    case 'height':
      return task(
        'highLamp',
        'landing',
        'Trocar a lâmpada da escada',
        'Agora tenho tudo de que preciso.',
        'Suba a escada principal até o patamar do andar de cima. Vire-se para os degraus e olhe para a lâmpada pendurada sobre eles.',
      )
    default:
      return task('', 'hall', '', '', '')
  }
}
export function targetId(s: State) {
  if (s.stage === 'coat' && s.motion.wardrobe) return 'coat'
  return current(s).id
}
export function shown(s: State, id: string) {
  switch (id) {
    case 'cameraBody':
      return !has(s, 'camera')
    case 'stream':
      return s.stage === 'drip' && !has(s, 'tapOff')
    case 'steam':
      return s.stage === 'drip'
    case 'post':
      return !has(s, 'mail') || s.stage === 'letter'
    case 'foreign':
      return s.stage === 'portrait'
    case 'bags':
      return !has(s, 'bags')
    case 'stored':
      return has(s, 'pantry')
    case 'dirty':
      return !has(s, 'dishes')
    case 'clean':
      return has(s, 'dishes') && !has(s, 'storedDishes')
    case 'dinner':
      return s.stage === 'meal'
    case 'lid':
      return s.stage === 'home' || s.stage === 'cook'
    case 'clothes':
      return !has(s, 'basket')
    case 'filmCan':
      return s.stage === 'desk' && !!s.motion.deskDrawer
    case 'wet':
      return between(s, 'wind', 'archive')
    case 'jacket':
      return between(s, 'coat', 'quiet')
    case 'linens':
      return true
    case 'washDry':
      return has(s, 'hung')
    case 'print':
      return between(s, 'lookup', 'quiet') || (s.stage === 'expose' && has(s, 'developed'))
    case 'cassette':
      return s.stage === 'attic' && !!s.motion.lidTrunk
    case 'spareBulb':
      return !has(s, 'bulb')
    case 'steps':
      return !has(s, 'steps')
    case 'tapeCase':
      return between(s, 'knock', 'quiet')
    default:
      return false
  }
}
export function usable(s: State, f: Focus, part?: string) {
  if (s.stage === 'danger') return f.id === 'hide'
  if (f.id === 'hide') return false
  if (f.id === 'coat' && !s.motion.wardrobe) return false
  if (f.kind === 'door' && s.stage === 'coat' && s.motion.wardrobe && f.id === 'wardrobeR') return false
  return !f.part || part !== 'show' || shown(s, f.part)
}
