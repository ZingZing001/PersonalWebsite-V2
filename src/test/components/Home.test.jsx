import { describe, test, expect, vi } from 'vitest'
import { renderWithProviders, fireEvent, waitFor } from '../test-utils'
import { HeroSection } from '@/components/HeroSection'
import { EVENTS } from '@/data/timeline'
import { WorkSection } from '@/components/WorkSection'
import { ProjectSection } from '@/components/ProjectSection'
import { ToolkitSection } from '@/components/ToolkitSection'
import { ContactSection } from '@/components/ContactSection'
import emailjs from '@emailjs/browser'
import toast from 'react-hot-toast'

vi.mock('@/assets/Profile_Pic.jpg', () => ({ default: 'pfp.jpg' }))
vi.mock('@emailjs/browser', () => ({ default: { send: vi.fn().mockResolvedValue({ status: 200 }) } }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

describe('home page', () => {
  test('hero names him and offers the CV and Ask Me', () => {
    const { getByRole, getAllByText } = renderWithProviders(<HeroSection />)
    expect(getByRole('heading', { level: 1 })).toHaveTextContent('Johnson Zhang')
    expect(getAllByText('Download CV')[0].closest('a')).toHaveAttribute('download')
  })

  test('every trace event deep-links to a work-log entry', () => {
    const { container } = renderWithProviders(<WorkSection />)
    for (const e of EVENTS) expect(container.querySelector(`#${e.id}`)).toBeInTheDocument()
  })

  test('projects and toolkit render', () => {
    const p = renderWithProviders(<ProjectSection />)
    expect(p.container.querySelector('#projects h3')).toBeInTheDocument()
    const t = renderWithProviders(<ToolkitSection />)
    expect(t.container.querySelectorAll('#toolkit dt').length).toBeGreaterThan(0)
  })

  test('contact form sends through EmailJS and confirms', async () => {
    const { getByLabelText, getByRole, findByText } = renderWithProviders(<ContactSection />)
    fireEvent.change(getByLabelText('Name'), { target: { value: 'A' } })
    fireEvent.change(getByLabelText('Email'), { target: { value: 'a@b.co' } })
    fireEvent.change(getByLabelText('Message'), { target: { value: 'Hi' } })
    fireEvent.click(getByRole('button', { name: /send message/i }))
    await waitFor(() => expect(emailjs.send).toHaveBeenCalled())
    expect(await findByText(/message received/i)).toBeInTheDocument()
  })

  test('a failed send keeps the message and says what to do', async () => {
    emailjs.send.mockRejectedValueOnce(new Error('412'))
    const { getByLabelText, getByRole } = renderWithProviders(<ContactSection />)
    fireEvent.change(getByLabelText('Name'), { target: { value: 'A' } })
    fireEvent.change(getByLabelText('Email'), { target: { value: 'a@b.co' } })
    fireEvent.change(getByLabelText('Message'), { target: { value: 'Keep me' } })
    fireEvent.click(getByRole('button', { name: /send message/i }))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(getByLabelText('Message')).toHaveValue('Keep me')
  })

  test('toolkit chips show real logos where one exists', () => {
    const { container } = renderWithProviders(<ToolkitSection />)
    const java = [...container.querySelectorAll('#toolkit li')].find((li) => li.textContent === 'Java')
    expect(java.querySelector('img').getAttribute('src')).toMatch(/icons\/java\.svg$/)
  })
})

