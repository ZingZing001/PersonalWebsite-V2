// @vitest-environment node
// Integration: the real Worker request handler, with Cloudflare bindings and
// the upstream APIs (OpenRouter, Voyage) faked at the fetch boundary.
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import worker from '../../../worker/src/index.ts'

const ORIGIN = 'https://zingzing001.github.io'
const LISTED = ['a:free', 'b:free', 'c:free', 'google/gemma-4-26b-a4b-it:free']

const kv = () => {
  const store = new Map()
  return { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v), store }
}

const makeEnv = () => ({
  OPENROUTER_API_KEY: 'or-test',
  VOYAGE_API_KEY: 'vo-test',
  ALLOWED_ORIGINS: ORIGIN,
  OPENROUTER_MODEL: 'a:free,b:free,retired:free',
  RATE_LIMIT: kv(),
})

const ctx = () => {
  const pending = []
  return { waitUntil: (p) => pending.push(p), flush: () => Promise.all(pending) }
}

const chat = (body, { origin = ORIGIN, method = 'POST', ip = '203.0.113.7' } = {}) =>
  new Request('https://ask-johnson.example/chat', {
    method,
    headers: { 'Content-Type': 'application/json', ...(origin && { Origin: origin }), 'CF-Connecting-IP': ip },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  })

const ask = (text = 'What do you do at EROAD?') => ({ messages: [{ role: 'user', content: text }] })

// Upstream fakes. `chatReply` decides what the streaming chat call returns.
let chatReply
let chatCalls
const upstream = vi.fn(async (url, init = {}) => {
  const u = String(url)
  if (u.endsWith('/api/v1/models')) return Response.json({ data: LISTED.map((id) => ({ id })) })
  if (u.includes('voyageai.com')) return Response.json({ data: [{ embedding: Array(1024).fill(0.01) }] })
  if (u.includes('openrouter.ai/api/v1/chat/completions')) {
    const body = JSON.parse(init.body)
    if (!body.stream) return Response.json({ choices: [{ message: { content: 'Experience & roles' } }] })
    chatCalls.push(body)
    return chatReply(body)
  }
  throw new Error(`unexpected fetch ${u}`)
})

const sse = (...deltas) =>
  new Response(
    deltas.map((d) => `data: ${JSON.stringify({ choices: [{ delta: { content: d } }] })}\n\n`).join('') + 'data: [DONE]\n\n',
    { headers: { 'Content-Type': 'text/event-stream' } },
  )

const readEvents = async (res) =>
  (await res.text())
    .split('\n')
    .filter((l) => l.startsWith('data: '))
    .map((l) => JSON.parse(l.slice(6)))

describe('worker /chat', () => {
  beforeEach(() => {
    chatCalls = []
    chatReply = () => sse('Hi, ', 'I build telemetry APIs.')
    vi.stubGlobal('fetch', upstream)
  })
  afterEach(() => vi.unstubAllGlobals())

  test('answers a question as a stream of text events, with CORS for the site', async () => {
    const c = ctx()
    const res = await worker.fetch(chat(ask()), makeEnv(), c)
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('text/event-stream')
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
    const events = await readEvents(res)
    expect(events.filter((e) => e.type === 'text').map((e) => e.text).join('')).toBe('Hi, I build telemetry APIs.')
    expect(events.at(-1)).toEqual({ type: 'done' })
    await c.flush()
  })

  test('grounds the reply in retrieved CV/blog context', async () => {
    await worker.fetch(chat(ask()), makeEnv(), ctx())
    expect(chatCalls[0].messages[0].role).toBe('system')
    expect(chatCalls[0].messages[0].content).toMatch(/CONTEXT \(excerpts retrieved for this turn\)/)
    expect(chatCalls[0].messages[0].content).toMatch(/\[1\] Source:/)
  })

  test('drops retired free models before calling OpenRouter', async () => {
    await worker.fetch(chat(ask()), makeEnv(), ctx())
    expect(chatCalls[0].models).toEqual(['a:free', 'b:free'])
  })

  test('falls back to the second batch, then reports "busy" when every model is rate-limited', async () => {
    chatReply = () => new Response('{"error":{"message":"rate limited"}}', { status: 429 })
    const res = await worker.fetch(chat(ask()), makeEnv(), ctx())
    expect(chatCalls.length).toBe(2)
    expect(res.status).toBe(503)
    expect(await res.json()).toMatchObject({ error: 'rate_limited_upstream' })
  })

  test('still answers (without context) if embeddings are down', async () => {
    const env = makeEnv()
    const voyageDown = vi.fn(async (url, init) =>
      String(url).includes('voyageai.com') ? new Response('{"detail":"Provided API key is invalid."}', { status: 401 }) : upstream(url, init),
    )
    vi.stubGlobal('fetch', voyageDown)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await worker.fetch(chat(ask()), env, ctx())
    expect(res.status).toBe(200)
    expect(chatCalls[0].messages[0].content).toMatch(/no relevant excerpts found/)
  })

  test.each([
    ['no Origin header', chat(ask(), { origin: null }), 403, 'origin_not_allowed'],
    ['an unknown origin', chat(ask(), { origin: 'https://evil.example' }), 403, 'origin_not_allowed'],
    ['a GET', chat(null, { method: 'GET' }), 405, 'method_not_allowed'],
    ['invalid JSON', chat('{nope'), 400, 'invalid_json'],
    ['no messages', chat({ messages: [] }), 400, 'invalid_messages'],
    ['a bad role', chat({ messages: [{ role: 'system', content: 'x' }] }), 400, 'invalid_messages'],
    ['an oversized message', chat({ messages: [{ role: 'user', content: 'x'.repeat(4001) }] }), 400, 'invalid_messages'],
  ])('rejects %s', async (_name, req, status, error) => {
    const res = await worker.fetch(req, makeEnv(), ctx())
    expect(res.status).toBe(status)
    expect(await res.json()).toMatchObject({ error })
    expect(chatCalls).toHaveLength(0)
  })

  test('answers CORS preflight for the site origin', async () => {
    const res = await worker.fetch(chat(null, { method: 'OPTIONS' }), makeEnv(), ctx())
    expect(res.status).toBe(204)
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
  })

  test('rate-limits one visitor after 20 questions in the window', async () => {
    const env = makeEnv()
    for (let i = 0; i < 20; i++) expect((await worker.fetch(chat(ask()), env, ctx())).status).toBe(200)
    const res = await worker.fetch(chat(ask()), env, ctx())
    expect(res.status).toBe(429)
    // A different visitor is unaffected.
    expect((await worker.fetch(chat(ask(), { ip: '198.51.100.9' }), env, ctx())).status).toBe(200)
  })

  test('the admin stats endpoint needs the token', async () => {
    const req = new Request('https://ask-johnson.example/admin/stats', { headers: { Origin: ORIGIN } })
    const res = await worker.fetch(req, { ...makeEnv(), ADMIN_TOKEN: 'secret' }, ctx())
    expect(res.status).toBe(401)
  })
})
