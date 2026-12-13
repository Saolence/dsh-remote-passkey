import { get } from 'node:http'

// Exchange only on this process's fixed loopback listener. Never send a launch URL to the browser or to the public proxy.
export function issueSession(ctx, site, agent) {
  const web = ctx.webServer
  if (web.host !== '127.0.0.1' || web.protocol !== 'http:' || !web.port) throw Error('Unsupported listener')
  const entries = []
  ctx.emit(web, 'webserver/entry-url', site.href, entries)
  const entry = entries.find(e => e.label === 'dsh web')
  if (!entry) throw Error('Token provider unavailable')
  const url = new URL(entry.url)
  if (url.origin !== site.origin || url.pathname !== '/' || url.username || url.password || url.hash || url.searchParams.size !== 1 || !url.searchParams.get('token')) throw Error('No entry')
  return new Promise((resolve, reject) => {
    const req = get({ host: '127.0.0.1', port: web.port, path: '/' + url.search, agent: false, signal: AbortSignal.timeout(4000),
      headers: { host: site.host, 'user-agent': agent || 'dsh-remote-passkey' } }, res => {
      res.resume()
      const cookies = res.headers['set-cookie'] ?? []
      if (res.statusCode !== 303 || cookies.length !== 1 || !/; HttpOnly;/i.test(cookies[0]) || !/; SameSite=Strict/i.test(cookies[0])) return reject(Error('No session'))
      resolve(cookies[0] + '; Secure')
    })
    req.on('error', reject)
  })
}
