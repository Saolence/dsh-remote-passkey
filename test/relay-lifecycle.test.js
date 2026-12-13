import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { once } from 'node:events'
import { listen, manage } from '../relay.js'

const cfg = { enabled:true, bindAddress:'10.0.0.2', allowedSource:'10.0.0.1', port:3083, maxConnections:8 }
const web = { host:'127.0.0.1', port:35001 }

test('snapshots isolate failed starts and obsolete listeners across A/B/A changes', () => {
  let config = cfg, released = 0
  const callbacks = []
  const relay = manage(() => config, web, () => {}, () => [cfg.bindAddress], (_, __, notify) => {
    callbacks.push(notify)
    if (callbacks.length === 1) notify('EADDRINUSE')
    return () => released++
  })
  assert.deepEqual(relay.snapshot(), { state:'OFF', active:0, total:0, rejected:0, error:null, lastErrorAt:null })
  relay.tick(0)
  assert.equal(relay.snapshot().state, 'ERROR')
  assert.equal(relay.snapshot().error, 'EADDRINUSE')
  assert.ok(relay.snapshot().lastErrorAt > 0)
  assert.equal(released, 1)
  relay.tick(10000)
  assert.equal(relay.snapshot().state, 'STARTING')
  config = { ...cfg, enabled:false }
  relay.tick()
  config = cfg
  relay.tick()
  callbacks[2]('READY')
  callbacks[1]('EADDRINUSE')
  assert.equal(relay.snapshot().state, 'READY')
  relay.close()
  assert.equal(relay.snapshot().state, 'OFF')
  assert.equal(released, 3)
})

test('real TCP keeps the return path open after FIN and counts rejections and errors', {timeout:6000}, async t => {
  const upstream = net.createServer({allowHalfOpen:true}, socket => {
    socket.resume()
    socket.once('end', () => setImmediate(() => socket.end(Buffer.alloc(512 * 1024, 7))))
  })
  upstream.listen(0, web.host)
  await once(upstream, 'listening')
  t.after(() => upstream.close())
  const target = { ...web, port:upstream.address().port }
  const reservation = net.createServer().listen(0, web.host)
  await once(reservation, 'listening')
  const port = reservation.address().port
  await new Promise(resolve => reservation.close(resolve))
  let ready
  const started = new Promise(resolve => { ready = resolve })
  const relay = manage(() => cfg, target, ready, () => [cfg.bindAddress], (c, host, notify, event) =>
    listen({ ...c, bindAddress:web.host, allowedSource:web.host, port }, host, notify, event))
  t.after(() => relay.close())
  relay.tick()
  assert.equal(await started, 'READY')
  const dial = () => net.connect(port, web.host)
  const first = dial()
  const parts = []
  first.on('data', bytes => parts.push(bytes))
  await once(upstream, 'connection')
  assert.equal(relay.snapshot().active, 1)
  first.end('request')
  await once(first, 'close')
  assert.deepEqual(Buffer.concat(parts), Buffer.alloc(512 * 1024, 7))
  target.host = '0.0.0.0'
  await once(dial(), 'close')
  assert.equal(relay.snapshot().rejected, 1)
  await new Promise(resolve => upstream.close(resolve))
  target.host = web.host
  await once(dial(), 'close')
  const snapshot = relay.snapshot()
  assert.equal(snapshot.state, 'READY')
  assert.equal(snapshot.active, 0)
  assert.equal(snapshot.total, 2)
  assert.equal(snapshot.error, 'ECONNREFUSED')
  assert.ok(snapshot.lastErrorAt > 0)
})

test('closing during startup does not leave a listening socket or stale READY', {timeout:3000}, async () => {
  const reservation = net.createServer().listen(0, web.host)
  await once(reservation, 'listening')
  const port = reservation.address().port
  await new Promise(resolve => reservation.close(resolve))
  const config = { ...cfg, bindAddress:web.host, port }
  const stale = []
  const close = listen(config, web, code => stale.push(code))
  close()
  close()
  await new Promise(resolve => setImmediate(resolve))
  let release
  const code = await new Promise(resolve => { release = listen(config, web, resolve) })
  release()
  assert.equal(code, 'READY')
  assert.deepEqual(stale, [])
})
