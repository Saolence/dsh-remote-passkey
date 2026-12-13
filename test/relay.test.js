import test from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { Config } from '../index.js'
import { validate, manage, listen } from '../relay.js'
const cfg = { enabled:true, bindAddress:'192.168.1.2', allowedSource:'192.168.1.1', port:3083, maxConnections:8 }
const web = {host:'127.0.0.1', port:35001}
test('closed by default; reject wildcard, public, self, invalid ports and limits', () => {
  assert.equal(Config({}).enabled.get(),false)
  validate(cfg)
  for (const ip of ['0.0.0.0','::','127.0.0.1','8.8.8.8','10.0.0.256','100.128.1.1','',cfg.bindAddress]) assert.throws(()=>validate({...cfg,allowedSource:ip}))
  for (const port of [0,1023,65536,3.1]) assert.throws(()=>validate({...cfg,port}))
  assert.throws(()=>validate({...cfg,maxConnections:513}))
})
test('hot updates, fail closed, delayed NIC recovery and disposal',()=>{
  let c=cfg, ips=[], count=0, state
  const m=manage(()=>c,web,s=>state=s,()=>ips,()=>{count++;return ()=>count--})
  m.tick(0); assert.equal(state,'ADDRESS_UNAVAILABLE')
  ips=[cfg.bindAddress];m.tick(10001);assert.equal(count,1)
  c={...cfg,allowedSource:'0.0.0.0'};m.tick();assert.equal(count,0)
  c=cfg;m.tick();assert.equal(count,1);c={...cfg,enabled:false};m.tick();assert.equal(count,0)
  c=cfg;m.tick();m.close();m.tick();assert.equal(count,0)
})
test('real TCP: binary data, port change, rejection, conflict, cleanup',{timeout:6000},async t=>{
  const open=async fn=>{
    const s=net.createServer(fn);s.listen(0,'127.0.0.1');await once(s,'listening');t.after(()=>s.close());return s
  }
  let hits=0
  const a=await open(s=>{hits++;s.pipe(s)})
  const b=await open(s=>{hits++;s.end('second')})
  const tmp=await open();const port=tmp.address().port;await new Promise(r=>tmp.close(r))
  const c={...cfg,bindAddress:'127.0.0.1',allowedSource:'127.0.0.1',port}
  const host={...web,port:a.address().port}
  let close;const bind=opts=>new Promise(resolve=>{close=listen(opts,host,resolve);t.after(close)})
  const dial=()=>{const s=net.connect(port,'127.0.0.1');s.on('error',()=>{});return s}
  assert.equal(await bind(c),'READY');const firstClose=close
  assert.equal(await bind(c),'EADDRINUSE');close()
  const x=dial(), bytes=randomBytes(256*1024), parts=[]
  x.on('data',b=>parts.push(b));x.end(bytes);await once(x,'close');assert.deepEqual(Buffer.concat(parts),bytes)
  host.port=b.address().port;const y=dial();assert.equal(String((await once(y,'data'))[0]),'second');y.destroy()
  host.host='192.168.1.5';const z=dial();await once(z,'close');firstClose()
  host.host=web.host;assert.equal(await bind({...c,allowedSource:'127.0.0.2'}),'READY');const denied=dial();await once(denied,'close');assert.equal(hits,2)
})
