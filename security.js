import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const passwordKey = 'dsh-remote-passkey/password'
const logKey = 'dsh-remote-passkey/events'
const grant = payload => ({ kind: 'grant', payload })
const fail = () => { throw Error('Denied') }
const limited = () => { throw Object.assign(Error('Try later'), { limited: true }) }
const digest = (value, salt) => derive(value, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 })

// One owner. Limit across browsers and proxies; never trust forwarded client addresses.
export function passwords(store, now = Date.now) {
  const read = async () => (await store.readRecord(passwordKey))?.payload
  let busy = false
  async function exclusive(fn) {
    if (busy) limited()
    busy = true
    try { return await fn() } finally { busy = false }
  }
  async function set(site, value) {
    if (typeof value !== 'string' || [...value.trim()].length < 15 || value.length > 128) fail()
    return exclusive(async () => {
      const salt = randomBytes(24).toString('base64url')
      const hash = (await digest(value, salt)).toString('base64url')
      const result = await store.modifyRecord(passwordKey, async () => grant({
        origin: site.origin, hash, salt, updated: now(), failures: 0, until: 0,
      }))
      if (result?.payload?.salt !== salt) fail()
    })
  }
  async function verify(site, value) {
    if (typeof value !== 'string' || !value || value.length > 128) fail()
    return exclusive(async () => {
      const saved = await read()
      if (!saved || saved.origin !== site.origin) fail()
      if (saved.until > now()) limited()
      const valid = timingSafeEqual(await digest(value, saved.salt), Buffer.from(saved.hash, 'base64url'))
      const result = await store.modifyRecord(passwordKey, async old => {
        const entry = old?.payload
        if (entry?.salt !== saved.salt || entry.until > now()) fail()
        const failures = valid ? 0 : entry.failures + 1
        const until = failures >= 5 ? now() + 15 * 60000 : 0
        return grant({ ...entry, failures: until ? 0 : failures, until })
      })
      if (result?.payload?.salt !== saved.salt) fail()
      if (result.payload.until > now()) limited()
      if (!valid) fail()
    })
  }
  async function info() {
    const saved = await read()
    return saved ? { origin: saved.origin, updated: saved.updated, until: saved.until } : null
  }
  async function disable() {
    await exclusive(async () => { await store.deleteRecord(passwordKey); if (await read()) fail() })
  }
  return { set, verify, disable, info }
}

function device(agent = '') {
  const os = /iPhone|iPad|Android|Windows|Macintosh|Linux/i.exec(agent)?.[0] || '—'
  const app = /Edg/i.test(agent) ? 'Edge' : /Firefox|Chrome|Safari/i.exec(agent)?.[0] || '—'
  return `${os} · ${app}`
}

export function journal(store, now = Date.now) {
  const list = async () => (await store.readRecord(logKey))?.payload?.events ?? []
  let nextFailure = 0
  async function record(action, result, agent, name) {
    const at = now()
    // Bound write amplification during bursts of rejected requests.
    if (result !== 'ok' && at < nextFailure) return
    if (result !== 'ok') nextFailure = at + 1000
    const event = { at, action, result, device: device(agent), ...(name ? {name} : {}) }
    await store.modifyRecord(logKey, async old => grant({events:[event, ...(old?.payload?.events ?? [])].slice(0,100)}))
  }
  return { list, record }
}
