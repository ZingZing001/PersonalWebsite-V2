import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('@/lib/chatClient', () => {
  class ChatError extends Error {
    constructor(message, code) {
      super(message)
      this.code = code
    }
  }
  return { ChatError, streamChat: vi.fn() }
})

import { streamChat, ChatError } from '@/lib/chatClient'
import { AskMe } from '@/pages/AskMe'

const renderPage = () => render(<MemoryRouter><AskMe /></MemoryRouter>)

describe('Ask Me', () => {
  beforeEach(() => {
    sessionStorage.clear()
    streamChat.mockReset()
  })

  test('a starter question streams a reply into the transcript', async () => {
    streamChat.mockImplementation(async (_messages, { onToken }) => {
      onToken('I build ')
      onToken('telemetry APIs.')
    })
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /crash-detection project/ }))

    // The streaming bubble is replaced by the saved message once the stream ends.
    await waitFor(() => expect(screen.getByText('I build telemetry APIs.')).toBeInTheDocument())
    expect(screen.getByText(/What are you building on the crash-detection project/)).toBeInTheDocument()
    expect(streamChat.mock.calls[0][0]).toEqual([{ role: 'user', content: 'What are you building on the crash-detection project?' }])
  })

  test('typing and pressing Enter sends; Shift+Enter does not', async () => {
    streamChat.mockResolvedValue()
    renderPage()
    const box = screen.getByLabelText('Your question')

    fireEvent.change(box, { target: { value: 'Hi' } })
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true })
    expect(streamChat).not.toHaveBeenCalled()

    fireEvent.keyDown(box, { key: 'Enter' })
    expect(streamChat).toHaveBeenCalledTimes(1)
  })

  test('a failure shows as a visible alert, and the question stays', async () => {
    streamChat.mockRejectedValue(new ChatError('The AI is busy right now.', 'rate_limited_upstream'))
    renderPage()
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'Hello?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The AI is busy right now.')
    expect(screen.getByText('Hello?')).toBeInTheDocument()
  })

  test('clearing the conversation returns to the starter questions', async () => {
    streamChat.mockImplementation(async (_m, { onToken }) => onToken('Sure.'))
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /tech stack/ }))
    await screen.findByText('Sure.')

    fireEvent.click(screen.getByRole('button', { name: /Clear/ }))
    expect(screen.queryByText('Sure.')).toBeNull()
    expect(screen.getByRole('list', { name: 'Suggested questions' })).toBeInTheDocument()
  })
})
