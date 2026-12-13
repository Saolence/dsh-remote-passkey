import { diagnostics } from './diagnostics.js'
import { issueSession } from './session.js'
import z from '@deepseek-ai/schemastery'
import { manage } from './relay.js'
import { discover } from './network.js'
import { createControl } from './control.js'
import { endpoint } from './domain.js'

const PATH = '/api/dsh-remote-passkey/control'
const KEYS = ['enabled', 'bindAddress', 'port', 'allowedSource', 'maxConnections']

export const inject = ['webServer']
export const Config = z.object({
  passkeyEnabled: z.boolean().default(false).volatile(),
  enabled: z.boolean().default(false).volatile(),
  bindAddress: z.string().default('').volatile(),
  port: z.natural().min(1024).max(65535).default(3083).volatile(),
  allowedSource: z.string().default('').volatile(),
  maxConnections: z.natural().min(8).max(512).default(128).volatile(),
  // The one domain this relay is published under; never applied to other plugins.
  domain: z.string().default('').volatile(),
})

export function apply(ctx, config) {
  ctx.inject(['settings'], child => child.effect(() => child.settings.configure({ auto: false }, ctx.fiber)))

  const relay = manage(
    () => Object.fromEntries(KEYS.map(key => [key, config[key].get()])),
    ctx.webServer,
    code => ctx.logger[code === 'READY' || code === 'OFF' ? 'info' : 'warn']('dsh-remote-passkey: ' + code),
  )
  ctx.effect(() => {
    relay.tick()
    const timer = setInterval(() => relay.tick(), 1000)
    timer.unref?.()
    return () => { clearInterval(timer); relay.close() }
  })

  const site = () => endpoint(config.domain.get())
  const test = diagnostics(ctx, site)
  let passkeysReady = false
  ctx.inject(['credentials'], child => {
    let active = true
    child.effect(() => () => { active = false; passkeysReady = false })
    import('./passkey-routes.js').then(({ installPasskeys }) => {
      if (!active) return
      installPasskeys(child, () => active && config.passkeyEnabled.get() ? site()?.href : '',
        (url, agent) => issueSession(child, url, agent))
      passkeysReady = true
    }).catch(() => child.logger.warn('dsh-remote-passkey: passkey routes unavailable'))
  })

  const status = () => ({ ...relay.snapshot(), hostPort: ctx.webServer.port, publicUrl: site()?.href ?? '', passkeysReady, passkeyEnabled: config.passkeyEnabled.get() })
  ctx.inject(['connection'], child => child.effect(() => child.connection.fetch.register({
    path: PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: createControl({ status, discover: () => discover(), test }),
  })))
}
