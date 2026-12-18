import { type State } from '../simulation/progress'
import { type Settings } from '../simulation/save'
import { type Fx } from '../simulation/story'
import { type Voice } from '../simulation/voices'
import { type House } from '../world/plan'
import { el } from './icon'

export interface Host {
  readonly s: State
  readonly house: House
  readonly cfg: Settings
  inputReset: () => void
  cursor: (open: boolean) => void
  fx: (id: Fx) => void
  voice: (id: Voice) => Promise<boolean>
  cancelVoice: () => void
  dtmf?: (key: string) => void
  hiss?: (amount: number) => void
  tune?: (frequency?: number, loud?: boolean) => void
}

// Nested pages keep their DOM, scroll and focus while a photograph is being examined.
export class Panels {
  private root = el('#overlay')
  private stack: Sheet[] = []
  get top() {
    return this.stack.at(-1)
  }
  constructor(public game: Host) {
    this.root.addEventListener('click', (e) => {
      const sheet = this.top
      if (!sheet || !sheet.body.contains(e.target as Node)) return
      const button = (e.target as Element).closest<HTMLButtonElement>('[data-do]')
      if (button && !button.disabled) sheet.press(button.dataset.do!)
    })
    this.root.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement
      if (target.dataset.name) this.top?.input?.(target.dataset.name, Number(target.value))
    })
  }
  push(name: string) {
    this.game.inputReset()
    if (this.top) {
      this.top.remember = document.activeElement as HTMLElement
      this.top.body.hidden = true
    }
    const sheet = new Sheet(this, name)
    this.stack.push(sheet)
    this.root.hidden = false
    this.root.appendChild(sheet.body)
    this.game.cursor(true)
    return sheet
  }
  pop(sheet: Sheet, result: string) {
    if (this.top !== sheet) return
    this.stack.pop()
    sheet.cleanup?.()
    sheet.body.remove()
    if (this.top) {
      this.top.body.hidden = false
      this.top.remember?.focus({ preventScroll: true })
    } else {
      this.root.hidden = true
      this.game.inputReset()
      this.game.cursor(false)
    }
    sheet.resolve(result)
  }
  clear() {
    while (this.top) this.pop(this.top, '')
  }
  key(e: KeyboardEvent) {
    const top = this.top
    if (!top) return false
    const code = e.code
    const tag = (e.target as HTMLElement)?.tagName
    if (code === 'Escape' && top.escape) {
      e.preventDefault()
      if (!e.repeat) top.escape()
      return true
    }
    if (top.key?.(e)) {
      e.preventDefault()
      return true
    }
    if (code === 'Escape' || code === 'KeyP') return false
    const native = tag === 'INPUT' || tag === 'SELECT'
    if (
      code === 'Tab' ||
      (!native && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code))
    ) {
      e.preventDefault()
      const a = [
        ...top.body.querySelectorAll<HTMLElement>(
          'button:enabled,input:enabled,select:enabled,[tabindex="0"]',
        ),
      ].filter((t) => t.getClientRects().length)
      const i = a.indexOf(document.activeElement as HTMLElement)
      const d = e.shiftKey || ['ArrowUp', 'ArrowLeft'].includes(code) ? -1 : 1
      a[i < 0 ? (d > 0 ? 0 : a.length - 1) : (i + d + a.length) % a.length]?.focus()
    } else if (['Enter', 'Space', 'KeyE'].includes(code)) {
      if (native) return true
      e.preventDefault()
      if (!e.repeat) {
        const button =
          top.body.contains(document.activeElement) && tag === 'BUTTON'
            ? (document.activeElement as HTMLButtonElement)
            : el<HTMLButtonElement>('[data-primary]:enabled', top.body)
        button?.click()
      }
    }
    return true
  }
}
export class Sheet {
  body = document.createElement('section')
  resolve!: (v: string) => void
  result = new Promise<string>((ok) => (this.resolve = ok))
  remember?: HTMLElement
  cleanup?: () => void
  escape?: () => void
  key?: (e: KeyboardEvent) => boolean
  tick?: (dt: number) => void
  input?: (name: string, value: number) => void
  press: (id: string) => void = () => {}
  constructor(
    public ui: Panels,
    public name: string,
  ) {
    this.body.className = 'sheet ' + name
    this.body.setAttribute('role', 'dialog')
    this.escape = () => this.finish('')
  }
  get live() {
    return this.ui.top === this
  }
  get game() {
    return this.ui.game
  }
  html(content: string) {
    this.body.innerHTML = content
  }
  find<T extends HTMLElement = HTMLElement>(selector: string) {
    return el<T>(selector, this.body)
  }
  finish(result = 'ok') {
    this.ui.pop(this, result)
  }
}

export const btn = (action: string, label: string, classes = '', primary = false, disabled = false) =>
  `<button type="button" data-do="${action}" ${primary ? 'data-primary' : ''} class="${classes}" ${disabled ? 'disabled' : ''}>${label}</button>`
export const textBtn = (key: string, label: string, hotkey = '', primary = false) =>
  btn(key, (hotkey ? `<kbd>${hotkey}</kbd>` : '') + label, 'text-btn', primary)
export const numKeys = (key: string) => Number(key.replace(/^(Digit|Numpad)/, ''))

export async function question(ui: Panels, title: string, choices: string[]) {
  const p = ui.push('decision')
  p.escape = undefined
  p.html(`<section class="reply"><p class="subheading">${title}</p>
   ${choices.map((c, i) => btn(String(i), `<span>${i + 1}</span> ${c}`, 'say', i === 0)).join('')}</section>`)
  p.press = (id) => {
    p.game.fx('click')
    p.finish(id)
  }
  p.key = (e) => {
    const n = numKeys(e.code) - 1
    if (!e.repeat && choices[n]) {
      p.press(String(n))
      return true
    }
    return false
  }
  const id = await p.result
  return id === '' ? -1 : Number(id)
}
