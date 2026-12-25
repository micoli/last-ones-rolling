import { useFeedback } from './preferences.ts'
import { SOUNDS, type SoundId } from './sounds.ts'
import { renderPcm, SAMPLE_RATE } from './synth.ts'

const VOLUME = 0.55
// A sound does not start again before this gap, in milliseconds: hordes die by the dozen.
const GAPS: Partial<Record<SoundId, number>> = { splat: 55, fallen: 70, charge: 60, blast: 90, minigun: 70, clang: 90, aim: 120 }
const DEFAULT_GAP = 40

let context: AudioContext | null = null
let output: GainNode | null = null
const buffers = new Map<SoundId, AudioBuffer>()
const lastPlayed = new Map<SoundId, number>()

const bufferOf = (audio: AudioContext, id: SoundId) => {
  const known = buffers.get(id)
  if (known) return known
  const pcm = renderPcm(SOUNDS[id])
  const buffer = audio.createBuffer(1, pcm.length, SAMPLE_RATE)
  buffer.getChannelData(0).set(Float32Array.from(pcm, (value) => value / 32768))
  buffers.set(id, buffer)
  return buffer
}

// One at a time, between two pictures: computing a sound when it first plays would freeze the game.
const prepare = (audio: AudioContext, ids: SoundId[]) => {
  const [id, ...others] = ids
  if (!id) return
  bufferOf(audio, id)
  setTimeout(() => prepare(audio, others), 30)
}

const open = () => {
  if (context) return
  context = new AudioContext()
  output = context.createGain()
  output.gain.value = VOLUME
  output.connect(context.destination)
  prepare(context, Object.keys(SOUNDS) as SoundId[])
}

// Browsers only let sound out after a gesture.
const unlock = () => {
  open()
  if (context!.state !== 'running') void context!.resume().catch(() => {})
}

export const initAudio = () => {
  // Opening the sound card takes a quarter of a second on some machines: not when the player presses Play.
  setTimeout(open, 600)
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, unlock, { passive: true })
}

export const playSound = (id: SoundId, gain = 1) => {
  if (!context || !output || context.state !== 'running' || !useFeedback.getState().sound) return
  const now = performance.now()
  if (now - (lastPlayed.get(id) ?? Number.NEGATIVE_INFINITY) < (GAPS[id] ?? DEFAULT_GAP)) return
  lastPlayed.set(id, now)
  const source = context.createBufferSource()
  source.buffer = bufferOf(context, id)
  // The same sound over and over tires the ear.
  source.playbackRate.value = 0.94 + Math.random() * 0.12
  const level = context.createGain()
  level.gain.value = gain
  source.connect(level).connect(output)
  source.start()
}
