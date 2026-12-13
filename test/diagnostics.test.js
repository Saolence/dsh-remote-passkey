import test from 'node:test'
import assert from 'node:assert/strict'
import { diagnostics } from '../diagnostics.js'
import { Config } from '../index.js'
import { passkeys } from '../passkey.js'

function fixture() {
  let route, calls = 0, allowed = true, match = true
  const site = new URL('https://desk.example.org/')
  const ctx = { effect: fn => fn(), webServer: { register: r => { route = r } }, bail: () => ({kind:allowed?'allow':'deny'}) }
  const test = diagnostics(ctx, () => site, async (url, opts) => {
    calls++
    assert.equal(opts.redirect, 'manual')
    assert.equal(url.pathname, route.path)
    let result
    route.handler({method:'GET',headers:{host:url.host}}, {writeHead(status, headers) {result = new Response(null, {status, headers:match?headers:{}})}, end() {}})
    return result
  })
  return {test, calls:()=>calls, deny(){allowed=false}, mismatch(){match=false}}
}
test('diagnostics runs without credentials, relay or login page and coalesces concurrent checks', async () => {
  const f=fixture()
  const results=await Promise.all([f.test(),f.test()])
  assert.ok(results.every(r=>r.ok && r.status===204))
  assert.equal(f.calls(),1)
  f.mismatch(); assert.equal((await f.test()).ok,false)
  f.deny(); await assert.rejects(f.test(),{code:'UNTRUSTED'})
  assert.equal(f.calls(),2)
})
test('new installs default to both features off; either can run alone', () => {
  for (const [enabled,passkeyEnabled] of [[false,false],[false,true],[true,false],[true,true]]) {
    const config=Config({enabled,passkeyEnabled})
    assert.equal(config.enabled.get(),enabled)
    assert.equal(config.passkeyEnabled.get(),passkeyEnabled)
  }
  assert.equal(Config({}).passkeyEnabled.get(),false)
})
test('reserve registration capacity when login requests fill the queue; recover after expiry',async()=>{
  let time=0
  const keys=passkeys({readRecord:async()=>undefined},()=>time)
  const site=new URL('https://desk.example.org/')
  await Promise.all(Array.from({length:56},()=>keys.options(site,false,false)))
  await assert.rejects(keys.options(site,false,false))
  assert.ok((await keys.options(site,true,true)).challenge)
  time=120001; assert.ok((await keys.options(site,false,false)).challenge)
})
