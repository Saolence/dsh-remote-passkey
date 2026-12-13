import { passwords, journal } from './security.js'
import { passkeys } from './passkey.js'
import { homepage } from './homepage.js'

async function input(req) {
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') throw Error()
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 32768) throw Error()
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}


export function installPasskeys(ctx, advertised, issueSession) {
  const keys = passkeys(ctx.credentials)
  const password = passwords(ctx.credentials)
  const events = journal(ctx.credentials)
  async function audited(req, action, task) {
    let result = 'failed', name
    try {
      name = await task()
      result = 'ok'
    } catch (error) {
      if (error.limited) result = 'limited'
      throw error
    } finally {
      await events.record(action, result, req.headers['user-agent'], name).catch(() => ctx.logger?.warn('Cannot write remote access log'))
    }
  }
  const route = (path, auth, run) => ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/dsh-remote-passkey/' + path, auth,
    async handler(req, res, peer) {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      try {
        const owner = peer?.principal?.kind === 'owner'
        if (auth === 'required' && !owner) throw Error()
        const result = await run(req, res, owner)
        // Compression can delay writableEnded after end(). Only one layer sends the body.
        if (typeof result === 'string') res.end(result)
        else {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        }
      } catch (error) {
        if (res.headersSent) return res.destroy()
        res.writeHead(error.limited ? 429 : 403); res.end()
      }
    },
  }))
  const siteFor = req => {
    const site = new URL(advertised())
    if (site.protocol !== 'https:' || site.pathname !== '/' || site.host !== req.headers.host || site.href !== site.origin + '/') throw Error()
    return site
  }
  ctx.on('webserver/request', homepage(ctx, advertised, async site => (await password.info())?.origin === site.origin))
  // Keep old bookmarks working without exposing the old API.
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: '/spanlink/passkey', auth: 'anonymous', handler(req, res) {
    if (!advertised() || req.headers.host !== new URL(advertised()).host || req.method !== 'GET') { res.writeHead(404); res.end(); return }
    res.writeHead(302, { location: '/#', 'cache-control': 'no-store' }); res.end()
  } }))
  function sameSite(req) {
    const site = siteFor(req)
    const source = req.headers['sec-fetch-site']
    if (req.headers.origin !== site.origin || (source && source !== 'same-origin')) throw Error()
    return site
  }
  async function signIn(req, res, site, verify) {
    const name = await verify()
    if (sameSite(req).origin !== site.origin) throw Error()
    const cookie = await issueSession(site, req.headers['user-agent'])
    if (sameSite(req).origin !== site.origin) throw Error()
    res.setHeader('Set-Cookie', cookie)
    return name
  }
  // Owner cookies alone cannot change login methods on the public site.
  async function confirm(req, proof) {
    const site = sameSite(req)
    const existing = (await keys.info()).some(v => v.origin === site.origin)
    const backup = (await password.info())?.origin === site.origin
    if (!existing && !backup) return
    await audited(req, 'confirm', async () => {
      if (backup && typeof proof?.password === 'string') return password.verify(site, proof.password)
      if (!existing || !proof?.response) throw Error()
      return keys.finish(site, false, true, proof, 'confirm')
    })
  }
  route('confirm/options', 'required', async req => {
    const site = sameSite(req)
    await input(req)
    return keys.options(site, false, true, undefined, 'confirm')
  })
  route('manage', 'required', async req => {
    const source = req.headers['sec-fetch-site']
    if (req.headers['x-remote-passkey'] !== 'manage' || (source && source !== 'same-origin')) throw Error()
    const { action, id, name, value, proof } = await input(req)
    if (['rename','remove','setPassword','disablePassword'].includes(action)) {
      const local = /^127\.0\.0\.1:\d+$/.test(req.headers.host) && req.headers.origin === 'http://' + req.headers.host
      if (!local || action === 'setPassword') await confirm(req, proof)
    }
    switch (action) {
      case 'info': break
      case 'events': return { events: await events.list() }
      case 'rename': await audited(req, action, () => keys.rename(id, name)); break
      case 'remove': await audited(req, action, () => keys.remove(id)); break
      case 'setPassword': {
        const site = sameSite(req)
        await audited(req, action, () => password.set(site, value))
        break
      }
      case 'disablePassword': await audited(req, action, () => password.disable()); break
      default: throw Error()
    }
    return { keys: await keys.info(), password: await password.info() }
  })
  route('password', 'anonymous', async (req, res) => {
    const site = sameSite(req)
    const { value } = await input(req)
    await audited(req, 'password', () => signIn(req, res, site, () => password.verify(site, value)))
    return { ok: true }
  })
  for (const enroll of [true, false]) for (const step of ['options', 'finish']) {
    const action = enroll ? 'register' : 'login'
    route(action + '/' + step, enroll ? 'required' : 'anonymous', async (req, res, owner) => {
      const site = sameSite(req)
      const data = await input(req)
      if (step === 'options') {
        if (enroll) await confirm(req, data.proof)
        return keys.options(site, enroll, owner, data.name)
      }
      const verify = () => keys.finish(site, enroll, owner, data)
      await audited(req, action, enroll ? verify : () => signIn(req, res, site, verify))
      return { ok: true }
    })
  }
}
