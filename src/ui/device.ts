import { btn, type Panels, type Sheet } from './panel'
import { examine } from './inspect'
import { journal } from './journal'
import { icon } from './icon'
import { titleOf } from '../simulation/papers'
import type { Fx, Puzzle } from '../simulation/story'

export const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('')
export const wrap = (v: number, max: number) => ((v % max) + max) % max
export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v))
export const action = (id: string, label: string, disabled = false) =>
  btn(id, label, 'metal-key', true, disabled)
export const screw = '<i class="screw"></i>'
export const screws = '<div class="screws">' + screw.repeat(4) + '</div>'
export const dial = (id: string, label: string, angle: number, c = '') =>
  btn(id, `<i class="knob" style="--angle:${angle}deg"></i><span>${label}</span>`, 'dial ' + c)
export const wheel = (name: string, text: string, labels = ['−', '+']) =>
  `<div class="wheel">${btn(name + '-', labels[0])}<output>${text}</output>${btn(name + '+', labels[1])}</div>`
export const numbers = (s: string, n: number, empty = '0') => s.padStart(n, empty)
export const range = (id: string, min: number, max: number, v: number, step = 1, label = '') =>
  `<input aria-label="${label || id}" type="range" data-name="${id}" min="${min}" max="${max}" value="${v}" step="${step}">`
export type PuzzleFn = (d: Device) => void
/** Device sheets keep the simulation paused and can open real pages from the notebook. */
export class Device {
  readonly sheet: Sheet
  private hint = ''
  private reveal = false
  private later: { delay: number; cb: () => void }[] = []
  private busy = false
  private initial = ''
  private focus = ''
  label = ''
  press: (id: string) => void = () => {}
  key?: (e: KeyboardEvent) => boolean
  tick?: (dt: number) => void
  input?: (id: string, value: number) => void
  dispose?: () => void
  constructor(
    public ui: Panels,
    public type: Puzzle,
  ) {
    const p = (this.sheet = ui.push('device puzzle-' + type))
    p.press = (id) => {
      if (id === 'leave') {
        if (!this.busy) p.finish('')
        return
      }
      if (id === 'assist' && !this.busy) {
        this.fx('page')
        this.reveal = !this.reveal
        this.notice(this.reveal ? this.hint : this.initial)
        return
      }
      if (id === 'book' && !this.busy) {
        void journal(ui, 'clues')
        return
      }
      if (id.startsWith('ref-') && !this.busy) {
        this.fx('page')
        void examine(ui, id.slice(4), false, true)
        return
      }
      if (!this.busy) this.press(id)
    }
    p.key = (e) => {
      if (this.busy) return false
      if (this.key?.(e)) return true
      if (e.repeat) return false
      if (e.code === 'KeyJ') {
        p.press('book')
        return true
      }
      if (e.code === 'KeyH') {
        p.press('assist')
        return true
      }
      return false
    }
    p.input = (id, v) => {
      if (!this.busy) this.input?.(id, v)
    }
    p.tick = (dt) => {
      for (const work of [...this.later]) {
        work.delay -= dt
        if (work.delay <= 0 && p.live) {
          this.later.splice(this.later.indexOf(work), 1)
          work.cb()
        }
      }
      if (p.live) this.tick?.(dt)
    }
    p.cleanup = () => {
      this.dispose?.()
    }
    p.escape = () => p.press('leave')
  }
  setup(title: string, note: string, hint: string, ref = '') {
    this.label = title
    this.initial = note
    this.hint = hint
    this.sheet.body.ariaLabel = title
    this.sheet.html(`<header class="device-title"><i></i><h2>${title}</h2><i></i></header>
   <div class="desk-surface"><div class="puzzle-board"></div></div>
   <p class="device-note" aria-live="polite">${note}</p>
   <footer class="sheet-tools">
    ${btn('leave', icon('back') + 'Voltar', 'text-btn')}
    ${ref ? btn('ref-' + ref, icon('book') + titleOf(ref), 'text-btn') : btn('book', icon('book') + 'Pistas', 'text-btn')}
    ${btn('assist', 'Dica <kbd>H</kbd>', 'text-btn')}
   </footer>`)
  }
  get board() {
    return this.sheet.find('.puzzle-board')
  }
  get game() {
    return this.ui.game
  }
  find<T extends HTMLElement = HTMLElement>(sel: string) {
    return this.sheet.find<T>(sel)
  }
  draw(html: string) {
    const focused = document.activeElement
    const restore =
      focused instanceof HTMLButtonElement &&
      this.board.contains(focused) &&
      focused.matches(':focus-visible')
    this.focus = restore ? focused.dataset.do || '' : ''
    this.board.innerHTML = html
    if (this.focus) this.find('[data-do="' + this.focus + '"]')?.focus({ preventScroll: true })
  }
  notice(text = '', wrong = false) {
    const p = this.sheet.find('.device-note')
    p.textContent = text || this.initial
    p.classList.toggle('error', wrong)
    if (text !== this.hint) this.reveal = false
  }
  after(delay: number, cb: () => void) {
    this.later.push({ delay, cb })
  }
  fx(id: Fx) {
    this.game.fx(id)
  }
  done(delay = 0.29, note = '') {
    if (this.busy) return
    this.busy = true
    if (note) this.notice(note)
    this.after(delay, () => this.sheet.finish())
  }
  error(note: string) {
    this.fx('click')
    this.notice(note, true)
  }
}
