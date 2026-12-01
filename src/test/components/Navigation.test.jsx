import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { ThemeToggle } from '@/components/ThemeToggle'

const at = (path, ui) => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>)

describe('Navbar', () => {
  test('the phone menu opens and closes, and says its state', () => {
    at('/', <Navbar />)
    const button = screen.getByRole('button', { name: 'Open menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('mobile-menu')).toBeNull()

    fireEvent.click(button)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById('mobile-menu')).toBeInTheDocument()
  })

  test('marks the current route as the active page', () => {
    at('/blog', <Navbar />)
    const writing = screen.getAllByRole('link', { name: 'Writing' })[0]
    expect(writing).toHaveAttribute('aria-current', 'page')
  })

  test('offers a skip link to the main content', () => {
    at('/', <Navbar />)
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
  })
})

describe('Navbar section tracking on the home page', () => {
  // The shared setup defines IntersectionObserver as writable but not
  // configurable, so swap it by assignment and put it back afterwards.
  let fire
  const original = window.IntersectionObserver
  beforeEach(() => {
    window.IntersectionObserver = class {
      constructor(cb) { fire = (id, isIntersecting) => cb([{ target: document.getElementById(id), isIntersecting }]) }
      observe() {}
      disconnect() {}
    }
  })
  afterEach(() => { window.IntersectionObserver = original })

  const home = () =>
    at('/', (
      <>
        <Navbar />
        {['work', 'projects', 'toolkit', 'writing', 'contact'].map((id) => <section key={id} id={id} />)}
      </>
    ))
  const current = () => document.querySelector('header nav [aria-current]')?.textContent ?? null

  test('the section crossing the middle of the screen becomes the current location', () => {
    home()
    expect(current()).toBeNull()
    act(() => fire('projects', true))
    expect(current()).toBe('Projects')
    expect(screen.getAllByRole('link', { name: 'Projects' })[0]).toHaveAttribute('aria-current', 'location')
  })

  test('moving on hands the underline to the next section', () => {
    home()
    act(() => fire('work', true))
    act(() => { fire('work', false); fire('writing', true) })
    expect(current()).toBe('Writing')
  })

  test('a section with no nav item (toolkit) leaves nothing current', () => {
    home()
    act(() => fire('projects', true))
    act(() => fire('projects', false))
    expect(current()).toBeNull()
  })
})

describe('ThemeToggle', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark')
    localStorage.setItem.mockClear()
  })

  test('switches to dark, remembers it, and announces the state', () => {
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Switch to dark theme' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(button)
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('starts from whatever theme the page already has', () => {
    document.documentElement.classList.add('dark')
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })
})
