import { DIFFICULTY_IDS } from '../content/difficulty.ts'
import type { Claim, Entry } from './entry.ts'

const KEY = 'last-ones-rolling.player'
const CURVE = { name: 'ECDSA', namedCurve: 'P-256' }
const SIGNING = { name: 'ECDSA', hash: 'SHA-256' }

export interface Signer {
  id: string
  sign: (claim: Omit<Claim, 'id'>) => Promise<Entry>
}

const toText = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const toBytes = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0))

const payload = ({ id, name, standings, at }: Claim) =>
  new TextEncoder().encode(JSON.stringify([id, name, at, ...DIFFICULTY_IDS.flatMap((key) => [standings[key].stars, standings[key].level])]))

interface StoredKey {
  id: string
  secret: JsonWebKey
}

const createKey = async (): Promise<StoredKey> => {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(CURVE, true, ['sign', 'verify'])
  return { id: toText(await crypto.subtle.exportKey('raw', publicKey)), secret: await crypto.subtle.exportKey('jwk', privateKey) }
}

const importSigner = async ({ id, secret }: StoredKey): Promise<Signer> => {
  const key = await crypto.subtle.importKey('jwk', secret, CURVE, false, ['sign'])
  return {
    id,
    sign: async (claim) => {
      const full = { ...claim, id }
      return { ...full, signature: toText(await crypto.subtle.sign(SIGNING, key, payload(full))) }
    },
  }
}

export const loadSigner = async (): Promise<Signer> => {
  try {
    return await importSigner(JSON.parse(localStorage.getItem(KEY) ?? ''))
  } catch {
    // No player yet on this device, or an unreadable one.
  }
  const created = await createKey()
  try {
    localStorage.setItem(KEY, JSON.stringify(created))
  } catch {
    // Without storage the player only lasts for this visit.
  }
  return importSigner(created)
}

export const isGenuine = async (entry: Entry) => {
  try {
    const key = await crypto.subtle.importKey('raw', toBytes(entry.id), CURVE, false, ['verify'])
    return await crypto.subtle.verify(SIGNING, key, toBytes(entry.signature), payload(entry))
  } catch {
    return false
  }
}
