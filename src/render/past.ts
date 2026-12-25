import { BULLET_SPEED, STEP } from '../content/rules.ts'
import type { World } from '../sim/world.ts'

const SLOTS = 16384
const MASK = SLOTS - 1
const STRIDE = BULLET_SPEED * STEP

// Where things were one step ago. Screens do not refresh at the pace of the simulation: each picture shows a moment between two steps.
export class Past {
  squadX = 0
  squadZ = 0
  private share = 1
  private world: World | null = null
  private worldX = 0
  private worldZ = 0
  private bossX = 0
  private readonly owners = new Int32Array(SLOTS)
  private readonly xs = new Float32Array(SLOTS)
  private readonly zs = new Float32Array(SLOTS)

  // To call before each step.
  remember(world: World) {
    this.world = world
    this.worldX = world.x
    this.worldZ = world.z
    this.bossX = world.boss?.x ?? 0
    for (const survivor of world.survivors) this.keep(survivor.id, survivor.x, world.z + survivor.dz)
    for (const zombie of world.zombies) this.keep(zombie.id, zombie.x, zombie.z)
    for (const spit of world.spits) this.keep(spit.id, spit.x, spit.z)
  }

  // `share` goes from 0, one step ago, to 1, now.
  look(world: World, share: number) {
    this.share = this.world === world ? share : 1
    this.squadX = this.mix(this.worldX, world.x)
    this.squadZ = this.mix(this.worldZ, world.z)
  }

  x(id: number, now: number) {
    const slot = id & MASK
    return this.owners[slot] === id ? this.mix(this.xs[slot]!, now) : now
  }

  z(id: number, now: number) {
    const slot = id & MASK
    return this.owners[slot] === id ? this.mix(this.zs[slot]!, now) : now
  }

  boss(now: number) {
    return this.mix(this.bossX, now)
  }

  // How far bullets still are from their place, in metres.
  bulletLag() {
    return (1 - this.share) * STRIDE
  }

  forget() {
    this.world = null
    this.owners.fill(0)
  }

  private keep(id: number, x: number, z: number) {
    const slot = id & MASK
    this.owners[slot] = id
    this.xs[slot] = x
    this.zs[slot] = z
  }

  private mix(before: number, now: number) {
    return this.share === 1 ? now : before + (now - before) * this.share
  }
}
