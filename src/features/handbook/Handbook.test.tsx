// @vitest-environment jsdom
import { it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Handbook } from './Handbook'
it('finds a command in article text and opens the reference', () => {
  render(<Handbook entry="" notes="" save={vi.fn()} />)
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '  CHMOD ' } })
  expect(screen.queryByText('Paths & navigation')).toBeNull()
  fireEvent.click(screen.getByText('Users & permissions'))
  expect(screen.getByRole('article').textContent).toContain('chmod 640')
})
