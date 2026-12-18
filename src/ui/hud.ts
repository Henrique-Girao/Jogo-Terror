import { has, current, chapter, chapterLabels, householdTime, type State } from '../simulation/progress'
import { roomNames, type Room } from '../world/plan'
import type { Settings } from '../simulation/save'
import { el, icon } from './icon'
import type { Controller, InputKind } from './input'

export class Hud {
  root = el('#hud')
  sub = el('#subtitle')
  notify = el('#notification')
  veil = el('#atmosphere')
  prompt: HTMLElement
  dot: HTMLElement
  guide: HTMLElement
  private pad: HTMLElement
  private thumb: HTMLElement
  private goalBox: HTMLElement
  private captionBox: HTMLElement
  private subLine: HTMLElement
  private intro: HTMLElement
  private reminder = 0
  private introTime = 0
  private noticeTime = 0
  private captionTime = 0
  private flashTime = 0
  private currentLabel = ''
  private newGame = true
  private lastGoal = ''
  private lastRoom = ''
  constructor(
    private cfg: Settings,
    issue: (code: InputKind) => void,
  ) {
    this.root.innerHTML = `<div class="crosshair"></div><div class="interest"></div>
   <div class="hint-goal"></div><div class="use-hint"></div>
   <div class="guide-dot" hidden></div>
   <div class="hud-intro" hidden></div><div class="caption" hidden></div>
   <div class="flash-hud" hidden>${icon('light')}</div>
   <div class="keys-touch">
    <div class="joystick" aria-hidden="true" hidden><i></i></div>
    <button data-input="pause" aria-label="Pausar">${icon('pause')}</button>
    <button data-input="book" aria-label="Caderno">${icon('book')}</button>
    <button data-input="lens" aria-label="Câmera" hidden>${icon('camera')}</button>
    <button data-input="flash" aria-label="Lanterna">${icon('light')}</button>
    <button data-input="use" aria-label="Usar">${icon('eye')}</button>
   </div>`
    this.prompt = el('.use-hint')
    this.pad = el('.joystick')
    this.thumb = el('.joystick i')
    this.dot = el('.crosshair')
    this.guide = el('.guide-dot')
    this.goalBox = el('.hint-goal')
    this.captionBox = el('.caption')
    this.intro = el('.hud-intro')
    this.sub.innerHTML = '<div class="sub-inner"></div>'
    this.subLine = el('.sub-inner')
    this.root.addEventListener('click', (e) => {
      const btn = (e.target as Element).closest<HTMLElement>('[data-input]')
      if (btn) {
        e.preventDefault()
        issue(btn.dataset.input as InputKind)
      }
    })
  }
  setup(s: State, touch: boolean, initial: boolean) {
    this.introTime = initial ? 10 : 0
    this.newGame = initial
    this.reminder = 6.56
    this.lastRoom = this.lastGoal = this.currentLabel = ''
    this.mode(touch)
    this.updateGoal(s)
    this.text('')
    this.notify.hidden = true
    this.captionTime = this.noticeTime = 0
    this.dot.hidden = this.guide.hidden = this.prompt.hidden = true
  }
  private mode(touch: boolean) {
    this.root.classList.toggle('touch', touch)
    this.pad.hidden = true
    this.intro.innerHTML = `<div class="place-time">Ashford, Maine <i>·</i> 12 de outubro de 1996</div>
   <div class="first-keys">${touch ? 'Deslize à esquerda para andar e à direita para olhar. Toque para interagir.' : '<kbd>W A S D</kbd> Andar &nbsp; <kbd>E</kbd> Interagir &nbsp; <kbd>J</kbd> Caderno &nbsp; <kbd>M</kbd> Planta &nbsp; <kbd>Esc</kbd> Pausa'}</div>`
  }
  controls(input: Controller, moving: boolean) {
    if (input.touch !== this.root.classList.contains('touch')) this.mode(input.touch)
    if (!input.touch) return
    const stick = input.joystick
    this.pad.hidden = !stick || !moving
    if (!stick || !moving) return
    const r = input.radius
    this.pad.style.width = 2 * r + 'px'
    this.pad.style.transform = 'translate(' + (stick.x - r) + 'px,' + (stick.y - r) + 'px)'
    this.thumb.style.transform = 'translate(' + input.padX * r + 'px,' + -input.padY * r + 'px)'
    this.pad.classList.toggle('quick', Math.hypot(input.padX, input.padY) > 0.92)
  }
  reset() {
    this.root.hidden = true
    this.notify.hidden = true
    this.sub.hidden = true
    this.veil.style.cssText = ''
  }
  updateGoal(s: State, remind = false) {
    const task = current(s)
    if (!remind && this.lastGoal === task.goal) return
    this.lastGoal = task.goal
    this.reminder = 7.6
    this.goalBox.innerHTML = `<div class="goal-sub">${icon('book')} ${roomNames[task.place]}</div><div>${task.goal}</div>`
  }
  area(room: Room, s: State) {
    if (room === this.lastRoom) return
    this.lastRoom = room
    if (room === current(s).place && !this.newGame) this.reminder = Math.max(this.reminder, 4.1)
  }
  note(message: string, s = 2.56, save = false) {
    if (!this.cfg.hints && !save) return
    this.notify.innerHTML = (save ? icon('save') : '') + '<span>' + message + '</span>'
    this.notify.hidden = false
    this.noticeTime = s
  }
  showChapter(s: State) {
    const k = chapter(s)
    this.note(chapterLabels[k] + ' &nbsp; · &nbsp; ' + householdTime(s).label, 4.37)
  }
  caption(text: string, time = 2.28) {
    if (this.captionTime > 0 && this.captionBox.textContent === text) return
    this.captionTime = time
    this.captionBox.textContent = text
  }
  text(words: string, who = '', inner = false) {
    this.sub.hidden = !words
    this.subLine.replaceChildren()
    if (!words) return
    this.sub.classList.toggle('thought', inner)
    if (who) {
      const speaker = document.createElement('div')
      speaker.textContent = who
      this.subLine.append(speaker)
    }
    this.subLine.append(document.createTextNode(words))
  }
  aim(what: string, target: boolean, reading = false) {
    this.prompt.classList.toggle('below-glass', reading)
    this.dot.classList.toggle('over', !!what)
    this.dot.classList.toggle('cue', target)
    this.dot.hidden = !this.cfg.dot && !what
    this.prompt.hidden = !what
    if (!what || this.currentLabel === what) return
    this.currentLabel = what
    this.prompt.innerHTML = `<kbd>E</kbd>${icon('eye')} <span>${what}</span>`
  }
  pin(x?: number, y?: number) {
    this.guide.hidden = x == null
    if (x != null) {
      this.guide.style.left = x + '%'
      this.guide.style.top = y + '%'
    }
  }
  flash() {
    this.flashTime = 1.72
  }
  frame(dt: number, s: State, visible: boolean, look: boolean, dark = false) {
    this.root.hidden = !visible
    el('[data-input=lens]', this.root).hidden = !has(s, 'camera') || s.stage === 'danger'
    this.reminder = Math.max(0, this.reminder - dt)
    this.captionTime = Math.max(0, this.captionTime - dt)
    this.noticeTime = Math.max(0, this.noticeTime - dt)
    this.flashTime = Math.max(0, this.flashTime - dt)
    this.notify.hidden = !visible || !this.noticeTime || dark
    if (!visible) return
    if (this.introTime > 0) this.introTime = Math.max(0, this.introTime - dt)
    this.newGame = this.introTime > 0
    this.intro.hidden = !this.newGame || !this.cfg.hints || !this.sub.hidden || !look
    this.intro.style.opacity = String(Math.min(1, this.introTime))
    this.goalBox.hidden =
      (!this.cfg.hints && s.stage !== 'danger') || (!this.reminder && s.stage !== 'danger') || !look
    this.goalBox.style.opacity = String(Math.min(1, s.stage === 'danger' ? 1 : this.reminder * 1.63))
    this.captionBox.hidden = !this.cfg.captions || !this.captionTime
    el('.flash-hud', this.root).hidden = !s.flash || !this.flashTime
    this.root.classList.toggle('busy', !look)
  }
  shade(alpha: number, edge = 0, red = 0) {
    this.veil.style.background = `radial-gradient(ellipse,transparent 29%,rgba(${Math.round(57 * red)},4,3,${edge})),rgba(4,4,4,${alpha})`
  }
}
