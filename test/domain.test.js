import test from 'node:test'
import assert from 'node:assert/strict'
import { endpoint } from '../domain.js'
test('dsh-remote-passkey only accepts HTTPS domain roots', () => {
  assert.equal(endpoint('https://a.example.org:8443').href, 'https://a.example.org:8443/')
  for (const url of ['', 'https://localhost', 'http://a.example.org', 'https://127.0.0.1', 'https://u:p@a.example.org', 'https://a.example.org/path', 'https://a.example.org/?q=1']) assert.equal(endpoint(url), null)
})
