import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../index.js'

test('dsh-remote-passkey runs without Remote, a configuration editor, or access to other plugin rows', async t => {
  let handler, domain = 'https://first.example.org'
  const ctx = {
    webServer: { host: '127.0.0.1', port: 12345, register() {} }, logger: { info() {}, warn() {} },
    effect(fn) { const dispose = fn(); if (dispose) t.after(dispose) },
    inject([name], mount) {
      assert.ok(['settings', 'credentials', 'connection'].includes(name))
      if (name === 'connection') mount({ effect: ctx.effect, connection: { fetch: { register(route) { handler = route.fetch } } } })
    },
  }
  const config = Object.fromEntries(['enabled','bindAddress','allowedSource','port','maxConnections'].map(k => [k, { get: () => false }]))
  apply(ctx, { ...config, passkeyEnabled: { get: () => true }, domain: { get: () => domain } })
  const call = async action => (await handler(new Request('http://localhost/', { method:'POST', body:JSON.stringify({action}) }))).json()
  assert.equal((await call('status')).data.publicUrl, domain + '/')
  domain = 'https://next.example.org'
  assert.equal((await call('status')).data.publicUrl, domain + '/')
  for (const action of ['session','domain']) assert.equal((await call(action)).error, 'UNKNOWN_ACTION')
})
