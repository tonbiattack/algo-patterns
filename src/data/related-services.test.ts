import { describe, expect, it } from 'vitest'
import { RELATED_SERVICES } from './related-services'

describe('related services', () => {
  it('lists only public https links with a description', () => {
    expect(RELATED_SERVICES.length).toBeGreaterThanOrEqual(3)
    const urls = new Set<string>()
    for (const service of RELATED_SERVICES) {
      expect(service.url.startsWith('https://')).toBe(true)
      expect(service.url.endsWith('/')).toBe(true)
      expect(urls.has(service.url)).toBe(false)
      urls.add(service.url)
      expect(service.name.length).toBeGreaterThan(0)
      expect(service.summary.length).toBeGreaterThan(15)
      expect(service.link.length).toBeGreaterThan(15)
    }
  })
})
