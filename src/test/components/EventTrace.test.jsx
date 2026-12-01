import { describe, test, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { EventTrace } from '@/components/EventTrace'
import { EVENTS } from '@/data/timeline'

describe('EventTrace', () => {
  test('pausing stops the live recording and says so', () => {
    const { container } = render(<EventTrace />)
    const button = screen.getByRole('button', { name: /pause the trace animation/i })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('[data-paused]')).toBeInTheDocument()

    fireEvent.click(button)
    expect(container.querySelector('[data-paused]')).toBeNull()
  })

  test('hovering an event replays its spike, leaving clears it', () => {
    const { container } = render(<EventTrace />)
    const label = screen.getAllByRole('link', { name: /Graduate Software Engineer, EROAD/ })[0]
    expect(container.querySelector('.spike-hover')).toBeNull()

    fireEvent.mouseEnter(label)
    expect(container.querySelector('.spike-hover')).toBeInTheDocument()
    fireEvent.mouseLeave(label)
    expect(container.querySelector('.spike-hover')).toBeNull()
  })

  test('every event links into the work log, with its employer logo', () => {
    render(<EventTrace />)
    const lists = screen.getAllByRole('list', { name: 'Career events' })
    for (const list of lists) {
      for (const link of within(list).getAllByRole('link')) {
        expect(link.getAttribute('href')).toMatch(/^#[a-z-]+$/)
        expect(within(link).getByRole('img')).toHaveAttribute('alt')
      }
    }
    // The phone list carries every event, promotions included.
    expect(within(lists[1]).getAllByRole('listitem')).toHaveLength(EVENTS.length)
  })

  test('the teaching-assistant steps read as a lane from the hire to the role ending', () => {
    render(<EventTrace />)
    const lane = screen.getByRole('list', { name: /Graduate Teaching Assistant steps/ })
    const steps = within(lane).getAllByRole('link').map((a) => a.getAttribute('title'))
    expect(steps).toEqual([
      'Graduate Teaching Assistant, Step I (hired 2024)',
      'Graduate Teaching Assistant, Step II (2025)',
      'Graduate Teaching Assistant, Step III (2026, ended Nov 2026)',
    ])
  })
})
