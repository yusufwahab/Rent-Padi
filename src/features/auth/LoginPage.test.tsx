import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Providers, makeQueryClient } from '@/app/providers'
import LoginPage from './LoginPage'

function setup() {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '/home', element: <p>Home page</p> },
    ],
    { initialEntries: ['/login'] },
  )
  render(
    <Providers queryClient={makeQueryClient()}>
      <RouterProvider router={router} />
    </Providers>,
  )
}

describe('LoginPage', () => {
  it('validates empty fields', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Enter your email')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
  })

  it('shows a generic error on wrong password and marks the field invalid', async () => {
    setup()
    await userEvent.type(screen.getByLabelText('E-mail'), 'renter@rentpadi.test')
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass1')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
  })

  it('signs in with the demo password and goes home', async () => {
    setup()
    await userEvent.type(screen.getByLabelText('E-mail'), 'renter@rentpadi.test')
    await userEvent.type(screen.getByLabelText('Password'), 'demo1234')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })
})
