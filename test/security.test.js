import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { passwords, journal } from '../security.js'
import { installPasskeys } from '../passkey-routes.js'
const site = new URL('https://desk.example.org/')
const secret = () => randomBytes(24).toString('hex')
function memory() {
  const rows = new Map()
  return { rows, readRecord: async id => rows.get(id), deleteRecord: async id => rows.delete(id),
    async modifyRecord(id, fn) { const row = await fn(rows.get(id)); if (row) rows.set(id, row); return rows.get(id) } }
}
test('backup password is optional, origin-bound, salted, serialized, locked across restart and revocable', async () => {
  const db = memory(), value = secret()
  let now = 123
  const pw = passwords(db, () => now)
  assert.equal(await pw.info(),null)
  await assert.rejects(pw.set(site,'short'))
  await pw.set(site,value)
  assert.ok(!JSON.stringify([...db.rows.values()]).includes(value))
  await assert.rejects(pw.verify(new URL('https://other.example.org/'),value))
  const attempt = pw.verify(site,value)
  await assert.rejects(pw.verify(site,value), {limited:true})
  await attempt
  for (let i=0; i<5; i++) await assert.rejects(pw.verify(site,secret()))
  const restarted = passwords(db, () => now)
  await assert.rejects(restarted.verify(site,value),{limited:true})
  now += 900001; await restarted.verify(site,value)
  await restarted.disable(); await assert.rejects(restarted.verify(site,value))
})
test('events retain only the newest 100 and never store raw user agent strings',async()=>{
  const db=memory(), token=secret(), log=journal(db)
  for(let i=0;i<104;i++) await log.record('login','ok','Macintosh Safari '+token,String(i))
  const rows=await journal(db).list()
  assert.equal(rows.length,100); assert.equal(rows[0].name,'103')
  assert.ok(!JSON.stringify(rows).includes(token))
})
test('only same-origin owner manages password; cookie requires valid login and changes require fresh proof',async()=>{
  const db=memory(), routes={}, value=secret()
  installPasskeys({ on(){}, effect:f=>f(), credentials:db, webServer:{register:r=>{routes[r.path]=r}} },()=>site.href,async()=> 'test=ok; HttpOnly; Secure')
  async function post(path,data,owner=true,origin=site.origin){
    const req={method:'POST',headers:{host:site.host,origin,'content-type':'application/json','x-remote-passkey':'manage'},async *[Symbol.asyncIterator](){ yield Buffer.from(JSON.stringify(data)) }}
    const res={status:200,headers:{},setHeader(k,v){this.headers[k]=v},writeHead(n){this.status=n},end(body){this.body=body && JSON.parse(body)}}
    await routes['/dsh-remote-passkey/'+path].handler(req,res,owner?{principal:{kind:'owner'}}:null)
    return res
  }
  const setup={action:'setPassword',value}
  assert.equal((await post('manage',setup,false)).status,403)
  assert.equal((await post('manage',setup,true,'https://other.example.org')).status,403)
  assert.equal((await post('manage',setup)).status,200)
  assert.equal((await post('manage',{action:'disablePassword'})).status,403)
  assert.equal((await post('register/options',{})).status,403)
  assert.equal((await post('password',{value},false,'https://other.example.org')).status,403)
  assert.equal((await post('password',{value:secret()},false)).headers['Set-Cookie'],undefined)
  assert.ok((await post('password',{value},false)).headers['Set-Cookie'])
  assert.equal((await post('manage',{action:'events'},false)).status,403)
  const logs=(await post('manage',{action:'events'})).body.events
  assert.equal(logs[0].action,'password'); assert.equal(logs[0].result,'ok')
  assert.ok(!JSON.stringify(logs).includes(value))
  assert.equal((await post('manage',{action:'disablePassword',proof:{password:value}})).status,200)
  assert.equal((await post('password',{value},false)).status,403)
})
