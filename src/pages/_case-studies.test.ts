import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '../tests/utils.ts'
import Component from './case-studies.astro'
import { getEntry } from 'astro:content'

vi.mock('astro:content', () => ({
  getEntry: vi.fn()
}))

const mockPersonal = {
  data: {
    name: 'Fixture Person',
    title: 'Fixture Title',
    description: 'Fixture description.',
    socials: []
  }
}

const buildFixtureStudy = (overrides: Record<string, unknown> = {}) => ({
  slug: 'fixture-one',
  title: 'Fixture study one',
  summary: 'Fixture summary one.',
  context: 'Fixture context one.',
  approach: ['Fixture approach step'],
  decisions: ['Fixture decision'],
  outcome: 'Fixture outcome one.',
  technologies: ['Fixture tech one', 'Fixture tech two'],
  featured: true,
  active: true,
  ...overrides
})

const mockCaseStudyEntries = (caseStudies: unknown[]) => {
  vi.mocked(getEntry).mockImplementation(async (collection: string) => {
    if (collection === 'personal') {
      return mockPersonal as any
    }
    if (collection === 'case-studies') {
      return { data: { caseStudies } } as any
    }

    return undefined as any
  })
}

const renderPage = async () => {
  const { container } = await render(Component)

  return container
}

describe('Testing <CaseStudiesPage /> — The case studies page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Given an active study and an inactive study', () => {
    beforeEach(() => {
      mockCaseStudyEntries([
        buildFixtureStudy({ slug: 'fixture-one', title: 'Fixture study one' }),
        buildFixtureStudy({
          slug: 'fixture-hidden',
          title: 'Fixture hidden study',
          active: false
        })
      ])
    })

    describe('When the case studies page is rendered', () => {
      it('Then it should render the page heading', async () => {
        const container = await renderPage()
        const heading = container.querySelector('h1.page-title')

        expect(heading?.textContent?.trim()).toBe('Case Studies')
      })

      it('Then it should render an article with the study id', async () => {
        const container = await renderPage()
        const article = container.querySelector(
          'article.case-study#fixture-one'
        )

        expect(article).not.toBeNull()
        expect(
          article?.querySelector('h2.case-study-heading')?.textContent?.trim()
        ).toBe('Fixture study one')
      })

      it('And it should not render the inactive study', async () => {
        const container = await renderPage()

        expect(container.querySelector('#fixture-hidden')).toBeNull()
        expect(container.textContent).not.toContain('Fixture hidden study')
      })

      it('And it should render the context paragraph', async () => {
        const container = await renderPage()

        expect(
          container.querySelector('.case-study p.case-study-context')
            ?.textContent?.trim()
        ).toBe('Fixture context one.')
      })

      it('And it should render the approach list items', async () => {
        const container = await renderPage()
        const items = container.querySelectorAll(
          'ul.case-study-approach li'
        )

        expect(items.length).toBe(1)
        expect(items[0].textContent?.trim()).toBe('Fixture approach step')
      })

      it('And it should render the decisions list items', async () => {
        const container = await renderPage()
        const items = container.querySelectorAll(
          'ul.case-study-decisions li'
        )

        expect(items.length).toBe(1)
        expect(items[0].textContent?.trim()).toBe('Fixture decision')
      })

      it('And it should render the outcome paragraph', async () => {
        const container = await renderPage()

        expect(
          container.querySelector('p.case-study-outcome')?.textContent?.trim()
        ).toBe('Fixture outcome one.')
      })

      it('And it should render a tag pill for each technology', async () => {
        const container = await renderPage()
        const tags = container.querySelectorAll('span.case-study-tag')

        expect(Array.from(tags).map((tag) => tag.textContent?.trim())).toEqual([
          'Fixture tech one',
          'Fixture tech two'
        ])
      })

      it('And it should render a back link using BASE_URL', async () => {
        const container = await renderPage()
        const backLink = container.querySelector('a.case-studies-back')

        expect(backLink?.textContent?.trim()).toBe('Back to home')
        expect(backLink?.getAttribute('href')).toBe(import.meta.env.BASE_URL)
      })
    })
  })

  describe('Given a study that is featured and one that is not', () => {
    beforeEach(() => {
      mockCaseStudyEntries([
        buildFixtureStudy({ slug: 'fixture-featured', featured: true }),
        buildFixtureStudy({
          slug: 'fixture-not-featured',
          title: 'Fixture not featured',
          featured: false
        })
      ])
    })

    describe('When the case studies page is rendered', () => {
      it('Then it should render both studies, featured or not', async () => {
        const container = await renderPage()

        expect(container.querySelector('#fixture-featured')).not.toBeNull()
        expect(container.querySelector('#fixture-not-featured')).not.toBeNull()
        expect(container.querySelectorAll('article.case-study').length).toBe(2)
      })
    })
  })

  describe('Given a study with no decisions, outcome or technologies', () => {
    beforeEach(() => {
      mockCaseStudyEntries([
        buildFixtureStudy({
          slug: 'fixture-sparse',
          decisions: [],
          outcome: undefined,
          technologies: []
        })
      ])
    })

    describe('When the case studies page is rendered', () => {
      it('Then it should omit optional decisions, outcome, tags', async () => {
        const container = await renderPage()
        const article = container.querySelector('#fixture-sparse')

        expect(article?.querySelector('ul.case-study-decisions')).toBeNull()
        expect(article?.querySelector('p.case-study-outcome')).toBeNull()
        expect(article?.querySelector('span.case-study-tag')).toBeNull()
      })
    })
  })

  describe('Given no case study data', () => {
    beforeEach(() => {
      mockCaseStudyEntries([])
    })

    describe('When the case studies page is rendered', () => {
      it('Then it should render no articles', async () => {
        const container = await renderPage()

        expect(container.querySelectorAll('article.case-study').length).toBe(0)
      })

      it('And it should render only the heading and back link', async () => {
        const container = await renderPage()
        const pageSection = container.querySelector('#case-studies-page')

        expect(pageSection?.querySelector('h1.page-title')).not.toBeNull()
        expect(pageSection?.querySelector('a.case-studies-back')).not.toBeNull()
        expect(pageSection?.querySelector('h2')).toBeNull()
        expect(pageSection?.querySelector('p')).toBeNull()
        expect(pageSection?.querySelector('ul')).toBeNull()
      })
    })
  })

  describe('Given the case study entry is missing', () => {
    beforeEach(() => {
      vi.mocked(getEntry).mockImplementation(async (collection: string) =>
        collection === 'personal' ? (mockPersonal as any) : (undefined as any)
      )
    })

    describe('When the case studies page is rendered', () => {
      it('Then it should render the heading and back link only', async () => {
        const container = await renderPage()

        expect(container.querySelector('h1.page-title')).not.toBeNull()
        expect(container.querySelector('a.case-studies-back')).not.toBeNull()
        expect(container.querySelectorAll('article.case-study').length).toBe(0)
      })
    })
  })
})
