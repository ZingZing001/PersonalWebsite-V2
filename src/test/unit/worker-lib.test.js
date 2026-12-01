// @vitest-environment node
import { describe, test, expect } from 'vitest'
import { topK, formatContext } from '../../../worker/src/rag.ts'
import { detectLanguage, languageInstruction, languageLabel } from '../../../worker/src/lang.ts'
import { modelBody } from '../../../worker/src/index.ts'

const kb = {
  model: 'test',
  dimensions: 2,
  generatedAt: '',
  chunks: [
    { id: 'a', source: 'CV', title: 'Java', text: 'java', embedding: [1, 0] },
    { id: 'b', source: 'Blog', title: 'Gym', text: 'lifting', embedding: [0, 1] },
    { id: 'c', source: 'CV', title: 'Mixed', text: 'both', embedding: [0.7, 0.7] },
  ],
}

describe('RAG retrieval', () => {
  test('ranks chunks by cosine similarity', () => {
    expect(topK([1, 0], kb, 2).map((c) => c.id)).toEqual(['a', 'c'])
    expect(topK([0, 1], kb, 1).map((c) => c.id)).toEqual(['b'])
  })

  test('a zero vector does not divide by zero', () => {
    expect(topK([0, 0], kb, 3)).toHaveLength(3)
  })

  test('formats numbered, sourced excerpts, or says there are none', () => {
    expect(formatContext(topK([1, 0], kb, 1))).toBe('[1] Source: CV — "Java"\njava')
    expect(formatContext([])).toBe('(no relevant excerpts found)')
  })
})

describe('reply language guardrail', () => {
  test.each([
    ['你好，你在做什么项目？', 'Chinese'],
    ['こんにちは', 'Japanese'],
    ['안녕하세요', 'Korean'],
    ['Привет', 'Russian'],
    ['Hello there', null],
    ['', null],
  ])('%s → %s', (text, lang) => {
    expect(detectLanguage(text)).toBe(lang)
  })

  test('instruction names the language when the script is clear', () => {
    expect(languageInstruction('你好')).toMatch(/written in Chinese/)
    expect(languageInstruction('Hi')).toMatch(/same language as the user/)
    expect(languageLabel('Hi')).toBe('latin')
  })
})

describe('OpenRouter request body', () => {
  test('one model is sent as "model", several as a fallback "models" list', () => {
    expect(modelBody(['a'])).toEqual({ model: 'a' })
    expect(modelBody(['a', 'b'])).toEqual({ models: ['a', 'b'] })
  })
})
