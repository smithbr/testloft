import matter from 'gray-matter'

export interface ParsedTestCase {
  data: Record<string, unknown>
  content: string
}

export function parseFrontmatter(raw: string): ParsedTestCase {
  const { data, content } = matter(raw)
  return { data, content: content.trim() }
}

export function serializeFrontmatter(data: Record<string, unknown>, body: string): string {
  return matter.stringify(body, data)
}
