import * as THREE from 'three'
import type { DifficultyId } from '../content/difficulty.ts'
import { COLORS, type Outfit } from '../content/outfits.ts'
import { MAX_SURVIVORS, ROUTE_WIDTH, TRUCK } from '../content/rules.ts'
import type { BossId, WeaponId, ZombieId } from '../content/types.ts'
import type { SimEvent, World } from '../sim/world.ts'
import { Aims } from './aims.ts'
import { ATMOSPHERES } from './atmosphere.ts'
import { Crates } from './crates.ts'
import { Crowd, clock, UNDEAD } from './crowd.ts'
import { Effects } from './effects.ts'
import { Gates } from './gates.ts'
import { Labels } from './labels.ts'
import { BOSS_GEOMETRIES } from './models/bosses.ts'
import { soldierGeometry } from './models/soldier.ts'
import { survivorGeometry } from './models/survivor.ts'
import { truckGeometry } from './models/vehicles.ts'
import { ZOMBIE_GEOMETRIES } from './models/zombies.ts'
import { Past } from './past.ts'
import { Quality } from './quality.ts'
import { Roadblocks } from './roadblocks.ts'
import { Scenery } from './scenery.ts'
import { Shots } from './shots.ts'
import { Traps } from './traps.ts'
import { coast, rejoice } from './victory.ts'
import { Warnings } from './warnings.ts'

const ZOMBIES_DRAWN = 340
const SIGHT = 80
// Beyond, characters are outside the shadow map.
const SHADED = 36
const ZOMBIE_IDS = Object.keys(ZOMBIE_GEOMETRIES) as ZombieId[]
const GOO: Record<ZombieId, string> = {
  walker: '#7ccf4a',
  runner: '#a5e04a',
  brute: '#4fae52',
  bloater: '#d8e83a',
  spitter: '#b07ae0',
  gunner: '#8fae5a',
}
const PACE: Record<ZombieId, number> = { walker: 6, runner: 15, brute: 5, bloater: 6, spitter: 9, gunner: 5 }

const WORK_CHUNKS: [string, string] = ['#ff7a1a', '#ffd21f']

const CONFETTI = { colors: ['#ffd21f', '#ff5fa2', '#3fc1ff', '#ffffff'], every: 0.28, seconds: 3 }

// Where the survivors stand in the back of the truck.
const BED = { height: 0.85, back: 0.6, scale: 0.85 }

const spot = new THREE.Vector3()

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
  private readonly past = new Past()
  private readonly labels = new Labels()
  private readonly gates = new Gates(this.labels)
  private readonly crates = new Crates(this.labels)
  private readonly effects = new Effects()
  private readonly shots = new Shots()
  private readonly warnings = new Warnings()
  private readonly traps = new Traps()
  private readonly aims = new Aims()
  private readonly roadblocks = new Roadblocks(this.labels)
  private readonly truck = new THREE.Mesh(truckGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
  private scenery: Scenery | null = null
  private boss: { kind: BossId; crowd: Crowd } | null = null
  private bossFlash = 0
  private held: WeaponId = 'pistol'
  private outfit: Outfit | null = null
  private chunks = WORK_CHUNKS
  private shake = 0
  // Seconds since the level was won.
  private triumph = 0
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
    for (const kind of ZOMBIE_IDS) this.hordes.set(kind, new Crowd(ZOMBIE_GEOMETRIES[kind](), ZOMBIES_DRAWN, UNDEAD))
    this.scene.add(this.sun, this.sun.target, this.sky, this.squad.mesh)
    for (const crowd of this.hordes.values()) this.scene.add(crowd.mesh)
    this.scene.add(this.gates.group, this.crates.group, this.effects.group, this.shots.group, this.warnings.group, this.labels.mesh)
    this.scene.add(this.traps.group, this.aims.mesh, this.roadblocks.mesh, this.truck)
    this.truck.castShadow = true
  }

  open(world: World, difficulty: DifficultyId) {
    this.close()
    this.scenery = new Scenery(world.level, difficulty)
    UNDEAD.color.setRGB(...ATMOSPHERES[difficulty].zombies)
    const { group, mood } = this.scenery
    this.scene.add(group)
    this.gates.open(world.level)
    // The haze hides all that lies further; only numbers shine through it.
    this.camera.far = mood.haze[1] + 12
    this.camera.updateProjectionMatrix()
    this.scene.background = new THREE.Color(mood.sky)
    this.scene.fog = new THREE.Fog(mood.sky, ...mood.haze)
    this.sun.color.set(mood.sun)
    this.sun.intensity = mood.sunlight
    this.sky.color.set('#ffffff')
    this.sky.groundColor.set(mood.ground)
    this.sky.intensity = mood.ambient
    if (world.boss) {
      const { kind } = world.boss.spec
      this.boss = { kind, crowd: new Crowd(BOSS_GEOMETRIES[kind](), 1, UNDEAD) }
      this.scene.add(this.boss.crowd.mesh)
    }
    this.cameraX = world.x
    this.triumph = 0
    this.healths.clear()
    this.arm(world.weapon)
    this.warm()
    this.sync(world, 0, false, 1)
  }

  dress(outfit: Outfit | null) {
    if (outfit === this.outfit) return
    this.outfit = outfit
    this.chunks = outfit ? [COLORS[outfit.top], COLORS[outfit.helmet]] : WORK_CHUNKS
    const old = [...this.shapes.values()]
    this.shapes.clear()
    this.squad.wear(this.survivorShape(this.held))
    for (const shape of old) shape.dispose()
  }

  // To call before each step of the simulation.
  remember(world: World) {
    this.past.remember(world)
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.quality.resize(width, height)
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
      if (event.type === 'survivorKilled') this.effects.burst(event.x, 0.7, event.z, this.chunks[Math.random() < 0.6 ? 0 : 1], 5)
      if (event.type === 'blast') this.effects.flash(event.x, event.z, event.radius, '#ffb52e')
      if (event.type === 'crateBroken') this.effects.burst(event.x, 0.9, event.z, '#b9793c', 18, 4, 0.24)
      if (event.type === 'gateCharged') this.gates.beat(event.id)
      if (event.type === 'spat') this.effects.burst(event.x, 1.2, event.z, '#a8ff2e', 3, 1.5, 0.1)
      if (event.type === 'roundFired') this.effects.burst(event.x, 0.9, event.z - 0.6, '#ffe36b', 2, 1.5, 0.09)
      if (event.type === 'vehicleHit') this.shake = Math.max(this.shake, 0.18)
      if (event.type === 'vehicleBroken') this.wreck(this.past.squadX, this.past.squadZ)
      if (event.type === 'roadblockBroken') this.demolish(event.z, 0.35)
      if (event.type === 'crashed') this.demolish(this.past.squadZ + 2, 0.9)
      if (event.type === 'bossStruck') this.strike(event.blow.x, event.blow.z, event.blow.radius)
      if (event.type === 'bossKilled') this.fell(event.x, event.z)
    }
  }

  celebrate(x: number, z: number, good: boolean) {
    this.effects.flash(x, z, 3.2, good ? '#ffe45c' : '#ff4a36', true)
  }

  // `share` tells where the picture stands between the step before, 0, and the last one, 1.
  sync(world: World, seconds: number, moving: boolean, share: number) {
    this.past.look(world, share)
    if (moving) clock.value += seconds
    if (moving) this.quality.measure(seconds * 1000)
    if (moving && world.status === 'won') this.rejoice(seconds)
    this.arm(world.weapon)
    this.drawSquad(world)
    this.drawHordes(world, seconds)
    this.drawBoss(world, seconds)
    this.labels.begin()
    this.gates.sync(world, seconds)
    this.crates.sync(world, clock.value)
    this.roadblocks.sync(world)
    this.drawTruck(world)
    this.labels.end()
    this.shots.sync(world, this.past)
    this.shots.group.visible = world.status !== 'won'
    this.warnings.sync(world, this.past.squadZ)
    this.traps.sync(world, clock.value)
    this.aims.sync(world)
    this.effects.sync(moving ? seconds : 0)
    this.scenery?.sync(this.front)
    this.follow(seconds)
    this.renderer.render(this.scene, this.camera)
  }

  // Where the squad is on the route, once past the line too.
  private get front() {
    return this.past.squadZ + coast(this.triumph)
  }

  // Where the number of survivors goes on screen.
  locateBadge(world: World) {
    return this.locate(this.past.squadX, 2.1, this.front + world.depth * 0.4)
  }

  // Where a point of the route is on screen, in pixels.
  locate(x: number, y: number, z: number) {
    const point = spot.set(x, y, -z).project(this.camera)
    return { left: ((point.x + 1) / 2) * this.width, top: ((1 - point.y) / 2) * this.height }
  }

  dispose() {
    this.close()
    this.renderer.dispose()
  }

  // Draws one of everything in a corner before the level starts: a shader built in the middle of the action freezes the picture.
  private warm() {
    const hidden: THREE.Object3D[] = []
    const culled: THREE.Object3D[] = []
    const counts = new Map<THREE.InstancedMesh, number>()
    this.scene.traverse((object) => {
      if (!object.visible) hidden.push(object)
      if (object.frustumCulled) culled.push(object)
      if (object instanceof THREE.InstancedMesh) counts.set(object, object.count)
    })
    for (const object of hidden) object.visible = true
    for (const object of culled) object.frustumCulled = false
    for (const mesh of counts.keys()) mesh.count = 1
    this.renderer.setViewport(0, 0, 1, 1)
    this.quality.prepare(() => this.renderer.compile(this.scene, this.camera))
    // Twice: shaders of shadows depend on the lights of the picture before.
    for (let pass = 0; pass < 2; pass++) this.renderer.render(this.scene, this.camera)
    this.renderer.setViewport(0, 0, this.width, this.height)
    for (const object of hidden) object.visible = false
    for (const object of culled) object.frustumCulled = true
    for (const [mesh, count] of counts) mesh.count = count
  }

  private close() {
    this.past.forget()
    this.crates.clear()
    if (this.scenery) {
      this.scene.remove(this.scenery.group)
      this.scenery.dispose()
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
    const shape = this.outfit ? soldierGeometry(weapon, this.outfit) : survivorGeometry(weapon)
    this.shapes.set(weapon, shape)
    return shape
  }

  private arm(weapon: WeaponId) {
    if (weapon === this.held) return
    this.held = weapon
    this.squad.wear(this.survivorShape(weapon))
  }

  private drawSquad(world: World) {
    const halted = world.boss !== null && world.z >= world.level.length
    const lead = coast(this.triumph)
    this.squad.begin()
    for (const survivor of world.survivors) {
      const x = this.past.x(survivor.id, survivor.x)
      const z = this.past.z(survivor.id, world.z + survivor.dz) + lead
      const { cheer, facing, hop } = rejoice(survivor.id, this.triumph)
      const phase = survivor.id * 1.7
      if (world.vehicle) this.squad.add(x, BED.height + hop, BED.back - z, BED.scale, facing, phase, cheer ? 12 : 0.001, 0, true, cheer)
      else this.squad.add(x, hop, -z, 1, facing, phase, halted ? 0.001 : 12, 0, true, cheer)
    }
    this.squad.end()
  }

  private drawTruck(world: World) {
    this.truck.visible = world.vehicle !== null
    if (!world.vehicle) return
    const { squadX } = this.past
    const squadZ = this.front
    this.truck.position.set(squadX, Math.sin(clock.value * 22) * 0.015, -squadZ)
    this.labels.write(String(Math.ceil(world.vehicle.hp)), squadX, 0.72, TRUCK.depth + 0.12 - squadZ, 1.5)
  }

  private drawHordes(world: World, seconds: number) {
    for (const crowd of this.hordes.values()) crowd.begin()
    for (const zombie of world.zombies) {
      if (zombie.z > world.z + SIGHT) continue
      let health = this.healths.get(zombie.id)
      if (!health) {
        health = { hp: zombie.hp, flash: 0 }
        this.healths.set(zombie.id, health)
      }
      health.flash = zombie.hp < health.hp ? 1 : Math.max(0, health.flash - seconds * 7)
      health.hp = zombie.hp
      // The tougher, the bigger.
      const scale = 1 + Math.min(0.28, Math.max(0, zombie.tough - 1) * 0.02)
      const pace = zombie.awake && world.status !== 'won' ? PACE[zombie.kind] : 2
      const x = this.past.x(zombie.id, zombie.x)
      const z = this.past.z(zombie.id, zombie.z)
      const shaded = zombie.z < world.z + SHADED
      this.hordes.get(zombie.kind)!.add(x, 0, -z, scale, zombie.aim * 0.4, zombie.id * 2.3, pace, health.flash, shaded)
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
      crowd.add(
        this.past.boss(world.boss.x),
        0,
        -world.boss.z,
        world.boss.spec.reinforced ? 1.35 : 1.15,
        0,
        0,
        striking ? 11 : 3,
        this.bossFlash,
      )
    }
    crowd.end()
  }

  private rejoice(seconds: number) {
    const before = Math.floor(this.triumph / CONFETTI.every)
    this.triumph += seconds
    const volley = Math.floor(this.triumph / CONFETTI.every)
    if (volley === before || this.triumph > CONFETTI.seconds) return
    const side = volley % 2 ? 1 : -1
    for (const color of CONFETTI.colors) this.effects.burst(side * ROUTE_WIDTH * 0.4, 1.5, this.front + 1, color, 9, 6, 0.16)
  }

  private strike(x: number, z: number, radius: number) {
    this.shake = 0.5
    this.effects.flash(x, z, radius || 2.5, '#ff5a36')
    for (let step = 0; step < 5; step++) this.effects.burst(x + (Math.random() - 0.5) * 2, 0.2, z + step * 1.5 - 2, '#8d949e', 4, 4, 0.2)
  }

  private wreck(x: number, z: number) {
    this.shake = 0.5
    for (const color of ['#5d6a4a', '#23272e', '#c9ced6']) this.effects.burst(x, 0.8, z, color, 12, 5, 0.28)
    this.effects.flash(x, z, 2.4, '#ffb52e')
  }

  private demolish(z: number, shake: number) {
    this.shake = shake
    for (let x = -ROUTE_WIDTH / 2 + 0.5; x < ROUTE_WIDTH / 2; x += 1)
      this.effects.burst(x, 0.9, z, x % 2 > 0.4 ? '#e8352b' : '#d9dce0', 7, 4, 0.26)
  }

  private fell(x: number, z: number) {
    this.shake = 0.8
    for (let height = 0.5; height < 4; height += 0.5) this.effects.burst(x, height, z, height % 1 ? '#7ccf4a' : '#ffc61a', 22, 6, 0.3)
    this.effects.flash(x, z, 5, '#ffe45c')
  }

  private follow(seconds: number) {
    const { squadX } = this.past
    const squadZ = this.front
    this.cameraX += (squadX * 0.35 - this.cameraX) * Math.min(1, seconds * 5)
    this.shake = Math.max(0, this.shake - seconds * 1.6)
    const jolt = this.shake * this.shake * 0.5
    const x = this.cameraX + (Math.random() - 0.5) * jolt
    this.camera.position.set(x, 9.4 + (Math.random() - 0.5) * jolt, -squadZ + 9.2)
    this.camera.lookAt(x * 0.7, 0.6, -squadZ - 7.5)
    this.sun.position.set(-9, 20, -squadZ + 6)
    this.sun.target.position.set(0, 0, -squadZ - 5)
  }
}
