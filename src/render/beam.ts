import * as T from 'three'
import { softwareDevice } from './quality'

/** The flashlight sits to the right and below the eye. A separate, narrow
 * depth pass from this position keeps the beam behind nearby obstacles.
 * Its target is allocated by WebGL only when the light is first used. */
export class Beam {
  private readonly camera = new T.PerspectiveCamera(85, 1, 0.042, 15)
  private readonly size = softwareDevice() ? 320 : 768
  private readonly empty = new T.DepthTexture(1, 1)
  private readonly depth = new T.DepthTexture(this.size, this.size)
  private readonly target = new T.WebGLRenderTarget(this.size, this.size, { depthTexture: this.depth })
  private readonly silhouette = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide })
  private readonly old = new T.Matrix4()
  private readonly direction = new T.Vector3()
  private last = -1
  dirty = true
  readonly uniforms = {
    uBeamMap: { value: this.empty },
    uBeamMat: { value: new T.Matrix4() },
    uBeamAt: { value: new T.Vector3() },
    uBeamDir: { value: new T.Vector3() },
  }
  constructor() {
    this.empty.compareFunction = T.LessEqualCompare
    this.empty.needsUpdate = true
    this.depth.minFilter = T.LinearFilter
    this.depth.magFilter = T.LinearFilter
    this.depth.compareFunction = T.LessEqualCompare
  }
  reset() {
    this.uniforms.uBeamMap.value = this.empty
    this.dirty = true
  }
  cast(renderer: T.WebGLRenderer, world: T.Scene, eye: T.PerspectiveCamera, seconds: number) {
    if (
      !this.dirty &&
      this.old.equals(eye.matrixWorld) &&
      seconds >= this.last &&
      seconds - this.last < 0.135
    )
      return
    const c = this.camera
    this.old.copy(eye.matrixWorld)
    this.dirty = false
    this.last = seconds
    // A virtual origin a few centimetres behind the glass avoids clipping
    // the beam through a wall when the player's nose touches it.
    c.position.set(0.112, -0.116, -0.09).applyMatrix4(eye.matrixWorld)
    this.direction.set(0, 0, -2.15).applyMatrix4(eye.matrixWorld)
    c.up.set(0, 1, 0).applyQuaternion(eye.quaternion)
    c.lookAt(this.direction)
    c.updateMatrixWorld()
    this.uniforms.uBeamAt.value.copy(c.position)
    c.getWorldDirection(this.uniforms.uBeamDir.value)
    this.uniforms.uBeamMat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    const oldTarget = renderer.getRenderTarget(),
      oldSurface = world.overrideMaterial
    try {
      renderer.setRenderTarget(this.target)
      world.overrideMaterial = this.silhouette
      renderer.render(world, c)
      this.uniforms.uBeamMap.value = this.depth
    } finally {
      world.overrideMaterial = oldSurface
      renderer.setRenderTarget(oldTarget)
    }
  }
}
