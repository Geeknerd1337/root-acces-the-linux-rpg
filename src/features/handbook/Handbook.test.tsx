// @vitest-environment jsdom
import { it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Handbook } from './Handbook'
it('finds a command in article text and opens the reference', () => {
  render(
    <Handbook
      entry=""
      notes=""
      bookmarks={[]}
      mark={vi.fn()}
      visit={vi.fn()}
      close={vi.fn()}
      save={vi.fn()}
    />,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Open handbook' }))
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '  CHMOD ' } })
  expect(screen.queryByRole('button', { name: 'Paths & navigation' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Users & permissions' }))
  expect(screen.getByRole('article').textContent).toContain('chmod 640')
})
