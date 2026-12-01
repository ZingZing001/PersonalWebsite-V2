import { describe, test, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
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
