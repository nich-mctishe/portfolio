import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '../tests/utils.ts'
import Component from './CaseStudies.astro'
import { getEntry } from 'astro:content'

vi.mock('astro:content', () => ({
  getEntry: vi.fn()
}))

const buildStudy = (overrides: Record<string, unknown> = {}) => ({
  slug: 'fixture-one',
  title: 'Fixture study one',
  summary: 'Fixture summary one',
  context: 'Fixture context one',
  approach: ['Fixture approach one'],
  decisions: [],
  technologies: ['Fixture tech one'],
  featured: true,
  active: true,
  ...overrides
})

const buildEntry = (caseStudies: unknown[]) =>
  ({ data: { caseStudies } }) as any

describe('Testing <CaseStudies /> — uses case-studies entry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Given a featured active study', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([buildStudy()]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should render the section heading', () => {
        expect(rendered).toContain('Case Studies')
        expect(rendered).toContain('class="section-title"')
      })

      it('And it should render the study title in an h3', () => {
        expect(rendered).toMatch(
          /<h3[^>]*class="case-study-title"[^>]*>Fixture study one<\/h3>/
        )
      })

      it('And it should render the study summary', () => {
        expect(rendered).toMatch(
          /<p[^>]*class="case-study-summary"[^>]*>Fixture summary one<\/p>/
        )
      })

      it('And it should link the card to the study anchor', () => {
        expect(rendered).toContain('href="/case-studies/#fixture-one"')
      })

      it('And it should render the card with reveal classes', () => {
        expect(rendered).toMatch(
          /class="case-study-card reveal reveal-stagger"/
        )
      })
    })
  })

  describe('Given a study with technologies', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([
          buildStudy({ technologies: ['Fixture tech one', 'Fixture tech two'] })
        ]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should render each technology as a tag', () => {
        expect(rendered).toMatch(
          /<span[^>]*class="case-study-tag"[^>]*>Fixture tech one<\/span>/
        )
        expect(rendered).toMatch(
          /<span[^>]*class="case-study-tag"[^>]*>Fixture tech two<\/span>/
        )
      })
    })
  })

  describe('Given a featured study and a non-featured active study', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([
          buildStudy({ slug: 'fixture-featured', title: 'Fixture featured' }),
          buildStudy({
            slug: 'fixture-plain',
            title: 'Fixture plain',
            featured: false
          })
        ]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should show the featured study', () => {
        expect(rendered).toContain('Fixture featured')
      })

      it('And it should NOT show the non-featured study as a card', () => {
        expect(rendered).not.toContain('Fixture plain')
      })

      it('And it should show the "View all" link', () => {
        expect(rendered).toContain('class="case-studies-view-all"')
        expect(rendered).toContain('View all case studies')
        expect(rendered).toContain('href="/case-studies/"')
      })
    })
  })

  describe('Given only featured active studies', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([buildStudy()]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should NOT show the "View all" link', () => {
        expect(rendered).not.toContain('case-studies-view-all')
      })
    })
  })

  describe('Given an inactive study that is featured', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([
          buildStudy({ slug: 'fixture-active', title: 'Fixture active' }),
          buildStudy({
            slug: 'fixture-inactive',
            title: 'Fixture inactive',
            active: false
          })
        ]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should show the active featured study', () => {
        expect(rendered).toContain('Fixture active')
      })

      it('And it should NOT show the inactive study', () => {
        expect(rendered).not.toContain('Fixture inactive')
      })
    })
  })

  describe('Given an inactive study that is not featured', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(
        buildEntry([
          buildStudy({
            slug: 'fixture-inactive',
            title: 'Fixture inactive',
            featured: false,
            active: false
          })
        ]) as any
      )
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should render nothing for the section', () => {
        expect(rendered).not.toContain('case-studies-section')
        expect(rendered).not.toContain('Case Studies')
      })

      it('And it should NOT show the "View all" link', () => {
        expect(rendered).not.toContain('case-studies-view-all')
      })
    })
  })

  describe('Given getEntry returns null', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(null)
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should render nothing for the section', () => {
        expect(rendered).not.toContain('case-studies-section')
        expect(rendered).not.toContain('Case Studies')
      })
    })
  })

  describe('Given an empty caseStudies array', () => {
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(buildEntry([]) as any)
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should render nothing for the section', () => {
        expect(rendered).not.toContain('case-studies-section')
        expect(rendered).not.toContain('Case Studies')
      })
    })
  })
})
