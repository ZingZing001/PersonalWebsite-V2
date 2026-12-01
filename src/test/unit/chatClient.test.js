// @vitest-environment node
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'

const sse = (...events) =>
  new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(''), {
    headers: { 'Content-Type': 'text/event-stream' },
  })

// chatClient reads VITE_CHAT_API_URL when it loads, so load it per test.
const load = async (url = 'https://chat.test/chat') => {
  vi.resetModules()
  vi.stubEnv('VITE_CHAT_API_URL', url)
  return import('@/lib/chatClient')
}

describe('streamChat', () => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn()))
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  test('streams text tokens until "done"', async () => {
    fetch.mockResolvedValue(sse({ type: 'text', text: 'Hel' }, { type: 'text', text: 'lo' }, { type: 'done' }, { type: 'text', text: 'ignored' }))
    const { streamChat } = await load()
    const tokens = []
    await streamChat([{ role: 'user', content: 'hi' }], { onToken: (t) => tokens.push(t) })
    expect(tokens.join('')).toBe('Hello')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ messages: [{ role: 'user', content: 'hi' }] })
  })

  test('ignores keepalives and malformed lines', async () => {
    fetch.mockResolvedValue(new Response(': keepalive\n\ndata: not-json\n\ndata: {"type":"text","text":"ok"}\n\n'))
    const { streamChat } = await load()
    const tokens = []
    await streamChat([], { onToken: (t) => tokens.push(t) })
    expect(tokens).toEqual(['ok'])
  })

  test('a stream error event becomes a ChatError', async () => {
    fetch.mockResolvedValue(sse({ type: 'error', message: 'boom' }))
    const { streamChat, ChatError } = await load()
    await expect(streamChat([])).rejects.toBeInstanceOf(ChatError)
  })

  test.each([
    [429, {}, 'rate_limited', /too quickly/],
    [503, { error: 'rate_limited_upstream', retryAfterSeconds: 30 }, 'rate_limited_upstream', /about 30s/],
    [502, { error: 'upstream_failure' }, 'http_error', /502: upstream_failure/],
  ])('HTTP %i maps to a friendly %s error', async (status, body, code, message) => {
    fetch.mockResolvedValue(new Response(JSON.stringify(body), { status }))
    const { streamChat } = await load()
    await expect(streamChat([])).rejects.toMatchObject({ code, message: expect.stringMatching(message) })
  })

  test('refuses to run without a configured endpoint', async () => {
    const { streamChat } = await load('')
    await expect(streamChat([])).rejects.toMatchObject({ code: 'not_configured' })
    expect(fetch).not.toHaveBeenCalled()
  })
})
