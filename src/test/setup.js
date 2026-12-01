import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Browser shims, only for DOM (jsdom) test files; node-environment tests skip them.
if (typeof window !== 'undefined') {

  // Mock matchMedia for dark mode testing
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  // Mock localStorage
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  }
  Object.defineProperty(window, 'localStorage', { value: localStorageMock })

  // Mock scrollIntoView
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.scrollTo = vi.fn()

  // Mock IntersectionObserver
  class IntersectionObserverMock {
    constructor(callback) {
      this.callback = callback
    }
    observe() { return null }
    unobserve() { return null }
    disconnect() { return null }
  }
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: IntersectionObserverMock,
  })
}
