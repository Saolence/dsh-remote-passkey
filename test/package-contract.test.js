import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const manifest = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('does not restrict installation by DSH version', () => {
  assert.equal(manifest.engines?.dsh, undefined)
  for (const group of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    const names = Object.keys(manifest[group] ?? {})
    assert.deepEqual(names.filter(name => /^@deepseek-ai\/dsh(?:-|$)/.test(name)), [])
  }
})
