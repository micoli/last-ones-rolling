import { playSound } from '../audio/player.ts'
import { createPlayer, type Player } from '../bots/player.ts'
import { STEADY } from '../bots/profile.ts'
import type { DifficultyId } from '../content/difficulty.ts'
import { ROUTE_WIDTH, STEP } from '../content/rules.ts'
import type { Level } from '../content/types.ts'
import type { Bonus } from '../content/upgrades.ts'
import type { Outcome } from '../progress/rewards.ts'
import type { Reward } from '../progress/store.ts'
import type { Stage } from '../render/stage.ts'
import { createWorld } from '../sim/create.ts'
import { step } from '../sim/step.ts'
import type { World } from '../sim/world.ts'
import { giveFeedback } from './feedback.ts'
import { IDLE, useHud } from './hud.ts'
import { Steering } from './steering.ts'

const MAX_FRAME = 0.1
const DRAG_GAIN = 1.25
// Seconds between the end of the level and its result.
const ENDING = { won: 2.8, lost: 1.3 }
const HINT_SECONDS = 6

interface Options {
  stage: Stage
  level: Level
  bonus: Bonus
  difficulty: DifficultyId
  surface: HTMLElement
  // Follows the squad on screen with the number of survivors.
  badge: HTMLElement
  // A simulated player holds the wheel, behind the menus.
  demo: boolean
  // In development, it can also hold the wheel of a real level.
  piloted?: boolean
  from?: number
  onEnd: (outcome: Outcome) => Reward | null
}

export class Session {
  private readonly options: Options
  private readonly world: World
  private readonly steering: Steering
  private readonly pilot: Player | null
  private frame = 0
  private last = 0
  private owed = 0
  private wait = 0
  private ended = 0

  constructor(options: Options) {
    this.options = options
    const { level, bonus, difficulty, stage, surface, demo, piloted, from } = options
    this.world = createWorld(level, bonus, level.id, from, difficulty)
    this.pilot = demo || piloted ? createPlayer(STEADY, 1) : null
    this.steering = new Steering(surface, () => this.metresPerPixel())
    stage.open(this.world, difficulty)
    useHud.setState({ ...IDLE, hint: !demo && level.hint !== undefined, survivors: this.world.survivors.length })
    document.addEventListener('visibilitychange', this.leave)
    this.frame = requestAnimationFrame(this.run)
  }

  get level() {
    return this.options.level
  }

  pause = () => {
    const { phase } = useHud.getState()
    if (this.options.demo || (phase !== 'running' && phase !== 'countdown') || this.world.status !== 'running') return
    useHud.setState({ phase: 'paused' })
  }

  resume = () => {
    if (useHud.getState().phase !== 'paused') return
    this.wait = 3
    useHud.setState({ phase: 'countdown', countdown: 3 })
    playSound('tick')
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    document.removeEventListener('visibilitychange', this.leave)
    this.steering.dispose()
  }

  private readonly leave = () => {
    if (document.visibilityState === 'hidden') this.pause()
  }

  private metresPerPixel() {
    const { stage } = this.options
    const left = stage.locate(-ROUTE_WIDTH / 2, 0, this.world.z).left
    const right = stage.locate(ROUTE_WIDTH / 2, 0, this.world.z).left
    return (ROUTE_WIDTH / Math.max(1, right - left)) * DRAG_GAIN
  }

  private readonly run = (now: number) => {
    this.frame = requestAnimationFrame(this.run)
    const seconds = this.last ? Math.min(MAX_FRAME, (now - this.last) / 1000) : STEP
    this.last = now
    const { phase } = useHud.getState()
    if (phase === 'countdown') this.count(seconds)
    const moving = phase === 'running' || phase === 'over'
    if (moving && this.world.status === 'running') this.advance(seconds)
    else if (moving) this.conclude(seconds)
    this.options.stage.sync(this.world, seconds, moving, Math.min(1, this.owed / STEP))
    this.placeBadge()
  }

  private count(seconds: number) {
    this.wait -= seconds
    const countdown = Math.ceil(this.wait)
    if (countdown <= 0) return useHud.setState({ phase: 'running', countdown: 0 })
    if (countdown === useHud.getState().countdown) return
    playSound('tick')
    useHud.setState({ countdown })
  }

  private advance(seconds: number) {
    this.owed += seconds
    while (this.owed >= STEP && this.world.status === 'running') {
      this.owed -= STEP
      this.step()
    }
    this.publish()
  }

  private step() {
    const { world } = this
    const { stage } = this.options
    stage.remember(world)
    step(world, this.pilot ? this.pilot.steer(world) : this.steering.read(world.x))
    stage.react(world.events)
    for (const event of world.events) {
      if (event.type === 'gatePassed') stage.celebrate(world.x, world.z, event.gained >= 0)
    }
    if (!this.options.demo) giveFeedback(world.events)
  }

  private publish() {
    const { world } = this
    const { boss, level } = world
    const facing = boss !== null && world.z > level.length - 6
    const next = {
      survivors: world.survivors.length,
      weapon: world.weapon,
      progress: Math.floor((100 * Math.min(world.z, level.length)) / level.length),
      hint: useHud.getState().hint && world.time < HINT_SECONDS,
    }
    const health = facing ? Math.max(0, Math.ceil((100 * boss.hp) / boss.spec.hp)) : null
    const now = useHud.getState()
    const same = Object.entries(next).every(([key, value]) => now[key as keyof typeof next] === value)
    if (same && (now.boss?.health ?? null) === health) return
    useHud.setState({ ...next, boss: health === null ? null : { kind: boss!.spec.kind, health } })
  }

  // The scene goes on for a moment before the result shows.
  private conclude(seconds: number) {
    const ending = this.world.status === 'won' ? ENDING.won : ENDING.lost
    if (this.ended >= ending) return
    this.ended += seconds
    this.owed = Math.min(STEP, this.owed + seconds)
    this.world.events.length = 0
    if (this.ended < ending) return
    const { world } = this
    const outcome = {
      won: world.status === 'won',
      survivors: world.survivors.length,
      share: Math.min(1, world.z / world.level.length),
      overflow: world.overflow,
      crashed: world.crashed,
    }
    const reward = this.options.onEnd(outcome)
    if (reward) useHud.setState({ phase: 'over', ending: { outcome, reward } })
  }

  private placeBadge() {
    const { badge, stage } = this.options
    const { world } = this
    const count = world.survivors.length
    if (badge.hidden !== (count === 0)) badge.hidden = count === 0
    const { left, top } = stage.locateBadge(world)
    badge.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -100%)`
    if (badge.textContent !== String(count)) badge.textContent = String(count)
  }
}
