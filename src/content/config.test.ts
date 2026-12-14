import { describe, it, expect, vi } from 'vitest'

vi.mock('astro:content', async () => {
  const { z } = await import('astro/zod')

  return { z, defineCollection: (definition: unknown) => definition }
})

const { collections } = await import('./config.ts')

const caseStudiesSchema = (collections['case-studies'] as any).schema

const fixtureStudy = (overrides: Record<string, unknown> = {}) => ({
  slug: 'fixture-one',
  title: 'Fixture study one',
  summary: 'Fixture summary.',
  context: 'Fixture context.',
  approach: ['Fixture approach.'],
  ...overrides,
})

describe('Testing the case-studies collection schema', () => {
  describe('Given a study with only the required fields', () => {
    it('Then the defaults should be applied', () => {
      const result = caseStudiesSchema.parse({ caseStudies: [fixtureStudy()] })
      const [study] = result.caseStudies

      expect(study.featured).toBe(false)
      expect(study.active).toBe(true)
      expect(study.decisions).toEqual([])
      expect(study.technologies).toEqual([])
    })
  })

  describe('Given an empty list', () => {
    it('Then it should be valid', () => {
      const result = caseStudiesSchema.safeParse({ caseStudies: [] })

      expect(result.success).toBe(true)
    })
  })

  describe('Given a study missing a required field', () => {
    it.each(['slug', 'title', 'summary', 'context', 'approach'])(
      'Then a missing %s should be rejected',
      (field) => {
        const study: Record<string, unknown> = fixtureStudy()

        delete study[field]

        expect(
          caseStudiesSchema.safeParse({ caseStudies: [study] }).success,
        ).toBe(false)
      },
    )
  })

  describe('Given a slug that is not safe to use in a URL', () => {
    const unsafeSlugs = [
      'Has Space', 'has#hash', 'UPPER', 'double--hyphen', '-leading', '',
    ]

    it.each(unsafeSlugs)(
      'Then "%s" should be rejected',
      (slug) => {
        expect(
          caseStudiesSchema.safeParse({ caseStudies: [fixtureStudy({ slug })] })
            .success,
        ).toBe(false)
      },
    )
  })

  describe('Given two studies that share a slug', () => {
    it('Then the duplicate should be rejected', () => {
      const result = caseStudiesSchema.safeParse({
        caseStudies: [fixtureStudy(), fixtureStudy({ title: 'Other' })],
      })

      expect(result.success).toBe(false)
    })
  })
})
