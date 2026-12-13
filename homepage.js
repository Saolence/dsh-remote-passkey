import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
const page = readFileSync(new URL('./passkey-page.html', import.meta.url), 'utf8')
// Only the configured site's bare GET may show the sign-in screen.
// All Host checks still run. Do not touch QR, token links, HEAD probes or other routes.
export function homepage(ctx, advertised, hasPassword = async () => false) {
  return async (req, res, next) => {
    if (req.method !== 'GET' || req.url !== '/') return next()
    const address = advertised()
    if (!address) return next()
    const site = new URL(address)
    if (site.protocol !== 'https:' || site.host !== req.headers.host || site.pathname !== '/') return next()
    const lifetime = new AbortController()
    const release = () => lifetime.abort()
    res.once('close', release)
    try {
      const request = { headers: req.headers, method: req.method, url: site, transport: 'http', signal: lifetime.signal, socket: req.socket }
      const check = policy => ctx.bail(ctx.webServer, 'webserver/authorize', request, policy)
      if (check('anonymous')?.kind !== 'allow') return await next()
      const admission = check('required')
      if (admission?.kind !== 'deny' || admission.status !== 401) return await next()
      if (res.destroyed) return
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.statusCode = 401
      const backup = await hasPassword(site).catch(() => false)
      res.end(renderLogin(res, backup))
    } finally { res.off('close', release); release() }
  }
}

function renderLogin(res, backup) {
  const nonce = randomBytes(18).toString('base64')
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`)
  return page.replace('NONCE', nonce).replace('PASSWORD_MODE', backup ? '' : 'hidden')
}
