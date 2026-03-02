import { describe, it, expect } from 'vitest'
import { parseFrontmatter, serializeFrontmatter } from '../utils/markdown'

describe('parseFrontmatter', () => {
  it('extracts all YAML fields from valid frontmatter', () => {
    const raw = `---
title: My Test
status: active
priority: high
---
Body content here`
    const { data, content } = parseFrontmatter(raw)
    expect(data.title).toBe('My Test')
    expect(data.status).toBe('active')
    expect(data.priority).toBe('high')
    expect(content).toBe('Body content here')
  })

  it('returns empty data and the raw string as content when no frontmatter', () => {
    const raw = 'Just plain content'
    const { data, content } = parseFrontmatter(raw)
    expect(data).toEqual({})
    expect(content).toBe('Just plain content')
  })
})

describe('serializeFrontmatter', () => {
  it('produces ---\\n...\\n---\\nbody format', () => {
    const result = serializeFrontmatter({ title: 'Test' }, 'body text')
    expect(result).toMatch(/^---\n/)
    expect(result).toContain('title: Test')
    expect(result).toContain('body text')
  })

  it('round-trips data through serialize then parse', () => {
    const data = { title: 'RT Test', status: 'active', tags: ['a', 'b'] }
    const body = 'Round-trip body'
    const serialized = serializeFrontmatter(data, body)
    const { data: parsed, content } = parseFrontmatter(serialized)
    expect(parsed.title).toBe(data.title)
    expect(parsed.status).toBe(data.status)
    expect(parsed.tags).toEqual(data.tags)
    expect(content).toBe(body)
  })
})
