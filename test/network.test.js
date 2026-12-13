import test from 'node:test'
import assert from 'node:assert/strict'
import { discover } from '../network.js'

const addr = address => ({ family:'IPv4', address, internal:false })
const interfaces = () => ({ en0:[addr('10.1.0.2'), addr('8.8.8.8'), addr('169.254.0.1')],
  vpn:[addr('100.64.0.2')], lo:[{...addr('10.0.0.5'), internal:true}] })

for (const [platform, stdout] of [
  ['darwin', '  gateway: 10.1.0.1\n  interface: en0'],
  ['linux', 'default via 100.64.0.1 dev vpn metric 50\ndefault via 10.1.0.1 dev en0 proto dhcp metric 10'],
  ['win32', '  0.0.0.0    0.0.0.0   10.1.0.1   10.1.0.2     25\r\n']
]) {
  test(`${platform} matches default routes to private interfaces`, async () => {
    const result = await discover({ platform, interfaces, run:async () => ({ stdout }) })
    assert.deepEqual(result, { gateway:'10.1.0.1', interfaces:[
      { name:'en0', address:'10.1.0.2', gateway:'10.1.0.1' },
      { name:'vpn', address:'100.64.0.2', gateway:platform === 'linux' ? '100.64.0.1' : null }
    ] })
  })
}

test('missing commands and unusable gateways preserve manual selection', async () => {
  for (const run of [async () => { throw Error('timeout') }, async () => ({ stdout:'default via 8.8.8.8 dev en0' })]) {
    const result = await discover({ platform:'linux', interfaces, run })
    assert.equal(result.gateway, null)
    assert.equal(result.interfaces.length, 2)
    assert.ok(result.interfaces.every(row => row.gateway === null))
  }
})
