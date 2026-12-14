import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '../tests/utils.ts'
import Component from './SiteHeader.astro'
import { getEntry } from 'astro:content'

vi.mock('astro:content', () => ({
  getEntry: vi.fn()
}))

describe('Testing <SiteHeader /> — uses personal entry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Given showThemeToggle is true', () => {
    const mockData = {
      data: {
        name: 'Nicholas Headlong',
        title: 'Senior Software & DevOps',
        showThemeToggle: true
      }
    }
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(mockData as any)
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should contain the theme toggle button', () => {
        expect(rendered).toContain('id="theme-toggle"')
      })
    })
  })

  describe('Given showThemeToggle is false', () => {
    const mockData = {
      data: {
        name: 'Nicholas Headlong',
        title: 'Senior Software & DevOps',
        showThemeToggle: false
      }
    }
    let rendered: string | null = null

    beforeEach(async () => {
      vi.mocked(getEntry).mockResolvedValue(mockData as any)
      rendered = (await render(Component)).html
    })

    afterEach(() => {
      rendered = null
    })

    describe('When the component is rendered', () => {
      it('Then it should NOT contain the theme toggle button', () => {
        expect(rendered).not.toContain('id="theme-toggle"')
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
      it('Then it should contain the fallback name "Name"', () => {
        expect(rendered).toContain('Name')
      })
    })
  })
})

const fixtureStudy = (overrides: Record<string, unknown> = {}) => ({
  slug: 'fixture-study-one',
  title: 'Fixture study one',
  summary: 'Fixture summary one',
  context: 'Fixture context one',
  approach: ['Fixture approach one'],
  decisions: [],
  technologies: [],
  featured: false,
  active: true,
  ...overrides
})

const mockEntries = (caseStudies: unknown[]) => {
  vi.mocked(getEntry).mockImplementation((async (collection: string) => {
    if (collection === 'personal') {
      return {
        data: {
          name: 'Fixture Name',
          title: 'Fixture Title & Role',
          showThemeToggle: false
        }
      }
    }

    return { data: { caseStudies } }
  }) as any)
}

const readNavigation = (html: string) => {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const links = Array.from(parsed.querySelectorAll('.nav-bubble'))

  return links.map((link) => ({
    label: link.querySelector('.nav-label')?.textContent?.trim() ?? '',
    href: link.getAttribute('href') ?? ''
  }))
}

describe('Testing <SiteHeader /> — navigation items', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Given there are no case studies', () => {
    let rendered: string = ''

    beforeEach(async () => {
      mockEntries([])
      rendered = (await render(Component)).html
    })

    describe('When the component is rendered', () => {
      it('Then it should render four navigation links', () => {
        expect(readNavigation(rendered)).toHaveLength(4)
      })

      it('Then it should NOT render a Cases link', () => {
        const labels = readNavigation(rendered).map((item) => item.label)
        expect(labels).not.toContain('Cases')
      })
    })
  })

  describe('Given the only case study is inactive', () => {
    let rendered: string = ''

    beforeEach(async () => {
      mockEntries([fixtureStudy({ active: false })])
      rendered = (await render(Component)).html
    })

    describe('When the component is rendered', () => {
      it('Then it should NOT render a Cases link', () => {
        const labels = readNavigation(rendered).map((item) => item.label)
        expect(labels).not.toContain('Cases')
      })

      it('Then it should render four navigation links', () => {
        expect(readNavigation(rendered)).toHaveLength(4)
      })
    })
  })

  describe('Given there is an active case study', () => {
    let rendered: string = ''

    beforeEach(async () => {
      mockEntries([fixtureStudy()])
      rendered = (await render(Component)).html
    })

    describe('When the component is rendered', () => {
      it('Then it should render five navigation links', () => {
        expect(readNavigation(rendered)).toHaveLength(5)
      })

      it('Then it should place Cases between Work and Edu', () => {
        const labels = readNavigation(rendered).map((item) => item.label)
        expect(labels).toEqual([
          'Skills',
          'Work',
          'Cases',
          'Edu',
          'Clients'
        ])
      })

      it('Then the Cases link should point at the case studies section', () => {
        const cases = readNavigation(rendered).find(
          (item) => item.label === 'Cases'
        )
        expect(cases?.href.endsWith('#case-studies')).toBe(true)
      })
    })
  })

  describe('Given the navigation is rendered under a base path', () => {
    let rendered: string = ''

    beforeEach(async () => {
      mockEntries([fixtureStudy()])
      rendered = (await render(Component)).html
    })

    describe('When the component is rendered', () => {
      it('Then every link href should start with BASE_URL', () => {
        const baseUrl = import.meta.env.BASE_URL
        const hrefs = readNavigation(rendered).map((item) => item.href)
        expect(hrefs.length).toBeGreaterThan(0)
        hrefs.forEach((href) => {
          expect(href.startsWith(baseUrl)).toBe(true)
          expect(href).toContain('#')
        })
      })
    })

    describe('When BASE_URL is a sub-path', () => {
      afterEach(() => {
        vi.unstubAllEnvs()
      })

      it('Then every link href should be under that sub-path', async () => {
        vi.stubEnv('BASE_URL', '/portfolio/')
        const subPathHtml = (await render(Component)).html
        const hrefs = readNavigation(subPathHtml).map((item) => item.href)

        expect(hrefs).toContain('/portfolio/#skills')
        hrefs.forEach((href) => {
          expect(href.startsWith('/portfolio/')).toBe(true)
        })
      })
    })
  })
})
