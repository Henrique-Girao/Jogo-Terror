import { test, before } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { Walk, startPhysics, aim, direction, viewpoint } from '../src/simulation/walk'
import { stairs, type House, type Vec } from '../src/world/plan'
const house: House = JSON.parse(readFileSync('public/house/planta.json', 'utf8'))
before(startPhysics)
test('Every staircase can be climbed and descended without a jump', () => {
  const walk = new Walk(house)
  for (const { x, base, top, near, far } of stairs) {
    let p: Vec = [x, base, near + 0.64]
    p = walk.move(p, 0, -(near - far) - 1.16)
    assert.ok(Math.abs(p[1] - top) < 0.005 && p[2] < far - 0.48, 'up ' + base + ' ended at ' + p)
    p = walk.move(p, 0, near - far + 1.16)
    assert.ok(Math.abs(p[1] - base) < 0.005 && p[2] > near + 0.59, 'down ' + top + ' ended at ' + p)
  }
  walk.free()
})
test('Doors physically block travel and have clearance when open', () => {
  const walk = new Walk(house)
  for (const b of house.blocks) {
    if (!b.part) continue
    const x = Math.sin(b.yaw),
      z = Math.cos(b.yaw)
    const p: Vec = [b.at[0] + x * 0.51, b.at[1] - b.size[1] / 2, b.at[2] + z * 0.51]
    walk.sync({}, p)
    const blocked = walk.move(p, -x * 1.13, -z * 1.13)
    assert.ok((blocked[0] - b.at[0]) * x + (blocked[2] - b.at[2]) * z > 0.07, 'closed ' + b.part)
    walk.sync({ [b.part]: 1 }, p)
    const end = walk.move(p, -x * 1.13, -z * 1.13)
    assert.ok(
      (end[0] - b.at[0]) * x + (end[2] - b.at[2]) * z < -0.39,
      'open ' + b.part + ' stopped at ' + end,
    )
  }
  walk.free()
})
test('The closed door occludes an object behind it', () => {
  const walk = new Walk(house)
  const p: Vec = [-3.152, 0, -4.012]
  const eye = viewpoint(p)
  const b = house.focus.find((f) => f.id === 'pantry')!
  const { yaw, pitch } = aim(eye, b.at)
  const select = (t: number) => walk.select(eye, direction(yaw, pitch), { pantryDoor: t }, () => true)
  assert.equal(select(0)?.id, 'pantryDoor')
  assert.equal(select(1)?.id, 'pantry')
  walk.free()
})
