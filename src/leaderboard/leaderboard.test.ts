import { beforeEach, expect, it } from 'vitest'
import { LEVEL_COUNT } from '../content/rules.ts'
import { cleanName, type Entry, parseEntry, standingsOf } from './entry.ts'
import { merge, RANKED, rank, shortlist } from './ranking.ts'
import { isGenuine, loadSigner } from './signature.ts'
import { receive, useLeaderboard } from './store.ts'

const NONE = { easy: [], medium: [], hard: [], inferno: [] }

const entry = (id: string, stars: number[], at = 1): Entry => ({
  id,
  name: id,
  standings: standingsOf({ ...NONE, easy: stars }),
  at,
  signature: '',
})

// Without a storage, each call creates another player.
const signed = async (stars: number[], at = 1) =>
  (await loadSigner()).sign({ name: 'Ada', standings: standingsOf({ ...NONE, easy: stars }), at })

beforeEach(() => useLeaderboard.setState({ entries: {}, selfId: null }))

it('ranks by stars, then by level, and leaves out who has none', () => {
  const entries = merge({}, [entry('two', [3, 3]), entry('three', [2, 2, 2]), entry('best', [3, 3, 3]), entry('self', [])], 'self')
  expect(rank(entries, 'easy').map(({ id }) => id)).toEqual(['best', 'three', 'two'])
  expect(rank(entries, 'hard')).toEqual([])
})

it('shortlists the best players, and oneself further down', () => {
  const entries = merge({}, [entry('a', [3, 3]), entry('b', [3, 2]), entry('c', [3]), entry('self', [1])], 'self')
  const places = (selfId: string | null) => shortlist(entries, 'easy', selfId, 2).map(({ entry, place, self }) => [entry.id, place, self])
  expect(places('self')).toEqual([
    ['a', 1, false],
    ['b', 2, false],
    ['self', 4, true],
  ])
  expect(places('b')).toEqual([
    ['a', 1, false],
    ['b', 2, true],
  ])
})

it('keeps the newest entry of a player, whatever the order', () => {
  const [old, recent] = [entry('ada', [3, 3], 1), entry('ada', [1], 2)]
  expect(merge({}, [old, recent], null).ada).toBe(recent)
  expect(merge({}, [recent, old], null).ada).toBe(recent)
})

it('keeps the best players of each difficulty, and oneself', () => {
  const crowd = Array.from({ length: RANKED + 20 }, (_, place) => entry(`p${place}`, Array(place + 2).fill(1)))
  const hard = { ...entry('hard', []), standings: standingsOf({ ...NONE, hard: [1] }) }
  const entries = merge({}, [...crowd, hard, entry('self', [1])], 'self')
  expect(Object.keys(entries)).toHaveLength(RANKED + 2)
  expect(entries.p19).toBeUndefined()
  expect(entries.p20).toBeDefined()
  expect(entries.hard).toBeDefined()
  expect(entries.self).toBeDefined()
})

it('refuses impossible entries', () => {
  const good = entry('ada', [3])
  const easy = (stars: number, level: number) => ({ ...good, standings: { ...good.standings, easy: { stars, level } } })
  expect(parseEntry(good)).toEqual(good)
  for (const bad of [
    null,
    'x',
    { ...good, name: '' },
    { ...good, name: ' ada' },
    { ...good, at: 'now' },
    easy(4, 1),
    easy(LEVEL_COUNT + 1, LEVEL_COUNT + 1),
    easy(-1, 0),
  ])
    expect(parseEntry(bad)).toBeNull()
})

it('cleans names', () => {
  expect(cleanName('  Ada \n Love\u202Elace ')).toBe('Ada Lovelace')
  expect(cleanName('x'.repeat(40))).toHaveLength(16)
  expect(cleanName(`${'x'.repeat(15)}😀`)).toBe('x'.repeat(15))
})

it('recognises an entry altered by someone else', async () => {
  const genuine = await signed([3])
  expect(await isGenuine(genuine)).toBe(true)
  expect(await isGenuine({ ...genuine, name: 'Eve' })).toBe(false)
  expect(await isGenuine({ ...genuine, at: 2 })).toBe(false)
  expect(await isGenuine({ ...genuine, id: 'nonsense' })).toBe(false)
})

it('receives only genuine entries', async () => {
  const [ada, forged] = [await signed([3]), await signed([1])]
  await receive([ada, { ...forged, name: 'Eve' }, 42])
  expect(Object.keys(useLeaderboard.getState().entries)).toEqual([ada.id])
  await receive('nonsense')
  expect(Object.keys(useLeaderboard.getState().entries)).toEqual([ada.id])
})
