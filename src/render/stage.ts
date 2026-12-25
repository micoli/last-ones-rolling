import * as THREE from 'three'
import { MAX_SURVIVORS } from '../content/rules.ts'
import type { BossId, WeaponId, ZombieId } from '../content/types.ts'
import type { SimEvent, World } from '../sim/world.ts'
import { Crates } from './crates.ts'
import { Crowd, clock } from './crowd.ts'
import { Effects } from './effects.ts'
import { Gates } from './gates.ts'
import { BOSS_GEOMETRIES } from './models/bosses.ts'
import { survivorGeometry } from './models/survivor.ts'
import { ZOMBIE_GEOMETRIES } from './models/zombies.ts'
import { Quality } from './quality.ts'
import { buildScenery, discardScenery } from './scenery.ts'
import { Shots } from './shots.ts'
import { Warnings } from './warnings.ts'

const ZOMBIES_DRAWN = 340
const SIGHT = 80
const ZOMBIE_IDS = Object.keys(ZOMBIE_GEOMETRIES) as ZombieId[]
const GOO: Record<ZombieId, string> = { walker: '#7ccf4a', runner: '#a5e04a', brute: '#4fae52', bloater: '#d8e83a', spitter: '#b07ae0' }
const PACE: Record<ZombieId, number> = { walker: 6, runner: 15, brute: 5, bloater: 6, spitter: 9 }

export class Stage {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(60, 1, 0.5, 160)
  private readonly sun = new THREE.DirectionalLight()
  private readonly sky = new THREE.HemisphereLight()
  private readonly quality: Quality
  private readonly shapes = new Map<WeaponId, THREE.BufferGeometry>()
  private readonly squad: Crowd
  private readonly hordes = new Map<ZombieId, Crowd>()
  private readonly gates = new Gates()
  private readonly crates = new Crates()
  private readonly effects = new Effects()
  private readonly shots = new Shots()
  private readonly warnings = new Warnings()
  private scenery: THREE.Group | null = null
  private boss: { kind: BossId; crowd: Crowd } | null = null
  private bossFlash = 0
  private worn: WeaponId = 'pistol'
  private shake = 0
  private width = 1
  private height = 1
  private cameraX = 0
  private readonly healths = new Map<number, { hp: number; flash: number }>()

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true
    this.sun.shadow.mapSize.set(1024, 1024)
    const { camera } = this.sun.shadow
    Object.assign(camera, { left: -10, right: 10, top: 22, bottom: -12, near: 1, far: 60 })
    this.sun.shadow.bias = -0.002
    this.quality = new Quality(this.renderer, this.sun)
    this.squad = new Crowd(this.survivorShape('pistol'), MAX_SURVIVORS)
    for (const kind of ZOMBIE_IDS) this.hordes.set(kind, new Crowd(ZOMBIE_GEOMETRIES[kind](), ZOMBIES_DRAWN))
    this.scene.add(this.sun, this.sun.target, this.sky, this.squad.mesh)
    for (const crowd of this.hordes.values()) this.scene.add(crowd.mesh)
    this.scene.add(this.gates.group, this.crates.group, this.effects.group, this.shots.group, this.warnings.group)
  }

  open(world: World) {
    this.close()
    const { group, mood } = buildScenery(world.level)
    this.scenery = group
    this.scene.add(group)
    this.scene.background = new THREE.Color(mood.sky)
    this.scene.fog = new THREE.Fog(mood.sky, ...mood.haze)
    this.sun.color.set(mood.sun)
    this.sun.intensity = mood.sunlight
    this.sky.color.set('#ffffff')
    this.sky.groundColor.set(mood.ground)
    this.sky.intensity = mood.ambient
    if (world.boss) {
      const { kind } = world.boss.spec
      this.boss = { kind, crowd: new Crowd(BOSS_GEOMETRIES[kind](), 1) }
      this.scene.add(this.boss.crowd.mesh)
    }
    this.cameraX = world.x
    this.healths.clear()
    this.wear(world.weapon)
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.renderer.setSize(width, height, false)
    const aspect = width / height
    this.camera.aspect = aspect
    // The whole road must fit at the feet of the squad, on a narrow phone as on a wide screen.
    const across = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(21.5)) / aspect)
    this.camera.fov = Math.min(74, Math.max(46, THREE.MathUtils.radToDeg(across)))
    this.camera.updateProjectionMatrix()
  }

  // Turns what happened in the simulation into chunks, flashes and shakes.
  react(events: SimEvent[]) {
    for (const event of events) {
      if (event.type === 'zombieKilled') this.effects.burst(event.x, 0.7, event.z, GOO[event.kind], event.kind === 'brute' ? 16 : 6)
      if (event.type === 'survivorKilled') this.effects.burst(event.x, 0.7, event.z, Math.random() < 0.6 ? '#ff7a1a' : '#ffd21f', 5)
      if (event.type === 'blast') this.effects.flash(event.x, event.z, event.radius, '#ffb52e')
      if (event.type === 'crateBroken') this.effects.burst(event.x, 0.9, event.z, '#b9793c', 18, 4, 0.24)
      if (event.type === 'gateCharged') this.gates.beat(event.id)
      if (event.type === 'spat') this.effects.burst(event.x, 1.2, event.z, '#a8ff2e', 3, 1.5, 0.1)
      if (event.type === 'bossStruck') this.strike(event.blow.x, event.blow.z, event.blow.radius)
      if (event.type === 'bossKilled') this.fell(event.x, event.z)
    }
  }

  celebrate(x: number, z: number, good: boolean) {
    this.effects.flash(x, z, 3.2, good ? '#ffe45c' : '#ff4a36', true)
  }

  sync(world: World, seconds: number, moving: boolean) {
    if (moving) clock.value += seconds
    this.quality.measure(seconds * 1000)
    this.wear(world.weapon)
    this.drawSquad(world)
    this.drawHordes(world, seconds)
    this.drawBoss(world, seconds)
    this.gates.sync(world, seconds)
    this.crates.sync(world, clock.value)
    this.shots.sync(world)
    this.warnings.sync(world)
    this.effects.sync(seconds)
    this.follow(world, seconds)
    this.renderer.render(this.scene, this.camera)
  }

  // Where a point of the route is on screen, in pixels.
  locate(x: number, y: number, z: number) {
    const point = new THREE.Vector3(x, y, -z).project(this.camera)
    return { left: ((point.x + 1) / 2) * this.width, top: ((1 - point.y) / 2) * this.height }
  }

  dispose() {
    this.close()
    this.renderer.dispose()
  }

  private close() {
    this.gates.clear()
    this.crates.clear()
    if (this.scenery) {
      this.scene.remove(this.scenery)
      discardScenery(this.scenery)
      this.scenery = null
    }
    if (!this.boss) return
    this.scene.remove(this.boss.crowd.mesh)
    this.boss.crowd.dispose()
    this.boss = null
  }

  private survivorShape(weapon: WeaponId) {
    const known = this.shapes.get(weapon)
    if (known) return known
    const shape = survivorGeometry(weapon)
    this.shapes.set(weapon, shape)
    return shape
  }

  private wear(weapon: WeaponId) {
    if (weapon === this.worn) return
    this.worn = weapon
    this.squad.wear(this.survivorShape(weapon))
  }

  private drawSquad(world: World) {
    const halted = world.boss !== null && world.z >= world.level.length
    this.squad.begin()
    for (const survivor of world.survivors) {
      this.squad.add(survivor.x, 0, -(world.z + survivor.dz), 1, 0, survivor.id * 1.7, halted ? 0.001 : 12)
    }
    this.squad.end()
  }

  private drawHordes(world: World, seconds: number) {
    for (const crowd of this.hordes.values()) crowd.begin()
    for (const zombie of world.zombies) {
      if (zombie.z > world.z + SIGHT) continue
      const health = this.healths.get(zombie.id) ?? { hp: zombie.hp, flash: 0 }
      health.flash = zombie.hp < health.hp ? 1 : Math.max(0, health.flash - seconds * 7)
      health.hp = zombie.hp
      this.healths.set(zombie.id, health)
      // The tougher, the bigger.
      const scale = 1 + Math.min(0.28, Math.max(0, zombie.tough - 1) * 0.02)
      const pace = zombie.awake ? PACE[zombie.kind] : 2
      this.hordes.get(zombie.kind)!.add(zombie.x, 0, -zombie.z, scale, zombie.aim * 0.4, zombie.id * 2.3, pace, health.flash)
    }
    for (const crowd of this.hordes.values()) crowd.end()
  }

  private drawBoss(world: World, seconds: number) {
    if (!this.boss) return
    const { crowd } = this.boss
    crowd.begin()
    if (world.boss) {
      const hit = world.events.some((event) => event.type === 'hit' && event.z > world.boss!.z - 2)
      this.bossFlash = hit ? 0.22 : Math.max(0, this.bossFlash - seconds * 5)
      const striking = world.blows.length > 0
      crowd.add(world.boss.x, 0, -world.boss.z, world.boss.spec.reinforced ? 1.35 : 1.15, 0, 0, striking ? 11 : 3, this.bossFlash)
    }
    crowd.end()
  }

  private strike(x: number, z: number, radius: number) {
    this.shake = 0.5
    this.effects.flash(x, z, radius || 2.5, '#ff5a36')
    for (let step = 0; step < 5; step++) this.effects.burst(x + (Math.random() - 0.5) * 2, 0.2, z + step * 1.5 - 2, '#8d949e', 4, 4, 0.2)
  }

  private fell(x: number, z: number) {
    this.shake = 0.8
    for (let height = 0.5; height < 4; height += 0.5) this.effects.burst(x, height, z, height % 1 ? '#7ccf4a' : '#ffc61a', 22, 6, 0.3)
    this.effects.flash(x, z, 5, '#ffe45c')
  }

  private follow(world: World, seconds: number) {
    this.cameraX += (world.x * 0.35 - this.cameraX) * Math.min(1, seconds * 5)
    this.shake = Math.max(0, this.shake - seconds * 1.6)
    const jolt = this.shake * this.shake * 0.5
    const x = this.cameraX + (Math.random() - 0.5) * jolt
    this.camera.position.set(x, 9.4 + (Math.random() - 0.5) * jolt, -world.z + 9.2)
    this.camera.lookAt(x * 0.7, 0.6, -world.z - 7.5)
    this.sun.position.set(-9, 20, -world.z + 6)
    this.sun.target.position.set(0, 0, -world.z - 5)
  }
}
