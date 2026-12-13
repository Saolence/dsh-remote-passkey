import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, createHash, generateKeyPairSync, sign } from 'node:crypto'
import { createServer } from 'node:http'
import { isoCBOR } from '@simplewebauthn/server/helpers'
import { passkeys } from '../passkey.js'
import { homepage } from '../homepage.js'
import { issueSession } from '../session.js'
import { installPasskeys } from '../passkey-routes.js'

const site = new URL('https://test.example.org/')
const hash = data => createHash('sha256').update(data).digest()
const b64 = data => Buffer.from(data).toString('base64url')
function memory() {
  let record
  return { readRecord: async () => record, modifyRecord: async (_, update) => { record = (await update(record)) ?? record; return record }, deleteRecord: async () => { record = undefined } }
}

test('discoverable ES256 credential survives loss of browser state, checks UV and rejects replay and revocation', async () => {
  const store = memory()
  let now = 100
  const keys = passkeys(store, () => now)
  await assert.rejects(keys.options(site, true, false))
  const opts = await keys.options(site, true, true)
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const { x, y } = publicKey.export({ format: 'jwk' })
  const cose = isoCBOR.encode(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(x, 'base64url')], [-3, Buffer.from(y, 'base64url')]]))
  const raw = randomBytes(32)
  const client = (type, challenge) => Buffer.from(JSON.stringify({ type: 'webauthn.' + type, challenge, origin: site.origin }))
  const data = Buffer.concat([hash(site.hostname), Buffer.from([69]), Buffer.alloc(20), Buffer.from([0, 32]), raw, cose])
  const attestation = isoCBOR.encode(new Map([['fmt', 'none'], ['authData', new Uint8Array(data)], ['attStmt', new Map()]]))
  const base = { type: 'public-key', rawId: b64(raw), id: b64(raw), clientExtensionResults: {} }
  await keys.finish(site, true, true, { challenge: opts.challenge, response: { ...base, response: { clientDataJSON: b64(client('create', opts.challenge)), attestationObject: b64(attestation) } } })
  const [first] = await keys.info()
  assert.equal((await keys.options(site, true, true)).excludeCredentials[0].id, base.id)
  await keys.rename(first.id, 'Phone')
  const legacy = (await store.readRecord()).payload.keys[0]
  const {name, ...original} = legacy
  await store.modifyRecord('', async () => ({kind:'grant',payload:original}))
  assert.equal((await keys.info())[0].id, first.id)
  const restarted = passkeys(store, () => now)
  const assertion = async (flags = 5) => {
    const { challenge } = await restarted.options(site, false, false)
    const json = client('get', challenge)
    const auth = Buffer.concat([hash(site.hostname), Buffer.from([flags, 0, 0, 0, 0])])
    const signature = sign('sha256', Buffer.concat([auth, hash(json)]), privateKey)
    return { challenge, response: { ...base, response: { clientDataJSON: b64(json), authenticatorData: b64(auth), userHandle: opts.user.id, signature: b64(signature) } } }
  }
  const login = value => restarted.finish(site, false, false, value)
  const valid = await assertion()
  await assert.rejects(restarted.finish(site,false,true,await assertion(),'confirm'))
  await login(valid)
  await assert.rejects(login(valid))
  await assert.rejects(login(await assertion(1)))
  const bad = await assertion(); bad.response.response.signature = b64(randomBytes(64))
  await assert.rejects(login(bad))
  await assert.rejects(restarted.finish(new URL('https://other.example.org'), false, false, await assertion()))
  const expired = await assertion(); now += 121000
  await assert.rejects(login(expired))
  assert.equal((await restarted.info())[0].lastUsed,100)
  await assert.rejects(restarted.remove('absent'))
  await restarted.remove(first.id)
  assert.deepEqual(await restarted.info(), [])
  await assert.rejects(login(await assertion()))
})

test('routes require owner for management and registration; reject cross-origin assertions', async () => {
  const routes = {}
  installPasskeys({ on() {}, effect: f => f(), credentials: memory(), webServer: { register: r => { routes[r.path] = r } } }, () => site.href)
  for (const name of ['manage', 'register/options', 'register/finish']) assert.equal(routes['/dsh-remote-passkey/' + name].auth, 'required')
  const res = { setHeader() {}, writeHead(n) { this.status = n }, end() {} }
  await routes['/dsh-remote-passkey/login/options'].handler({ headers: { host: site.host, origin: 'https://elsewhere.example' } }, res)
  assert.equal(res.status, 403)
})

function homeFixture(status = 401) {
  const headers = {}, bodies = []
  const res = { once(){}, off(){}, setHeader(k,v){headers[k]=v}, end(body){bodies.push(body)} }
  const ctx = { bail(_, event, facts, policy) {
    assert.equal(event, 'webserver/authorize')
    return status === 200 || (policy === 'anonymous' && status !== 403) ? {kind:'allow'} : {kind:'deny',status}
  } }
  const handler = homepage(ctx, () => site.href)
  const run = (request = {}) => handler({ method:'GET', url:'/', headers:{host:site.host}, ...request }, res, () => 'passed')
  return { run, res, headers, bodies }
}
test('anonymous bare root renders once under gzip and retains 401 and CSP', async () => {
  const { run, res, headers, bodies } = homeFixture()
  await run()
  assert.equal(res.statusCode,401)
  assert.equal(headers['Cache-Control'],'no-store')
  assert.equal(bodies.length,1)
  assert.match(bodies[0], /用通行密钥登录/)
  assert.match(bodies[0], /其他登录方式/)
  const nonce = bodies[0].match(/nonce="([^"]+)"/)[1]
  assert.ok(headers['Content-Security-Policy'].includes(`'nonce-${nonce}'`))
})
test('signed-in, denied, unavailable, local and special requests pass through', async () => {
  for (const code of [200,403,503]) assert.equal(await homeFixture(code).run(), 'passed')
  for (const request of [{method:'HEAD'},{method:'POST'},{headers:{host:'localhost'}}, ...['/?login=qr','/?token=fixture','/?login=standard','/api'].map(url => ({url}))]) assert.equal(await homeFixture().run(request),'passed')
})
test('only the local exchange receives the short-lived test entry; browser receives Secure HttpOnly cookie', async t => {
  const server = createServer((req, res) => {
    assert.equal(req.headers.host, site.host)
    res.writeHead(303, { 'set-cookie': 'test=example; HttpOnly; SameSite=Strict' }).end()
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const ctx = { webServer: { host: '127.0.0.1', protocol: 'http:', port: server.address().port },
    emit(_, __, href, entries) { entries.push({ label: 'dsh web', url: href + '?token=fixture' }) } }
  const cookie = await issueSession(ctx, site)
  assert.match(cookie, /HttpOnly; SameSite=Strict; Secure$/)
  assert.doesNotMatch(cookie, /fixture/)
  ctx.webServer.host = '192.0.2.1'
  assert.throws(() => issueSession(ctx, site))
})
test('two independent registrations, purpose separation and selective revocation', async () => {
  const store = memory(), keys = passkeys(store)
  async function add(name) {
    const opts = await keys.options(site, true, true,name)
    const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
    const { x, y } = publicKey.export({ format: 'jwk' })
    const cose = isoCBOR.encode(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(x, 'base64url')], [-3, Buffer.from(y, 'base64url')]]))
    const raw = randomBytes(32)
    const client = (type, challenge) => Buffer.from(JSON.stringify({ type: 'webauthn.' + type, challenge, origin: site.origin }))
    const data = Buffer.concat([hash(site.hostname), Buffer.from([69]), Buffer.alloc(20), Buffer.from([0, 32]), raw, cose])
    const attestation = isoCBOR.encode(new Map([['fmt', 'none'], ['authData', new Uint8Array(data)], ['attStmt', new Map()]]))
    const base = { type: 'public-key', rawId: b64(raw), id: b64(raw), clientExtensionResults: {} }
    await keys.finish(site, true, true, { challenge: opts.challenge, response: { ...base, response: { clientDataJSON: b64(client('create', opts.challenge)), attestationObject: b64(attestation) } } })

    return opts.user.id
  }
  const a = await add('Laptop'), b = await add('Tablet')
  await assert.rejects(keys.rename(b,'Laptop'))
  await keys.remove(a)
  const list = await passkeys(store).info()
  assert.equal(list.length,1); assert.equal(list[0].id,b)
  await assert.rejects(keys.options(site,true,true,'   '))
})
test('password prompt follows the configured origin and stays hidden on storage errors',async()=>{
  const ctx={bail:(_,event,req,policy)=>policy==='anonymous'?{kind:'allow'}:{kind:'deny',status:401}}
  for(const state of [true,false,null]) {
    let body
    const fn=homepage(ctx,()=>site.href,async()=>{if(state===null)throw Error();return state})
    await fn({method:'GET',url:'/',headers:{host:site.host}},{once(){},off(){},setHeader(){},end(html){body=html}})
    assert.equal(body.includes('<details hidden>'),!state)
    assert.ok(!body.includes('PASSWORD_MODE'))
  }
})
