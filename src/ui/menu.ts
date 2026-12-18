import notices from '../third-party.txt?raw'
import { version } from '../../package.json'
import { asset } from '../assets'
import { description, exportGame, importGame, transferPage } from './transfer'
import { chapter, chapterLabels, type State } from '../simulation/progress'
import { LightTable } from './light-table'
import { hasEnded, restore, storeSettings, complete, persist, type Settings } from '../simulation/save'
import { icon, el, small, arrow, rule, moth } from './icon'
const choices = (a: string[][]) =>
  `<nav class="choices" aria-label="Menu">${a.map(([id, title], i) => `<button type="button" class="choice${i === 0 ? ' chosen' : ''}" data-action="${id}"><i></i><span>${title}</span><i></i></button>`).join('')}</nav>`
const brand = `<h1 class="brand"><span>Casa</span><span>Errada</span></h1>`
const controls = [
  ['W A S D', 'Caminhar'],
  ['Mouse', 'Olhar ao redor'],
  ['E / Clique', 'Interagir ou avançar a fala'],
  ['Shift', 'Andar depressa'],
  ['C', 'Abaixar-se'],
  ['F', 'Lanterna'],
  ['V', 'Câmera instantânea'],
  ['J / Tab', 'Caderno e pistas'],
  ['M', 'Planta da casa'],
  ['Espaço', 'Avançar ou segurar'],
  ['Esc / P', 'Pausa ou voltar'],
]
export const controlsPage =
  () => `<h2>Como jogar</h2><div class="keys">${controls.map(([key, action]) => `<div><kbd>${key}</kbd><span>${action}</span></div>`).join('')}</div>
 <p class="smallprint">Aproxime-se de um objeto e aponte o centro da tela para ele. Se o mouse estiver livre, arraste para olhar ou use as setas. No toque, deslize à esquerda para andar e à direita para olhar.</p>
 <p class="smallprint">Escolha uma tarefa no caderno para acompanhar seus próximos passos. O jogo salva automaticamente. Use o ícone de disquete no menu principal para transferir partidas.</p>`
const credits = `<h2>Créditos</h2><div class="credits"><p class="smallprint">Casa Errada &nbsp; · &nbsp; Edição ${version}</p><h3>Conceito e história original</h3><p>Henrique Girão</p><h3>Roteiro do jogo e desenvolvimento</h3><p>Codex · OpenAI</p><h3>Direção de arte</h3><p>Modelagem procedural, fotografia e ilustrações geradas para Casa Errada com OpenAI</p><h3>Som e vozes</h3><p>Composição e mixagem originais<br>Voz sintética Faber · Piper, português brasileiro</p><h3>Tecnologia</h3><p>Three.js · Rapier · Embree · Meshoptimizer</p><h3>Tipografia</h3><p>Cinzel · Cormorant Garamond · Alegreya<br>Alegreya Sans · IBM Plex Mono · Special Elite · Caveat</p>
 <p class="smallprint">Obra de ficção. Contém situações de tensão, luzes oscilantes e referências a violência e consumo de álcool.</p>
 <details class="notices"><summary>Licenças e atribuições</summary><pre></pre></details></div>`
const options = (cfg: Settings) => {
  const range = (key: keyof Settings, label: string, min = 0, max = 100, unit = '%', step = 1) =>
    `<label class="slider"><span>${label}</span><input type="range" min="${min}" max="${max}" value="${cfg[key]}" data-pref="${key}" step="${step}"><output data-unit="${unit}">${cfg[key]}${unit}</output></label>`
  const toggle = (key: keyof Settings, name: string) =>
    `<label class="toggle"><span>${name}</span><input type="checkbox" data-pref="${key}" ${cfg[key] ? 'checked' : ''}><i></i></label>`
  return `<h2>Opções</h2><div class="prefs">
 <h3>Áudio</h3>${range('sound', 'Volume geral')}${range('voices', 'Vozes')}${range('ambient', 'Ambiente')}${toggle('muted', 'Silenciar áudio')}
 <h3>Câmera e imagem</h3>${range('sensitivity', 'Sensibilidade', 5, 100)}${range('fov', 'Campo de visão', 54, 86, '°')}${range('bright', 'Brilho', 55, 175)}
 <label><span>Resolução</span><select data-pref="resolution">${[
   [0, 'Automática'],
   [100, 'Nativa'],
   [80, 'Alta'],
   [60, 'Média'],
   [40, 'Reduzida'],
 ]
   .map(
     ([a, b]) => `<option value="${a}" ${Number(a) === cfg.resolution ? 'selected' : ''}>${b}</option>`,
   )
   .join('')}</select></label>
 ${toggle('showTorch', 'Mostrar a lanterna na mão')}${toggle('invert', 'Inverter eixo vertical')}${toggle('unlocked', 'Olhar arrastando o mouse')}
 <h3>Acessibilidade</h3>${toggle('motion', 'Balanço da câmera')}${toggle('safe', 'Suavizar clarões')}${toggle('captions', 'Legendar sons do ambiente')}${range('size', 'Tamanho do texto', 85, 145, '%', 5)}${toggle('hints', 'Mostrar lembretes')}${toggle('dot', 'Ponto central')}
 </div>`
}
export type Page =
  | 'main'
  | 'pause'
  | 'options'
  | 'controls'
  | 'credits'
  | 'confirm'
  | 'leave'
  | 'copies'
  | 'replace'
  | 'table'
export class Menu {
  page: Page = 'main'
  root = el('#front')
  paused = false
  private incoming: State | null = null
  private table?: LightTable
  constructor(
    public config: Settings,
    private start: (saved: State | null) => void,
    private resume: () => void,
    private leave: () => void,
    private change: () => void,
    private sound: (click: boolean) => void,
  ) {
    for (const box of [this.root, el('#pause')]) {
      box.addEventListener('pointerover', (ev) => {
        const target = (ev.target as Element).closest<HTMLElement>('.choice')
        if (!target || target.classList.contains('chosen')) return
        this.choose(target)
      })
      box.addEventListener('click', (ev) => {
        const target = (ev.target as Element).closest<HTMLElement>('[data-action]')
        if (!target) return
        this.action(target.dataset.action!)
      })
      box.addEventListener('input', (ev) => {
        const target = ev.target as HTMLInputElement
        if (!target.dataset.pref) return
        const key = target.dataset.pref as keyof Settings
        const val = target.type === 'checkbox' ? target.checked : Number(target.value)
        Object.assign(config, { [key]: val })
        const display = target.nextElementSibling
        if (display instanceof HTMLOutputElement) display.value = val + display.dataset.unit!
        this.change()
        storeSettings(config)
        this.refreshButtons()
      })
    }
    document.addEventListener('fullscreenchange', () => this.refreshButtons())
  }
  private choose(target: HTMLElement) {
    this.root.querySelectorAll('.chosen').forEach((t) => t.classList.remove('chosen'))
    target.classList.add('chosen')
    this.sound(false)
  }
  private refreshButtons() {
    const audio = el('[data-action="mute"]', this.root)
    if (audio) {
      audio.innerHTML = icon(this.config.muted ? 'muted' : 'volume')
      audio.title = audio.ariaLabel = this.config.muted ? 'Ativar áudio' : 'Silenciar áudio'
    }
    const full = el('[data-action="fullscreen"]', this.root)
    if (full) {
      full.innerHTML = icon(document.fullscreenElement ? 'exit' : 'fullscreen')
      full.title = full.ariaLabel = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'
    }
  }
  key(event: KeyboardEvent) {
    if (this.root.hidden) return
    const code = event.code
    if (code === 'Escape' || code === 'KeyP') {
      if (this.page === 'pause') this.action('resume')
      else if (this.page !== 'main') this.action('back')
      return
    }
    if (this.table) {
      this.table.key(event)
      return
    }
    if ((event.target as HTMLElement)?.matches('input,select')) return
    const list = [...this.root.querySelectorAll<HTMLElement>('.choice')]
    if (code === 'Enter' || code === 'Space') {
      if ((event.target as HTMLElement)?.matches('button:focus-visible') && event.code === 'Enter')
        return
      event.preventDefault()
      if (!event.repeat) list.find((t) => t.classList.contains('chosen'))?.click()
    } else if (list.length > 0 && ['ArrowDown', 'KeyS', 'ArrowUp', 'KeyW'].includes(code)) {
      event.preventDefault()
      const i = list.findIndex((t) => t.classList.contains('chosen'))
      const dir = code === 'ArrowUp' || code === 'KeyW' ? -1 : 1
      this.choose(list[(list.length + i + dir) % list.length])
    }
  }
  action(name: string) {
    this.sound(true)
    if (name === 'mute') {
      this.config.muted = !this.config.muted
      storeSettings(this.config)
      this.change()
      this.refreshButtons()
      return
    }
    if (name === 'fullscreen') {
      if (document.fullscreenElement) void document.exitFullscreen()
      else void document.documentElement.requestFullscreen?.().catch(() => {})
      return
    }
    const prev = this.paused ? 'pause' : 'main'
    if (name === 'export') {
      const previous = restore()
      if (!previous) return
      exportGame(previous)
      el('.file-status', this.root).textContent = 'Guarde o arquivo JSON junto com o jogo.'
      return
    }
    if (name === 'import' && !this.paused) {
      const input = el<HTMLInputElement>('input[type=file]', this.root)
      input.value = ''
      input.click()
      return
    }
    if (name === 'open' && this.incoming && !this.paused) {
      const s = this.incoming
      this.incoming = null
      if (s.stage === 'end') {
        // A completed campaign restores its photographs without entering play.
        complete()
        persist(s)
        this.show('table')
        return
      }
      this.hide()
      this.start(s)
      return
    }
    if (name === 'back' && this.page === 'replace') {
      this.show('copies')
      return
    }
    if (name === 'resume') {
      this.hide()
      this.resume()
      return
    }
    if (name === 'return') {
      this.hide()
      this.leave()
      return
    }
    if (name === 'continue') {
      this.hide()
      this.start(restore())
      return
    }
    if (name === 'new') {
      const saved = restore()
      if (saved && (saved.stage !== 'end' || saved.album.length)) {
        this.show('confirm')
        return
      }
    }
    if (name === 'new' || name === 'accept') {
      this.hide()
      this.start(null)
      return
    }
    this.show(name === 'back' ? prev : (name as Page))
  }
  hide() {
    this.root.hidden = true
    this.root.replaceChildren()
  }
  show(page: Page) {
    if (page !== 'replace') this.incoming = null
    if (page === 'main' || page === 'pause') this.paused = page === 'pause'
    this.root = el(this.paused ? '#pause' : '#front')
    this.page = page
    this.root.hidden = false
    this.table = undefined
    const save = ['pause', 'main', 'copies', 'replace', 'table', 'confirm'].includes(page)
      ? restore()
      : null
    if (page === 'table' && !this.paused && (hasEnded() || save?.stage === 'end')) {
      this.table = new LightTable(this.root, save?.stage === 'end' ? save.album : [], this.sound)
      return
    }
    const full = document.fullscreenEnabled ? small('fullscreen', 'Tela cheia', 'fullscreen') : ''
    const tools = `<div class="quick">${page === 'main' ? small('copies', 'Partidas', 'save') : ''}${small('mute', 'Silenciar áudio', 'volume')}${full}</div>`
    if (page === 'main') {
      const items = [
        ['new', 'Novo jogo'],
        ['controls', 'Como jogar'],
        ['options', 'Opções'],
        ['credits', 'Créditos'],
      ]
      if (save && save.stage !== 'end') items.unshift(['continue', 'Continuar'])
      if (hasEnded() || save?.stage === 'end')
        items.splice(items.length - 1, 0, ['table', 'Mesa de luz'])
      this.root.innerHTML = `<div class="cover" style="background-image:url('${asset('art/casa.webp')}')"><div class="glow"></div><div class="dust"></div></div>
    <div class="veil"></div>
    <div class="main-menu">
     <div class="logo">${brand}${rule}</div>
     ${choices(items)}
    </div>
    <div class="advice">${icon('headphones')}<span>Recomenda-se o uso de fones de ouvido</span></div>${tools}`
      this.specks()
    } else {
      let content = ''
      if (page === 'pause')
        content = `<div class="pause-title">${moth}<h2>Pausa</h2>${save ? `<p>${chapterLabels[chapter(save)]}</p>` : ''}</div>${choices(
          [
            ['resume', 'Retomar'],
            ['copies', 'Partidas'],
            ['controls', 'Como jogar'],
            ['options', 'Opções'],
            ['leave', 'Menu principal'],
          ],
        )}`
      else if (page === 'copies') content = transferPage(save, this.paused) + arrow('back', 'Voltar')
      else if (page === 'replace' && this.incoming) {
        const album = this.incoming.stage === 'end'
        const confirm =
          save && save.stage !== 'end'
            ? 'A partida atual será substituída.'
            : save?.album.length
              ? 'As fotos da partida anterior sairão da mesa de luz.'
              : album
                ? 'O álbum será restaurado na mesa de luz.'
                : 'Continuar a partir deste ponto?'
        content = `<h2>${album ? 'Restaurar a galeria?' : 'Abrir esta partida?'}</h2>${description(this.incoming)}<p class="prompt-note">${confirm}</p>${choices(
          [
            ['back', 'Cancelar'],
            ['open', album ? 'Restaurar galeria' : 'Abrir partida'],
          ],
        )}`
      } else if (page === 'leave' || page === 'confirm') {
        content = `<h2>${page === 'leave' ? 'Voltar ao menu?' : 'Iniciar novo jogo?'}</h2><p class="prompt-note">${page === 'leave' ? 'Seu progresso até a última ação concluída será mantido.' : save?.stage === 'end' ? 'O novo jogo substituirá seu álbum. Antes de continuar, salve as fotos que quiser na mesa de luz.' : 'O novo jogo substituirá o progresso salvo neste navegador.'}</p>${choices(
          [
            ['back', 'Cancelar'],
            [
              page === 'leave' ? 'return' : 'accept',
              page === 'leave' ? 'Voltar ao menu' : 'Iniciar novo jogo',
            ],
          ],
        )}`
      } else
        content =
          (page === 'credits' ? credits : page === 'options' ? options(this.config) : controlsPage()) +
          arrow('back', 'Voltar')
      this.root.innerHTML = `${this.paused ? '' : `<div class="cover" style="background-image:url('${asset('art/casa.webp')}')"></div>`}<div class="submenu"><section class="menu-page ${page}">${content}</section></div>${tools}`
    }
    if (page === 'copies' && !this.paused) {
      const input = el<HTMLInputElement>('input[type=file]', this.root)
      input.onchange = async () => {
        const file = input.files?.[0]
        if (!file) return
        const data = await importGame(file).catch(() => null)
        if (!input.isConnected) return
        if (!data) {
          el('.file-status', this.root).textContent =
            'Partida inválida ou incompleta. Escolha uma cópia de Casa Errada em JSON.'
          return
        }
        this.incoming = data
        this.show('replace')
      }
    }
    if (page === 'credits') el('pre', this.root).textContent = notices
    this.refreshButtons()
  }
  private specks() {
    const box = el('.dust', this.root)
    for (let i = 0; i < 77; i++) {
      const p = document.createElement('i')
      p.style.cssText = `left:${33 + Math.random() * 55}%;top:${8 + Math.random() * 85}%;opacity:${Math.random() * 0.31};animation-delay:-${Math.random() * 24}s;animation-duration:${11 + Math.random() * 21}s`
      box.appendChild(p)
    }
  }
}
