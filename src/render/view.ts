import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { softwareDevice, twoSidedCloth } from './quality'
import { Visibility } from './visibility'
import { materials } from './material'
import { asset, getJSON } from '../assets'
import { type House, type Move, type Room, type Vec } from '../world/plan'

export interface Node {
  object: T.Group
  def: Move
}
export class View {
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(67, 1, 0.028, 42)
  renderer: T.WebGLRenderer
  house!: House
  mat!: Awaited<ReturnType<typeof materials>>
  private visibility!: Visibility
  private amount: Record<string, number> = {}
  private size = new T.Vector2()
  moving = new Map<string, Node>()
  objects: T.Mesh[] = []
  light = new Map<Room, number>()
  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: !softwareDevice(),
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x0d0e10)
    this.camera.rotation.order = 'YXZ'
    canvas.addEventListener('webglcontextrestored', () => this.mat?.beam.reset())
  }
  async load() {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const glb = loader.loadAsync(asset('house/casa.glb'))
    const data = await getJSON<House & { textures: string[] }>('house/planta.json')
    this.house = data
    this.visibility = new Visibility(data.rooms)
    this.mat = await materials(data.textures, data.lights)
    const file = await glb
    for (const def of data.parts) {
      const object = new T.Group()
      object.position.fromArray(def.at)
      this.moving.set(def.id, { object, def })
      if (def.type === 'show') object.visible = false
      this.scene.add(object)
    }
    const all: T.Mesh[] = []
    file.scene.traverse((o) => {
      if (o instanceof T.Mesh) all.push(o)
    })
    for (const o of all) {
      const { room, part } = o.userData
      const g = part ? this.moving.get(part) : null
      twoSidedCloth(o.geometry)
      o.material = this.mat.create(room)
      if (g) {
        g.object.add(o)
        o.position.copy(g.object.position).multiplyScalar(-1)
      } else {
        this.scene.add(o)
        o.matrixAutoUpdate = false
        o.updateMatrix()
      }
      this.objects.push(o)
    }
    this.resize()
  }
  resize(resolution = 1) {
    const w = window.innerWidth,
      h = window.innerHeight
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 1900 / Math.max(w, h)) * resolution
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio)
    const old = this.renderer.getSize(this.size)
    if (w !== old.x || h !== old.y) this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    if (this.mat) this.renderer.getDrawingBufferSize(this.mat.uniforms.uRes.value)
  }
  pose(at: Vec, yaw: number, pitch: number, roll = 0) {
    this.camera.position.fromArray(at)
    this.camera.rotation.set(pitch, yaw, roll, 'YXZ')
  }
  set(id: string, t: number) {
    if (this.amount[id] !== t && this.mat) this.mat.beam.dirty = true
    this.amount[id] = t
    const node = this.moving.get(id)
    if (!node) return
    const { object, def } = node
    if (def.type === 'show') object.visible = t > 0.5
    if (def.rotate) object.rotation.set(def.rotate[0] * t, def.rotate[1] * t, def.rotate[2] * t)
    if (def.shift)
      object.position.set(
        def.at[0] + def.shift[0] * t,
        def.at[1] + def.shift[1] * t,
        def.at[2] + def.shift[2] * t,
      )
  }
  draw(time: number) {
    this.mat.uniforms.uTime.value = time
    this.visibility.update(this.camera, this.objects, this.amount)
    if (this.mat.uniforms.uFlash.value > 0.001)
      this.mat.beam.cast(this.renderer, this.scene, this.camera, time)
    this.renderer.render(this.scene, this.camera)
  }
}
