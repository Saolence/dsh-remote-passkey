import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
const root = fileURLToPath(new URL('.', import.meta.url))
const stage = mkdtempSync(join(tmpdir(), 'remote-passkey-'))
const out = join(root, 'dist')
const read = file => readFileSync(join(root, file), 'utf8')
const manifest = JSON.parse(read('package.json'))
delete manifest.scripts
// The source stays private to prevent accidental publishes; only the sanitized release copy is public.
delete manifest.private
const assets = manifest.files
if (manifest.name !== 'dsh-remote-passkey') throw Error('Unexpected package name')
const patch = ['- insert:', `    - id: ${manifest.name}`, `      name: '${manifest.name}'`, ''].join('\n')
const privateValues = read('cordis.patch.yml').split(/\s+/).map(value => value.replace(/^https:\/\//, '').replace(/\/$/, '')).filter(value => value !== '127.0.0.1' && (/^\d+[.]\d+[.]\d+[.]\d+$/.test(value) || /^[a-z0-9-]+[.][a-z0-9.-]+[.][a-z]+$/i.test(value)))
try {
  mkdirSync(out, { recursive: true })
  const files = { 'package.json': JSON.stringify(manifest, null, 2), 'cordis.patch.yml': patch }
  for (const file of assets) if (!(file in files)) files[file] = read(file)
  for (const [file, body] of Object.entries(files)) {
    if (privateValues.some(value => body.includes(value)) || /\/Users\/|\.credentials[.]yaml/.test(body)) throw Error('Private value in ' + file)
    mkdirSync(dirname(join(stage, file)), { recursive: true })
    writeFileSync(join(stage, file), body, { mode: 0o644 })
  }
  const [result] = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', out], { cwd: stage, encoding: 'utf8' }))
  const packed = result.files.map(file => file.path).sort()
  const expected = Object.keys(files).sort()
  if (JSON.stringify(packed) !== JSON.stringify(expected)) throw Error('Package content mismatch: ' + packed.join(','))
  const path = resolve(out, result.filename)
  const hash = createHash('sha256').update(readFileSync(path)).digest('hex')
  writeFileSync(path + '.sha256', hash + '  ' + result.filename + '\n')
  console.log(result.filename, hash)
} finally {
  if (stage.startsWith(join(tmpdir(), 'remote-passkey-'))) rmSync(stage, { recursive: true, force: true })
}
