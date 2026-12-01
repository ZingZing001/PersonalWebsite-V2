import { describe, test, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Blog } from '@/pages/Blog'
import { BlogPost } from '@/pages/BlogPost'
import { blogPosts, getSortedPosts } from '@/data/blogPosts'

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </MemoryRouter>,
  )

const rows = () => document.querySelectorAll('#posts > li')

describe('Blog index', () => {
  test('lists every post, newest first, eight to a page', () => {
    renderAt('/blog')
    expect(screen.getByText(`${blogPosts.length} posts`)).toBeInTheDocument()
    expect(rows()).toHaveLength(Math.min(8, blogPosts.length))
    expect(rows()[0]).toHaveTextContent(getSortedPosts()[0].title)
  })

  test('pages through older posts', () => {
    renderAt('/blog')
    expect(screen.getByRole('button', { name: /Newer/ })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /Older/ }))
    expect(screen.getByText(/Page 2 of/)).toBeInTheDocument()
    expect(rows()).toHaveLength(blogPosts.length - 8)
  })

  test('search filters by title, excerpt or tag, and can be cleared', () => {
    renderAt('/blog')
    const search = screen.getByLabelText('Search posts')

    fireEvent.change(search, { target: { value: 'hackathon' } })
    expect(screen.getByText(/matching “hackathon”/)).toBeInTheDocument()
    expect(rows().length).toBeGreaterThan(0)
    expect(rows().length).toBeLessThan(blogPosts.length)

    fireEvent.change(search, { target: { value: 'zzzz-nothing' } })
    expect(screen.getByRole('heading', { name: /No posts match/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(rows()).toHaveLength(Math.min(8, blogPosts.length))
  })
})

describe('Blog post', () => {
  test('renders the post and suggests more writing', () => {
    const post = getSortedPosts()[0]
    renderAt(`/blog/${post.slug}`)
    expect(screen.getByRole('heading', { level: 1, name: post.title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'More writing' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All writing' })).toHaveAttribute('href', '/blog')
  })

  test('an unknown slug sends the reader back to the index', () => {
    renderAt('/blog/no-such-post')
    expect(screen.getByRole('heading', { level: 1, name: 'Writing' })).toBeInTheDocument()
  })
})
