import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PriceTag } from './PriceTag'

describe('PriceTag', () => {
  it('shows naira, commas and the period', () => {
    render(<PriceTag price={800000} period="night" />)
    expect(screen.getByText('₦800,000')).toBeInTheDocument()
    expect(screen.getByText('/ night')).toBeInTheDocument()
  })
  it('hides the period for sales', () => {
    render(<PriceTag price={5000000} period={null} />)
    expect(screen.queryByText(/\//)).toBeNull()
  })
})
