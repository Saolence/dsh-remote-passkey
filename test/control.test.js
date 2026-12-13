import test from 'node:test'
import assert from 'node:assert/strict'
import { createControl, coded } from '../control.js'
const post = body => new Request('http://x/api/spanlink/control', { method:'POST', body: JSON.stringify(body) })
test('routes known actions and isolates failures', async () => {
  const handle = createControl({
    status: () => ({ state: 'READY' }),
    boom: () => { throw coded('UNTRUSTED') },
    crash: () => { throw new Error('x') },
  })
  assert.deepEqual(await (await handle(post({ action:'status' }))).json(), { ok:true, data:{ state:'READY' } })
  assert.deepEqual(await (await handle(post({ action:'boom' }))).json(), { ok:false, error:'UNTRUSTED' })
  assert.deepEqual(await (await handle(post({ action:'crash' }))).json(), { ok:false, error:'FAILED' })
  assert.deepEqual(await (await handle(post({ action:'toString' }))).json(), { ok:false, error:'UNKNOWN_ACTION' })
  assert.deepEqual(await (await handle(new Request('http://x',{method:'POST',body:'noise'}))).json(), { ok:false, error:'UNKNOWN_ACTION' })
})
