import { describe, test, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import resume from '@/data/resume.json'
import { blogPosts } from '@/data/blogPosts'

// Public copy may only carry publicly known information about EROAD work:
// no internal system names, ops/security details, partner names or internal
// tooling. This fails CI if any of them creeps back into the site or the
// chatbot's knowledge base.
const FORBIDDEN = [
  'CaRa', 'EHUBO', 'RUCHO', 'vehicle-service', 'HAProxy', 'Chef cookbook', 'Opsgenie',
  'Sensu', 'KMS key', 'SRE review', 'BP Fuel', 'Paymark', 'GTAX-', 'Kubernetes-ready', '10,000+ records',
]
const hits = (text) => FORBIDDEN.filter((w) => text.includes(w))

describe('public wording', () => {
  test('the CV shown on the site', () => {
    expect(hits(JSON.stringify(resume))).toEqual([])
  })

  test('the newest blog posts (written to the public-wording rules)', () => {
    const recent = blogPosts.filter((p) => p.date >= '2026-11-01')
    expect(recent.length).toBeGreaterThan(0)
    for (const p of recent) expect(hits(JSON.stringify(p))).toEqual([])
  })

  test('site components', () => {
    for (const f of readdirSync('src/components')) {
      expect(hits(readFileSync(`src/components/${f}`, 'utf8'))).toEqual([])
    }
  })

  test("the chatbot's knowledge base", () => {
    const kb = JSON.parse(readFileSync('worker/knowledge-base.json', 'utf8'))
    const text = kb.chunks.map((c) => c.text).join('\n')
    expect(hits(text)).toEqual([])
  })

  test('no phone number is published', () => {
    expect(resume.basics.phone).toBeUndefined()
    expect(JSON.stringify(resume)).not.toMatch(/\+64\s?2\d/)
  })
})
