import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { EVENTS, NOW_X, eventKey } from '@/data/timeline'
import { blogPosts, getSortedPosts, getPostBySlug, getLatestPosts } from '@/data/blogPosts'
import { iconFor } from '@/data/skillIcons'
import resume from '@/data/resume.json'

describe('timeline events', () => {
  test('every event sits on the time axis, before the live end', () => {
    for (const e of EVENTS) {
      expect(e.x).toBeGreaterThanOrEqual(0)
      expect(e.x).toBeLessThan(NOW_X)
    }
  })

  test('event keys are unique even when promotions share a role id', () => {
    const keys = EVENTS.map(eventKey)
    expect(new Set(keys).size).toBe(keys.length)
  })

  test('exactly one event is live, and labels read "Occupation, Company"', () => {
    expect(EVENTS.filter((e) => e.live)).toHaveLength(1)
    for (const e of EVENTS.filter((e) => !e.minor)) expect(e.label).toMatch(/^[^,]+, .+$/)
  })

  test('promotions come after the role they belong to', () => {
    for (const e of EVENTS.filter((e) => e.minor)) {
      const role = EVENTS.find((r) => r.id === e.id && !r.minor)
      expect(e.x).toBeGreaterThan(role.x)
    }
  })
})

describe('blog helpers', () => {
  test('posts sort newest first', () => {
    const dates = getSortedPosts().map((p) => new Date(p.date).getTime())
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  test('slugs are unique and look up the right post', () => {
    const slugs = blogPosts.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(getPostBySlug(slug).slug).toBe(slug)
    expect(getPostBySlug('no-such-post')).toBeUndefined()
  })

  test('latest posts respects the count', () => {
    expect(getLatestPosts(4)).toHaveLength(4)
    expect(getLatestPosts(4)[0]).toEqual(getSortedPosts()[0])
  })

  test('every post has the fields the pages render', () => {
    for (const p of blogPosts) {
      expect(p.title && p.excerpt && p.content && p.readTime).toBeTruthy()
      expect(Number.isNaN(new Date(p.date).getTime())).toBe(false)
      expect(Array.isArray(p.tags) && p.tags.length).toBeTruthy()
    }
  })
})

describe('skill icons', () => {
  test.each([
    ['Java', 'java'],
    ['Node.js / Express', 'nodejs-icon'],
    ['AWS (EC2, RDS, Kinesis, NLB, CloudFormation, CloudWatch)', 'aws'],
    ['Test automation (Vitest, Jest)', 'vitest'],
    ['Dynamics 365', null],
    ['JavaScript', 'javascript'],
  ])('%s → %s', (keyword, icon) => {
    expect(iconFor(keyword)).toBe(icon)
  })

  test('every icon the CV keywords resolve to exists on disk', () => {
    const keywords = resume.sections.skills.items.flatMap((s) => s.keywords)
    for (const icon of keywords.map(iconFor).filter(Boolean)) {
      expect(() => readFileSync(`public/icons/${icon}.svg`)).not.toThrow()
    }
  })
})

describe('theme tokens', () => {
  test('light and dark themes define the same colour tokens', () => {
    const css = readFileSync('src/index.css', 'utf8')
    const block = (sel) => css.slice(css.indexOf(`${sel} {`), css.indexOf('}', css.indexOf(`${sel} {`)))
    const tokens = (b) => [...b.matchAll(/--([a-z-]+):/g)].map((m) => m[1]).sort()
    const light = tokens(block(':root'))
    expect(light).toEqual(expect.arrayContaining(['background', 'foreground', 'primary', 'live', 'grid']))
    expect(tokens(block('.dark'))).toEqual(light)
  })
})
