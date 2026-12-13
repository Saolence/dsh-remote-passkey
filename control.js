const reply = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
})

export const coded = code => Object.assign(new Error(code), { code })

/** Maps one POST body onto the actions a caller supplies; no transport or state of its own. */
export function createControl(actions) {
  return async function handle(request) {
    let payload = null
    try { payload = await request.json() } catch {}
    const action = payload?.action
    const run = Object.hasOwn(actions, action) ? actions[action] : undefined
    if (typeof run !== 'function') return reply(400, { ok: false, error: 'UNKNOWN_ACTION' })
    try { return reply(200, { ok: true, data: await run(payload?.input ?? {}) }) }
    catch (error) {
      return reply(400, { ok: false, error: typeof error?.code === 'string' ? error.code : 'FAILED' })
    }
  }
}
