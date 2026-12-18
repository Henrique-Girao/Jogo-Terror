import { HouseRuntime } from './render/house'
import { View } from './render/view'
import { chapter, fresh, weatherBroadcast, targetId, type State } from './simulation/progress'
import { startPhysics } from './simulation/walk'
import { act, actions, label, reduce, type Script, type Fx } from './simulation/story'
import { voices, type Voice } from './simulation/voices'
import { Soundtrack } from './simulation/audio'
import { complete, persist, settings } from './simulation/save'
import { Timeline } from './simulation/timeline'
import { Menu } from './ui/menu'
import { Hud } from './ui/hud'
import { el, moth } from './ui/icon'
import { Panels, question, type Host } from './ui/panel'
import { puzzle } from './ui/puzzles'
import { journal } from './ui/journal'
import { examine } from './ui/inspect'
import { Controller, type InputKind } from './ui/input'
import { Scenes } from './scenes'
import { InstantCamera } from './instant'
import './ui/album.css'

export class Game implements Host {
  canvas = el<HTMLCanvasElement>('#world')
  cfg = settings()
  s = fresh()
  world!: HouseRuntime
  timeline = new Timeline()
  sound = new Soundtrack(this.cfg)
  input = new Controller(this.canvas, this.cfg, (command) => this.issue(command))
  hud = new Hud(this.cfg, (command) => this.issue(command))
  menu = new Menu(
    this.cfg,
    (s) => void this.start(s),
    () => this.resume(),
    () => this.leave(),
    () => this.apply(),
    (click) => this.sound.menu(click),
  )
  ui = new Panels(this)
  scenes = new Scenes(this)
  lens = new InstantCamera(this)
  get house() {
    return this.world.v.house
  }
  get locked() {
    return !this.active || this.paused || !!this.ui.top
  }
  active = false
  paused = false
  busy = false
  playing = false
  saying: Voice | undefined
  private generation = 0
  private loading?: Promise<void>
  private last = 0
  private idle = 0
  private resizePending = false
  private flashSave = 0
  private titleHold = false
  private savedWarning = false
  constructor() {
    this.apply()
    this.menu.show('main')
    const unlock = () => this.sound.unlock()
    window.addEventListener('pointerdown', unlock, { capture: true })
    window.addEventListener('keydown', unlock, { capture: true })
    window.addEventListener('keydown', (e) => this.handleKey(e))
    window.addEventListener('resize', () => {
      this.resizePending = true
    })
    window.addEventListener('blur', () => this.blur())
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.blur()
    })
    window.addEventListener('pagehide', () => this.maybeSave())
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.blur()
    })
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.resizePending = true
    })
    requestAnimationFrame(this.frame)
  }
  private apply() {
    const root = document.documentElement
    root.style.setProperty('--scale', String(this.cfg.size / 100))
    root.classList.toggle('calm', !this.cfg.motion)
    this.sound.apply()
    if (this.world?.v.mat) this.world.resize()
  }
  private async load() {
    await startPhysics()
    const world = new HouseRuntime(new View(this.canvas), this.s, this.cfg)
    this.world = world
    await world.load()
  }
  async start(save: State | null) {
    this.loading ??= this.load()
    this.sound.unlock()
    this.sound.reset(false)
    const scene = ++this.generation
    this.input.reset()
    this.input.cursor(false)
    this.s = save ?? fresh()
    this.titleHold = false
    const load = el('#load')
    load.hidden = false
    load.innerHTML = moth + '<p>Casa Errada</p><small>Ashford, Maine &nbsp; · &nbsp; 1996</small>'
    try {
      await Promise.all([this.loading, this.sound.load()])
      if (scene !== this.generation) return
      this.world.reset(this.s)
      this.lens.close()
      this.scenes.reset()
      this.hud.setup(this.s, this.input.touch, !save)
      this.hud.shade(0.97)
      this.world.render(0.01, 0)
      this.active = true
      this.paused = false
      this.busy = false
      this.playing = false
      this.saying = undefined
      this.input.reset()
      this.input.cursor(false)
      this.last = performance.now()
      this.flashSave = 0
      this.save()
      load.hidden = true
      void this.timeline.delay(0.95, (v) => this.hud.shade((1 - v) * 0.97))
      if (save) this.hud.showChapter(this.s)
      if (document.hidden) this.pause()
    } catch (err) {
      this.active = false
      this.input.cursor(true)
      this.loading = undefined
      console.error(err)
      load.innerHTML =
        moth +
        '<p>Não foi possível entrar na casa.</p><small>Verifique se a aceleração gráfica e o WebGL 2 estão ativos. Se o arquivo veio em um pacote, extraia a pasta completa.</small><button class="text-btn">Voltar ao menu</button>'
      el('button', load).onclick = () => {
        load.hidden = true
        this.leave()
      }
    }
  }
  inputReset = () => this.input.reset()
  cursor = (open: boolean) => this.input.cursor(open || !this.active || this.paused || this.titleHold)
  fx = (key: Fx) => this.sound.fx(key)
  hiss = (v: number) => this.sound.hiss(v)
  tune = (frequency?: number, loud = false) => this.sound.tune(frequency, loud)
  dtmf = (k: string) => this.sound.dtmf(k)
  wait = (s: number, frame?: (v: number, t: number) => void) => this.timeline.delay(s, frame)
  voice = (id: Voice) => this.say(undefined, id)
  cancelVoice = () => {
    this.sound.stopVoice()
    this.timeline.skip()
  }
  async say(text?: string, voice?: Voice, duration?: number) {
    if (!this.active) return false
    const id = this.generation
    const [speaker, words] = voice ? voices[voice] : ['', text || '']
    const secs = voice ? this.sound.voice(voice) : 0
    this.saying = voice
    this.playing = true
    this.hud.text(words, speaker, !voice)
    const minTime = duration ?? Math.max(1.82, Math.min(7, words.length / (voice ? 19 : 17.7) + 0.67))
    const ok = await this.timeline.delay(Math.max(minTime, secs + 0.06), undefined, true)
    if (id !== this.generation) return false
    if (voice) this.sound.stopVoice()
    this.saying = undefined
    this.playing = false
    this.hud.text('')
    return ok
  }
  save() {
    if (!this.active || this.s.stage === 'fall') return
    const ok = persist(this.s)
    this.flashSave = 0
    if (!ok && !this.savedWarning) {
      this.savedWarning = true
      this.hud.note(
        'O navegador bloqueou o salvamento local. Na pausa, abra Partidas e salve uma cópia.',
        7,
        true,
      )
    }
  }
  maybeSave() {
    if (this.active && !this.busy && !this.ui.top && this.world?.mode === 'free') this.save()
  }
  private blur() {
    this.input.reset()
    if (this.active && !this.paused && !this.titleHold) this.pause()
  }
  pause() {
    if (!this.active || this.paused || this.titleHold) return
    this.maybeSave()
    this.paused = true
    this.input.reset()
    this.input.cursor(true)
    this.sound.suspend(true)
    this.menu.show('pause')
  }
  resume() {
    this.paused = false
    this.input.reset()
    this.last = performance.now()
    this.cursor(!!this.ui.top)
    this.sound.suspend(false)
  }
  leave() {
    this.maybeSave()
    this.generation++
    this.active = this.paused = this.playing = this.busy = this.titleHold = false
    this.saying = undefined
    this.input.reset()
    this.input.cursor(true)
    this.lens.close()
    this.ui.clear()
    this.timeline.cancel()
    this.hud.reset()
    this.sound.suspend(false)
    this.sound.reset(true)
    el('#cinema').hidden = true
    el('#cinema').replaceChildren()
    this.menu.show('main')
  }
  finish() {
    complete()
    this.save()
    this.titleHold = true
    this.input.cursor(true)
    this.input.reset()
    this.hud.reset()
    this.sound.reset(false)
    this.scenes.credits()
  }
  private issue(command: InputKind) {
    if (this.titleHold) return
    if (command === 'pause') {
      this.pause()
      return
    }
    if (this.locked) return
    if (command === 'lens' && !this.busy && this.world.mode === 'free' && this.s.stage !== 'danger') {
      this.lens.toggle()
      return
    }
    if (command === 'use') {
      if (this.playing) {
        this.cancelVoice()
        return
      }
      if (this.busy || this.world.mode !== 'free') return
      if (this.lens.active) {
        void this.run([{ kind: 'scene', key: 'exposure' }, ...actions(this.s, 'keepsake')])
        return
      }
      const f = this.world.select()
      if (!f) return
      if (this.s.stage === 'danger' && f.id !== 'hide') return
      void this.run(act(this.s, f))
      return
    }
    if (command === 'flash' && this.world.mode === 'free' && this.s.stage !== 'danger') {
      this.s.flash = !this.s.flash
      this.fx('switch')
      this.hud.flash()
    }
    if ((command === 'book' || command === 'map') && !this.busy && this.s.stage !== 'danger') {
      this.lens.close()
      this.fx('page')
      const state = this.s
      void journal(this.ui, command === 'map' ? 'map' : 'tasks').then((ok) => {
        if (!ok || this.s !== state || !this.active) return
        this.hud.updateGoal(state, true)
        this.maybeSave()
      })
    }
  }
  private handleKey(e: KeyboardEvent) {
    const fine =
      !this.locked &&
      (e.code === 'AltLeft' || e.code === 'AltRight' || (e.altKey && e.code.startsWith('Arrow')))
    if (e.metaKey || e.ctrlKey || (e.altKey && !fine)) return
    if (fine) e.preventDefault()
    if (this.titleHold) {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) this.leave()
      }
      return
    }
    if (!this.active || this.paused) {
      if (e.repeat && e.code === 'Escape') return
      this.menu.key(e)
      return
    }
    if (this.ui.top && this.ui.key(e)) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) this.pause()
      return
    }
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    this.input.keys.add(e.code)
    if (e.repeat) return
    switch (e.code) {
      case 'KeyV':
        this.issue('lens')
        break
      case 'KeyF':
        this.issue('flash')
        break
      case 'KeyJ':
      case 'Tab':
        this.issue('book')
        break
      case 'KeyM':
        this.issue('map')
        break
      case 'KeyE':
      case 'Space':
      case 'Enter':
        this.issue('use')
        break
    }
  }
  async run(script: Script) {
    if (this.busy || !this.active || !script.length) return
    const id = this.generation
    if (this.lens.active && !(script[0].kind === 'scene' && script[0].key === 'exposure'))
      this.lens.close()
    this.busy = true
    try {
      const list = [...script]
      while (list.length && this.active && id === this.generation) {
        const cue = list.shift()!
        if (cue.kind === 'fx') this.fx(cue.key)
        else if (cue.kind === 'wait') {
          if (!(await this.wait(cue.secs))) return
        } else if (cue.kind === 'line') {
          if (!(await this.say(cue.text, cue.voice, cue.duration))) return
        } else if (cue.kind === 'pick') {
          const i = await question(
            this.ui,
            cue.title,
            cue.options.map((o) => o.text),
          )
          if (i < 0) return
          list.unshift(...cue.options[i].then)
        } else if (cue.kind === 'page') {
          if (!(await examine(this.ui, cue.key, cue.flip))) return
          reduce(this.s, cue)
        } else if (cue.kind === 'puzzle') {
          if (!(await puzzle(this.ui, cue.key))) {
            if (id === this.generation) this.scenes.cancel(cue.key)
            return
          }
        } else if (cue.kind === 'scene') {
          if (!(await this.scenes.play(cue.key))) return
        } else if (cue.kind === 'state') {
          const old = this.s.stage,
            previous = chapter(this.s)
          reduce(this.s, cue)
          if (old !== this.s.stage) this.stageChanged(previous)
          this.hud.updateGoal(this.s)
        }
      }
    } finally {
      if (this.generation === id) {
        this.busy = false
        if (this.s.stage !== 'fall' && this.s.stage !== 'end') this.save()
        this.hud.updateGoal(this.s)
      }
    }
  }
  private stageChanged(prev: number) {
    const s = this.s
    if (chapter(s) !== prev && s.stage !== 'quiet') this.hud.showChapter(s)
    if (s.stage === 'blackout') {
      s.motion.television = 0
      this.hud.caption('A energia caiu. Lanterna acesa.', 3.7)
    }
    if (s.stage === 'archive' || s.stage === 'files' || s.stage === 'quiet') this.world.mode = 'free'
    if (s.stage === 'quiet') this.scenes.calm()
    if (s.stage === 'danger') this.scenes.armDanger()
    if (s.stage !== 'fall' && s.stage !== 'end') this.save()
  }
  private frame = (now: number) => {
    requestAnimationFrame(this.frame)
    const actual = (now - this.last) * 0.001
    this.last = now
    if (!this.active || this.paused || this.titleHold || actual <= 0) return
    const w = this.world,
      s = this.s
    const dt = Math.max(0.001, Math.min(actual, 0.119))
    const storyDelta = Math.min(0.32, actual)
    if (this.resizePending) {
      w.resize()
      this.resizePending = false
    }
    this.timeline.tick(storyDelta)
    this.ui.top?.tick?.(storyDelta)
    const panel = !!this.ui.top
    const film = w.mode === 'fall' && !this.scenes.cinema.hidden
    const walking = !panel && w.mode === 'free'
    const input = walking && (!this.busy || this.playing) && !s.motion.receiver
    s.elapsed += dt
    if (walking && !this.busy) s.areaTime += dt
    if (!panel && !film) {
      w.furnish(dt)
      w.move(this.input, this.sound, dt, input)
      this.hud.area(w.room, s)
      if (!s.visited.includes(w.room)) s.visited.push(w.room)
      if (walking && !this.busy) this.scenes.explore(dt)
    }
    const danger = s.stage === 'danger' ? Math.min(1, s.areaTime * 0.087 + 0.25) : 0
    this.sound.update(s, w.room, dt, danger, w.mode === 'talk', panel, (t) => this.hud.caption(t))
    const canLook = walking && !this.busy && !this.lens.active
    this.hud.frame(panel ? 0 : dt, s, !panel && w.mode !== 'fall', canLook, w.mode !== 'free')
    this.hud.controls(this.input, input)
    this.idle -= dt
    const render = !film && (!panel || this.scenes.liveView || (this.idle <= 0 && w.mode === 'talk'))
    if (render) {
      this.idle = 0.096
      if (!panel) w.adapt(actual)
      w.render(dt, this.sound.articulation(), this.lens.active)
    }
    if (this.lens.active) this.lens.update()
    if (canLook) {
      const f = w.select(),
        t = targetId(s)
      this.hud.aim(f ? label(s, f, t) : '', f?.id === t, f?.id === 'tv' && weatherBroadcast(s))
      w.hint(this.hud)
      this.flashSave += dt
      if (this.flashSave >= 6.42) this.maybeSave()
    }
  }
}
