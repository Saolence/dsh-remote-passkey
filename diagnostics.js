import { randomUUID } from 'node:crypto'
import { coded } from './control.js'

const path = '/dsh-remote-passkey/health'

// Verify the configured gateway independently of the sign-in page or any cookie.
export function diagnostics(ctx, site, request = fetch) {
  const instance = randomUUID()
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path, auth: 'anonymous',
    handler(req, res) {
      const url = site()
      if (!url || req.headers.host !== url.host || req.method !== 'GET') {
        res.writeHead(404); res.end(); return
      }
      res.writeHead(204, { 'cache-control': 'no-store', 'x-remote-passkey-instance': instance })
      res.end()
    },
  }))

  let pending
  async function probe(url) {
    const target = new URL(path, url)
    const admission = ctx.bail(ctx.webServer, 'webserver/authorize', {
      headers: { host: url.host, origin: url.origin }, method: 'GET', url: target, transport: 'http',
    }, 'anonymous')
    if (admission?.kind !== 'allow') throw coded('UNTRUSTED')
    const started = Date.now()
    let response
    try {
      response = await request(target, { redirect: 'manual', signal: AbortSignal.timeout(8000), cache: 'no-store' })
    } catch (error) {
      const cause = String(error?.cause?.code ?? error?.name ?? '')
      throw coded(/CERT|TLS|SSL/.test(cause) ? 'TLS_ERROR' : /Time|ABORT/.test(cause) ? 'TIMEOUT' : 'UNREACHABLE')
    }
    await response.body?.cancel()
    const ok = response.status === 204 && response.headers.get('x-remote-passkey-instance') === instance && url.href === site()?.href
    return { ok, status: response.status, ms: Date.now() - started }
  }
  return async function test() {
    const url = site()
    if (!url) throw coded('NOT_CONFIGURED')
    if (pending?.href === url.href) return pending.result
    const result = probe(url).finally(() => { if (pending?.result === result) pending = null })
    pending = { href: url.href, result }
    return result
  }
}
