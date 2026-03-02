import { describe, it, expect } from 'vitest'
import { toSlug } from '../utils/slug'

describe('toSlug', () => {
  it('converts spaces to hyphens and lowercases', () => {
    expect(toSlug('Hello World')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(toSlug('My Test Suite!')).toBe('my-test-suite')
  })

  it('passes through already-slugged strings', () => {
    expect(toSlug('already-slugged')).toBe('already-slugged')
  })

  it('trims leading and trailing spaces without producing edge hyphens', () => {
    const result = toSlug('  spaces  ')
    expect(result).not.toMatch(/^-/)
    expect(result).not.toMatch(/-$/)
    expect(result).toBe('spaces')
  })

  it('handles empty string without throwing', () => {
    expect(() => toSlug('')).not.toThrow()
  })
})
