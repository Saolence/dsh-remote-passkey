import { execFile } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { promisify } from 'node:util'
import { privateIP } from './address.js'

const execute = promisify(execFile)
const commands = new Map([
  ['darwin', ['/sbin/route', ['-n', 'get', 'default']]],
  ['linux', ['ip', ['-4', 'route', 'show', 'default']]],
  ['win32', ['route.exe', ['PRINT', '-4']]],
])

function routes(platform, output) {
  if (platform === 'darwin') return [{
    gateway:output.match(/^\s*gateway:\s*(\S+)/m)?.[1],
    name:output.match(/^\s*interface:\s*(\S+)/m)?.[1],
  }]
  const found = []
  for (const line of output.split(/\r?\n/)) {
    const fields = line.trim().split(/\s+/)
    if (platform === 'win32') {
      // Active IPv4 defaults have five columns, independent of UI language.
      const [dest, mask, gateway, address, metric] = fields
      if (fields.length === 5 && dest === '0.0.0.0' && mask === '0.0.0.0' && /^\d+$/.test(metric)) {
        found.push({ gateway, address, metric:Number(metric) })
      }
    } else if (fields[0] === 'default' && fields[1] === 'via' && fields.includes('dev')) {
      const metric = fields.includes('metric') ? Number(fields[fields.indexOf('metric') + 1]) : 0
      found.push({ gateway:fields[2], name:fields[fields.indexOf('dev') + 1], metric })
    }
  }
  return found.sort((a, b) => a.metric - b.metric)
}

export async function discover({ platform = process.platform, interfaces = networkInterfaces, run = execute } = {}) {
  const result = { interfaces:[], gateway:null }
  try {
    for (const [name, entries] of Object.entries(interfaces())) {
      for (const entry of entries ?? []) {
        if (!entry.internal && privateIP(entry.address)) result.interfaces.push({ name, address:entry.address, gateway:null })
      }
    }
    if (!commands.has(platform) || !result.interfaces.length) return result
    const [file, args] = commands.get(platform)
    const { stdout } = await run(file, args, { timeout:2000, windowsHide:true, shell:false, maxBuffer:256 * 1024 })
    for (const route of routes(platform, stdout)) {
      if (!privateIP(route.gateway) || result.interfaces.some(row => row.address === route.gateway)) continue
      for (const row of result.interfaces) {
        if (route.address ? row.address !== route.address : row.name !== route.name) continue
        row.gateway ??= route.gateway
        result.gateway ??= route.gateway
      }
    }
  } catch {
    // Discovery is optional. Leave the interface list usable for manual entry.
  }
  return result
}
