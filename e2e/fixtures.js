import { test as base, expect } from '@playwright/test'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
}

// Fake the two external services the site talks to. Tests can swap the reply.
export const test = base.extend({
  chatReply: [{ status: 200, events: [{ type: 'text', text: 'I build telemetry APIs at EROAD.' }, { type: 'done' }] }, { option: true }],
  emailStatus: [200, { option: true }],

  page: async ({ page, chatReply, emailStatus }, use) => {
    await page.route('https://chat.e2e.test/chat', (route) => {
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS })
      if (chatReply.status !== 200) {
        return route.fulfill({ status: chatReply.status, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(chatReply.body) })
      }
      const body = chatReply.events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join('')
      return route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'text/event-stream' }, body })
    })
    await page.route('https://api.emailjs.com/**', (route) =>
      route.request().method() === 'OPTIONS'
        ? route.fulfill({ status: 204, headers: CORS })
        : route.fulfill({ status: emailStatus, headers: CORS, body: emailStatus === 200 ? 'OK' : 'Gmail_API: Invalid grant' }),
    )
    await use(page)
  },
})

export { expect }

// The page never scrolls sideways (the bug a long unbroken line once caused).
export const expectNoHorizontalScroll = async (page) => {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth, 'page is wider than the screen').toBeLessThanOrEqual(clientWidth)
}
