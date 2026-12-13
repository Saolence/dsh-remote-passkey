import { createServer, createConnection } from 'node:net'
import { privateIP, localIPs } from './address.js'

export function validate(c) {
  if (!privateIP(c.bindAddress) || !privateIP(c.allowedSource) || c.bindAddress === c.allowedSource) throw new Error('INVALID_NETWORK')
  if (!Number.isInteger(c.port) || c.port < 1024 || c.port > 65535) throw new Error('INVALID_PORT')
  if (!Number.isInteger(c.maxConnections) || c.maxConnections < 8 || c.maxConnections > 512) throw new Error('INVALID_LIMIT')
}

// Exactly one downstream peer per inbound socket. The Host supplies the only possible target.
export function listen(c, web, report, event = () => {}) {
  const pairs = new Set()
  let stopped = false
  const server = createServer({allowHalfOpen:true}, client => {
    if (stopped) return client.destroy()
    const target = { host:web.host, port:web.port }
    if (client.remoteAddress !== c.allowedSource || pairs.size >= c.maxConnections || !validTarget(target)) {
      event('rejected', validTarget(target) ? undefined : 'HOST_UNAVAILABLE')
      return client.destroy()
    }
    const upstream = createConnection({ ...target, allowHalfOpen:true })
    const deadline = setTimeout(() => finish('ETIMEDOUT'), 5000).unref()
    let closed = 0
    function finish(code) {
      if (!pairs.delete(finish)) return
      clearTimeout(deadline)
      client.destroy()
      upstream.destroy()
      event('closed', code)
    }
    pairs.add(finish)
    event('accepted')
    for (const socket of [client, upstream]) {
      socket.on('error', e => finish(e.code || 'CONNECTION_FAILED'))
      // A normal FIN can leave buffered bytes flowing in the opposite direction.
      socket.once('close', () => {
        if (!socket.readableEnded || !socket.writableFinished || ++closed === 2) finish()
      })
      socket.once('end', () => {
        const peer = socket === client ? upstream : client
        if (!peer.destroyed) peer.setTimeout(60000)
      })
      socket.once('timeout', () => finish('ETIMEDOUT'))
      socket.setKeepAlive(true, 30000)
    }
    upstream.once('connect', () => {
      clearTimeout(deadline)
      client.pipe(upstream)
      upstream.pipe(client)
    })
  })
  server.maxConnections = c.maxConnections
  server.on('drop', () => event('rejected'))
  server.on('error', e => { if (!stopped) report(e.code || 'LISTEN_FAILED') })
  server.listen({host:c.bindAddress, port:c.port, exclusive:true}, () => {
    if (stopped) server.close()
    else report('READY')
  })
  return () => {
    if (stopped) return
    stopped = true
    server.close()
    for (const close of pairs) close()
  }
}

export function manage(read, web, report, interfaces = localIPs, start = listen) {
  const stats = { state:'OFF', active:0, total:0, rejected:0, error:null, lastErrorAt:null }
  let key, release, retry = 0, last, disposed = false, generation = 0
  function record(code) {
    stats.error = code
    stats.lastErrorAt = Date.now()
  }
  function status(code) {
    if (code === 'READY' || code === 'OFF') stats.state = code
    else {
      stats.state = 'ERROR'
      record(code)
    }
    if (last !== code) { last = code; report(code) }
  }
  function stop() {
    generation++
    const close = release
    release = undefined
    close?.()
    stats.active = 0
  }
  function tick(now = Date.now()) {
    if (disposed) return
    const c = read()
    const next = JSON.stringify([c.enabled, c.bindAddress, c.allowedSource, c.port, c.maxConnections])
    if (next !== key) { stop(); key = next; retry = 0 }
    if (c.enabled !== true) return status('OFF')
    if (release || now < retry) return
    retry = now + 10000
    const id = ++generation
    try {
      validate(c)
      if (!interfaces().includes(c.bindAddress)) return status('ADDRESS_UNAVAILABLE')
      if (!validTarget(web)) return status('HOST_UNAVAILABLE')
      stats.state = 'STARTING'
      const close = start({ ...c }, web, code => {
        if (id !== generation) return
        if (code !== 'READY') stop()
        status(code)
      }, (event, code) => {
        if (id !== generation) return
        if (event === 'accepted') { stats.active++; stats.total++ }
        if (event === 'closed') stats.active--
        if (event === 'rejected') stats.rejected++
        // A client closing mid-write is routine, not a relay fault.
        if (code && !BENIGN.has(code)) record(code)
      })
      // The start callback can fail synchronously, before its disposer exists.
      if (id === generation) release = close
      else close()
    } catch (e) {
      if (id !== generation) return
      stop()
      status(e.code || e.message || 'LISTEN_FAILED')
    }
  }
  return {
    tick,
    snapshot: () => ({ ...stats }),
    close() { disposed = true; stop(); stats.state = 'OFF' }
  }
}

const BENIGN = new Set(['EPIPE', 'ECONNRESET', 'ERR_STREAM_DESTROYED'])

function validTarget({host, port}) {
  return host === '127.0.0.1' && Number.isInteger(port) && port > 0 && port <= 65535
}
