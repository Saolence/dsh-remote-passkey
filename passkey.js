import { randomBytes } from 'node:crypto'
import { generateRegistrationOptions, generateAuthenticationOptions, verifyRegistrationResponse, verifyAuthenticationResponse } from '@simplewebauthn/server'

// Keep the original record address so existing registrations survive upgrades.
const key = 'desktop-native-relay/passkey-v1'
function check(ok) { if (!ok) throw new Error('Verification failed') }

// A legacy record is read in place. Only an authenticated change upgrades its shape.
function items(payload) {
  if (!payload) return []
  if (payload.id && payload.user) return [{ ...payload, name: 'Passkey 1' }]
  check(payload.version === 2 && Array.isArray(payload.keys))
  return payload.keys
}
function label(value) {
  check(typeof value === 'string' && value.trim() && value.length <= 48 && !/[\p{Cc}\p{Cf}]/u.test(value))
  return value.trim()
}
export function passkeys(store, now = Date.now) {
  const pending = new Map()
  const current = async () => items((await store.readRecord(key))?.payload)
  async function change(fn) {
    const result = await store.modifyRecord(key, async old => ({
      kind: 'grant', payload: { version: 2, keys: fn(items(old?.payload)) },
    }))
    check(result?.payload?.version === 2)
    return result.payload.keys
  }
  async function options(site, enroll, owner, name, purpose = 'login') {
    check(!enroll || owner)
    for (const [id, item] of pending) if (item.until <= now()) pending.delete(id)
    // Anonymous requests cannot consume the slots reserved for owner registration.
    const capacity = enroll ? 64 : 56
    check(pending.size < capacity)
    const rpID = site.hostname
    const userID = randomBytes(32)
    const existing = enroll ? await current() : []
    check(existing.length < 16)
    const title = enroll ? label(name ?? `Passkey ${existing.length + 1}`) : null
    const result = enroll ? await generateRegistrationOptions({
      rpID, rpName: 'dsh-remote-passkey', userName: title, userID, timeout: 90000,
      excludeCredentials: existing.filter(v => v.origin === site.origin).map(v => ({ id: v.id })),
      authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
    }) : await generateAuthenticationOptions({ rpID, userVerification: 'required', timeout: 90000 })
    check(pending.size < capacity)
    pending.set(result.challenge, { origin: site.origin, title, enroll, purpose, until: now() + 120000, user: userID.toString('base64url') })
    return result
  }
  async function finish(site, enroll, owner, { challenge, response }, purpose = 'login') {
    const item = pending.get(challenge)
    pending.delete(challenge)
    check(item && item.purpose === purpose && item.until > now() && item.enroll === enroll && item.origin === site.origin)
    const common = { response, expectedOrigin: site.origin, expectedRPID: site.hostname, expectedChallenge: challenge, requireUserVerification: true }
    if (enroll) {
      check(owner)
      const result = await verifyRegistrationResponse(common)
      check(result.verified && result.registrationInfo.userVerified)
      const { id, publicKey, counter } = result.registrationInfo.credential
      const entry = { id, name: item.title, publicKey: Buffer.from(publicKey).toString('base64url'),
        counter, origin: site.origin, user: item.user, created: now() }
      const saved = await change(rows => {
        check(rows.length < 16 && !rows.some(v => v.id === id || v.name === entry.name))
        return [...rows, entry]
      })
      check(saved.some(v => v.user === entry.user))
      return entry.name
    }
    const saved = (await current()).find(v => v.id === response.id)
    check(saved && saved.origin === site.origin && saved.id === response.id && saved.user === response.response.userHandle)
    const result = await verifyAuthenticationResponse({ ...common, credential: { id: saved.id, counter: saved.counter, publicKey: Buffer.from(saved.publicKey, 'base64url') } })
    check(result.verified && result.authenticationInfo.userVerified)
    const counter = result.authenticationInfo.newCounter
    const rows = await change(list => {
      const row = list.find(v => v.user === saved.user && v.id === saved.id)
      check(row && row.counter === saved.counter)
      return list.map(v => v === row ? { ...row, counter, lastUsed: now() } : v)
    })
    const used = rows.find(v => v.user === saved.user)
    check(used && used.counter === counter)
    return used.name
  }
  async function info() {
    return (await current()).map(({user, name, origin, created, lastUsed}) => ({
      id: user, name, origin, created, lastUsed,
    }))
  }
  async function edit(id, name) {
    const next = name === null ? null : label(name)
    let previous
    await change(rows => {
      const hit = rows.find(v => v.user === id)
      check(hit && !rows.some(v => v !== hit && v.name === next))
      previous = hit.name
      if (next === null) return rows.filter(v => v !== hit)
      return rows.map(v => v === hit ? { ...hit, name: next } : v)
    })
    return previous
  }
  return { options, finish, info, rename: (id, name) => edit(id, label(name)), remove: id => edit(id, null) }
}
