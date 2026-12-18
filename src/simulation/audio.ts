import { getBytes } from '../assets'
import { frequencies, reception, type Reception, type Transmission } from './radio'
import { diction, syllable } from './diction'
import { voices, type Voice } from './voices'
import { between, has, normal, weatherBroadcast, since, until, type State } from './progress'
import type { Settings } from './save'
import type { Fx } from './story'
import type { Vec, Room } from '../world/plan'

const foley =
  'answer appear beat beep blackout breathe busy chime click coast creak dial dread drop dryer flash floor forecast fridge hang hard0 hard1 hard2 hard3 hum impact knock latch letter machine near night open page pipe pour rain reverse ring rustle safe snap snow soft0 soft1 soft2 soft3 static steps stool switch theme thunder tick tray vanish wash water wind wood0 wood1 wood2 wood3 zip'
    .split(' ')
    .concat(Object.keys(frequencies))
const broadcasts = Object.keys(frequencies) as Transmission[]
const curves: Partial<Record<Fx, number>> = {
  page: 0.26,
  click: 0.19,
  switch: 0.33,
  tick: 0.17,
  letter: 0.34,
  dial: 0.2,
  busy: 0.25,
  answer: 0.29,
  creak: 0.22,
  open: 0.36,
  dryer: 0.2,
  rustle: 0.24,
  tray: 0.25,
  drop: 0.36,
  water: 0.24,
  wash: 0.27,
  static: 0.35,
  vanish: 0.29,
  impact: 1.04,
  blackout: 0.82,
  appear: 0.46,
  reverse: 0.25,
  stool: 0.31,
  floor: 0.28,
  night: 0.036,
}
const receiver: Vec = [-1.74, 0.99, 2.26],
  clock: Vec = [-2.01, 1.79, -0.09],
  front: Vec = [0, 1.05, 6.4],
  tv: Vec = [-4.27, 0.98, 0.83],
  machine: Vec = [-7.11, -2, 3.71],
  ice: Vec = [-7, 0.91, -5.52]
const calm = ['hall', 'study', 'living', 'landing', 'guest', 'master']
type Sound = {
  source: AudioBufferSourceNode
  level: GainNode
  stereo: StereoPannerNode
  cut: BiquadFilterNode
}
function bus(c: AudioContext, out: AudioNode, v = 1) {
  const b = c.createGain()
  b.gain.value = v
  b.connect(out)
  return b
}
function smooth(a: AudioParam, v: number, c: AudioContext, s = 0.045) {
  a.setTargetAtTime(v, c.currentTime, s)
}

export class Soundtrack {
  private c?: AudioContext
  private master!: GainNode
  private speech!: GainNode
  private world!: GainNode
  private house!: GainNode
  private wet!: GainNode
  private fxBus!: GainNode
  private voiceSample?: Sound
  private tracks = new Map<string, Float32Array>()
  private performance?: { curve: Float32Array; start: number }
  private rendered = new Map<string, AudioBuffer>()
  private loading = new Map<string, Promise<void>>()
  private layers = new Map<string, Sound>()
  private live = new Set<Sound>()
  private at: Vec = [0, 0, 0]
  private yaw = 0
  private title = true
  private stop = false
  private quiet = 0
  private chatter = 0
  private tickTime = 0.5
  private ringTime = 0.1
  private upTime = 0
  private lastStep = 0
  private targetHiss = 0
  private receiver?: Reception
  private destroyed = false
  constructor(private config: Settings) {}
  /** The first click is also the browser's audio permission gesture. */
  unlock() {
    if (this.destroyed) return
    if (!this.c) {
      try {
        const c = (this.c = new AudioContext({ latencyHint: 'interactive' }))
        const comp = c.createDynamicsCompressor()
        comp.threshold.value = -13
        comp.knee.value = 15
        comp.ratio.value = 5
        comp.attack.value = 0.002
        comp.release.value = 0.2
        comp.connect(c.destination)
        this.master = bus(c, comp)
        this.speech = bus(c, this.master)
        this.fxBus = bus(c, this.master)
        this.world = bus(c, this.master)
        this.house = bus(c, this.world)
        const reverb = c.createConvolver(),
          n = Math.floor(c.sampleRate * 1.31)
        const buf = c.createBuffer(2, n, c.sampleRate)
        for (let j = 0; j < 2; j++) {
          const data = buf.getChannelData(j)
          for (let i = 0; i < n; i++)
            data[i] =
              (Math.random() * 2 - 1) * Math.exp((-6.48 * i) / n) * (i > c.sampleRate * 0.011 ? 1 : 0)
        }
        reverb.buffer = buf
        reverb.normalize = true
        this.wet = bus(c, reverb, 0.21)
        reverb.connect(this.world)
        this.apply()
        for (const k of ['theme', 'click', 'tick', 'page'])
          void this.cache(k).then(() => {
            if (this.title) this.ambient('theme', 0.21)
          })
      } catch {
        this.c = undefined
        this.destroyed = true
        return
      }
    }
    if (this.c.state === 'suspended' && !this.stop) void this.c.resume().catch(() => {})
  }
  private async cache(key: string, voice = false) {
    const c = this.c
    if (!c || this.rendered.has(key)) return
    if (!this.loading.has(key)) {
      const job = (async () => {
        try {
          const clip = await c.decodeAudioData(
            await getBytes((voice ? 'sound/' : 'audio/') + key + '.mp3'),
          )
          if (voice && voices[key as Voice][0] === 'A visita')
            this.tracks.set(key, diction(clip.getChannelData(0), clip.sampleRate))
          this.rendered.set(key, clip)
        } catch {
          console.warn('Não foi possível ler o som', key)
        }
      })()
      this.loading.set(key, job)
    }
    await this.loading.get(key)
  }
  async load() {
    if (!this.c) return
    const queue = [
      ...foley.map((k) => ({ key: k, voice: false })),
      ...Object.keys(voices).map((k) => ({ key: k, voice: true })),
    ]
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let v = queue.shift(); v; v = queue.shift()) await this.cache(v.key, v.voice)
      }),
    )
  }
  private play(
    key: string,
    level: number,
    rate = 1,
    loop = false,
    bus?: GainNode,
    wet = false,
  ): Sound | undefined {
    const c = this.c,
      buffer = this.rendered.get(key)
    if (!c || !buffer) return
    const source = c.createBufferSource(),
      vol = c.createGain(),
      stereo = c.createStereoPanner(),
      cut = c.createBiquadFilter()
    source.buffer = buffer
    source.playbackRate.value = rate
    source.loop = loop
    cut.type = 'lowpass'
    cut.frequency.value = 15600
    cut.Q.value = 0.15
    vol.gain.value = level
    source.connect(cut)
    cut.connect(vol)
    vol.connect(stereo)
    stereo.connect(bus ?? this.fxBus)
    if (wet) stereo.connect(this.wet)
    const snd = { source, level: vol, stereo, cut }
    this.live.add(snd)
    source.onended = () => {
      this.live.delete(snd)
      source.disconnect()
      vol.disconnect()
      stereo.disconnect()
      cut.disconnect()
    }
    source.start()
    return snd
  }
  private distance(pt: Vec) {
    const x = pt[0] - this.at[0],
      z = pt[2] - this.at[2],
      dy = Math.abs(pt[1] - this.at[1] - 1.5)
    const r = Math.hypot(x, z, dy)
    return {
      pan: ((x * Math.cos(this.yaw) - z * Math.sin(this.yaw)) / Math.max(1.26, r)) * 0.85,
      gain: 1 / (0.82 + r * 0.16 + Math.max(0, dy - 1) * 0.12),
      cutoff: Math.min(15500, 19400 / (1 + r * 0.21 + dy * 1.3)),
    }
  }
  private ambient(key: string, target: number, pt?: Vec, time = 0.28) {
    const c = this.c
    if (!c) return
    let snd = this.layers.get(key)
    if (!snd) {
      if (target < 0.0001) return
      snd = this.play(key, 0, 1, true, key === 'theme' ? this.world : this.house)
      if (!snd) return
      this.layers.set(key, snd)
    }
    if (pt) {
      const { pan, gain, cutoff } = this.distance(pt)
      smooth(snd.stereo.pan, pan, c, 0.14)
      smooth(snd.cut.frequency, cutoff, c, 0.19)
      target *= gain
    }
    const val = snd.level.gain
    if (target <= 0.00001 && val.value < 0.00009) {
      snd.source.stop()
      this.layers.delete(key)
    } else smooth(val, target, c, time)
  }
  apply() {
    const c = this.c
    if (!c) return
    const z = this.config
    smooth(this.master.gain, z.muted ? 0 : z.sound * 0.01, c, 0.027)
    smooth(this.world.gain, z.ambient * 0.01, c)
    smooth(this.speech.gain, z.voices * 0.01, c)
  }
  suspend(flag: boolean) {
    this.stop = flag
    const c = this.c
    if (c && c.state !== 'closed') void (flag ? c.suspend() : c.resume()).catch(() => {})
  }
  reset(title: boolean) {
    for (const snd of this.live) snd.source.stop()
    this.layers.clear()
    this.voiceSample = undefined
    this.performance = undefined
    this.title = title
    this.quiet = 0
    this.chatter = 0
    this.targetHiss = 0
    this.receiver = undefined
    this.tickTime = 0.5
    this.ringTime = 0.1
    this.upTime = 0
    if (this.c) this.house.gain.value = 1
    if (title) this.ambient('theme', 0.21)
  }
  menu(click: boolean) {
    this.play(click ? 'click' : 'tick', click ? 0.16 : 0.074, click ? 0.72 : 0.95)
  }
  hiss(v: number) {
    this.targetHiss = v
  }
  tune(frequency?: number, loud = false) {
    this.receiver = frequency ? reception(frequency, loud) : undefined
  }
  dtmf(key: string) {
    const i = '123456789*0#'.indexOf(key),
      c = this.c
    if (i < 0 || !c) return
    const n = c.currentTime
    for (const hz of [[697, 770, 852, 941][Math.floor(i / 3)], [1209, 1336, 1477][i % 3]]) {
      const osc = c.createOscillator(),
        vol = bus(c, this.fxBus, 0)
      osc.frequency.value = hz
      vol.gain
        .setValueAtTime(0, n)
        .linearRampToValueAtTime(0.034, n + 0.009)
        .setValueAtTime(0.034, n + 0.102)
        .linearRampToValueAtTime(0, n + 0.131)
      osc.connect(vol)
      osc.onended = () => {
        osc.disconnect()
        vol.disconnect()
      }
      osc.start()
      osc.stop(n + 0.14)
    }
  }
  emit(name: string, volume = 0.35, at?: Vec, rate = 1) {
    const snd = this.play(name, volume, rate, false, this.world, !!at)
    if (snd && at) {
      const { pan, gain, cutoff } = this.distance(at)
      snd.stereo.pan.value = pan
      snd.level.gain.value = volume * gain
      snd.cut.frequency.value = cutoff
    }
    return snd
  }
  fx(key: Fx) {
    if (key === 'quiet') {
      this.hush(1.09)
      this.stopEvents()
      return
    }
    if (key === 'dinner') key = 'tray'
    const dry = ['switch', 'beep', 'tick', 'letter', 'rustle', 'click', 'zip', 'page', 'snap'].includes(
      key,
    )
    const r = ['knock', 'dial', 'busy', 'vanish', 'impact'].includes(key)
      ? 1
      : 0.92 + Math.random() * 0.15
    const v = curves[key] ?? 0.32
    if (dry) this.play(key, v, r)
    else
      this.emit(
        key,
        v,
        key === 'knock'
          ? front
          : key === 'steps'
            ? [0.08, 3.37, 3.18]
            : key === 'dryer'
              ? machine
              : undefined,
        r,
      )
  }
  stopEvents() {
    for (const snd of this.live) if (!snd.source.loop && snd !== this.voiceSample) snd.source.stop()
  }
  hush(sec: number) {
    this.quiet = sec
  }
  voice(key: Voice) {
    this.stopVoice()
    this.voiceSample = this.play(key, 1, 1, false, this.speech)
    const curve = this.tracks.get(key)
    if (this.c && this.voiceSample && curve) this.performance = { curve, start: this.c.currentTime }
    return this.rendered.get(key)?.duration ?? 0
  }
  articulation() {
    if (!this.c || !this.performance) return 0
    return syllable(this.performance.curve, this.c.currentTime - this.performance.start)
  }
  stopVoice() {
    this.performance = undefined
    if (!this.voiceSample) return
    const c = this.c!,
      snd = this.voiceSample
    smooth(snd.level.gain, 0, c, 0.009)
    snd.source.stop(c.currentTime + 0.06)
    this.voiceSample = undefined
  }
  foot(room: Room, force: number, stairs: boolean) {
    const k = stairs
      ? 'wood'
      : room === 'laundry' || room === 'kitchen' || room === 'bath' || room === 'wc' || this.at[1] < -2.8
        ? 'hard'
        : calm.includes(room)
          ? 'soft'
          : 'wood'
    this.lastStep = (this.lastStep + 1 + Math.floor(Math.random() * 3)) % 4
    const snd = this.play(
      k + this.lastStep,
      force * (k === 'wood' ? 0.29 : 0.23),
      0.87 + 0.21 * Math.random(),
      false,
      this.world,
      true,
    )
    if (snd) snd.stereo.pan.value = this.lastStep % 2 ? -0.12 : 0.12
    if (k === 'wood' && Math.random() < 0.08)
      this.emit('floor', 0.068, undefined, 1.2 + Math.random() * 0.44)
  }
  update(
    s: State,
    room: Room,
    dt: number,
    danger: number,
    visitor: boolean,
    panel: boolean,
    caption: (text: string) => void,
  ) {
    const c = this.c
    if (!c || this.title) return
    this.at = s.pose.at
    this.yaw = s.pose.yaw
    this.quiet = Math.max(0, this.quiet - dt)
    const now = s.stage
    const safe = normal(s),
      isDay = until(s, 'ring'),
      black = now === 'blackout',
      night = since(s, 'quiet')
    const silent = this.quiet > 0 || since(s, 'fall')
    const speaking = this.voiceSample !== undefined
    smooth(this.house.gain, silent ? 0 : speaking ? 0.38 : panel ? 0.63 : 1, c, silent ? 0.045 : 0.23)
    this.ambient('theme', 0)
    this.ambient('coast', isDay ? 0.082 : 0)
    this.ambient('wind', night ? 0.022 : isDay ? 0.043 : 0.081)
    this.ambient('night', night ? 0.072 : 0)
    this.ambient('water', now === 'drip' && !has(s, 'tapOff') ? 0.27 : 0, [-4.901, 4.12, -0.226])
    this.ambient(
      'rain',
      !safe ? (room === 'guest' && s.motion.sash ? 0.225 : this.at[1] < -1 ? 0.038 : 0.1) : 0,
    )
    this.ambient('snow', this.receiver?.hiss ?? this.targetHiss, undefined, 0.071)
    if (this.receiver || broadcasts.some((key) => this.layers.has(key))) {
      for (const key of broadcasts) {
        const channel = this.receiver?.station === key
        const vol = channel ? this.receiver!.gain : 0
        this.ambient(key, vol * (speaking && key === 'ident' ? 0.074 : 1), undefined, 0.065)
      }
    }
    this.ambient('forecast', weatherBroadcast(s) ? 0.23 : 0, tv, 0.095)
    this.ambient('fridge', !black ? 0.068 : 0, ice)
    this.ambient('machine', has(s, 'washed') && until(s, 'wind') ? 0.163 : 0, machine)
    this.ambient('dread', visitor ? 0.159 : !safe && between(s, 'blackout', 'quiet') ? 0.056 : 0)
    this.ambient('near', danger * 0.23)
    this.ambient('beat', danger * 0.59, undefined, 0.14)
    if (silent) return
    this.upTime += dt
    if (until(s, 'stopped') || night) {
      this.tickTime -= dt
      if (this.tickTime <= 0) {
        this.tickTime += 1
        this.emit('tick', 0.183, clock, Math.floor(this.upTime) % 2 ? 0.654 : 0.578)
      }
    }
    if (now === 'ring' && !s.motion.receiver) {
      this.ringTime -= dt
      if (this.ringTime <= 0) {
        this.emit('ring', 0.84, receiver, 0.944)
        this.ringTime = 4.36
        caption('Telefone tocando no hall')
      }
    }
    if (now === 'signal') {
      this.chatter -= dt
      if (this.chatter <= 0) {
        this.emit('static', 0.21, tv, 0.62)
        this.chatter = 0.38 + Math.random() * 0.28
      }
    }
  }
}
