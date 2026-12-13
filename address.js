import { isIPv4 } from 'node:net'
import { networkInterfaces } from 'node:os'

export function privateIP(ip) {
  if (!isIPv4(ip)) return false
  const [a,b] = ip.split('.').map(Number)
  return a === 10 || (a === 172 && b >= 16 && b < 32) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b < 128)
}

export function localIPs() {
  return Object.values(networkInterfaces()).flat().filter(i => i && !i.internal && i.family === 'IPv4').map(i => i.address)
 }
