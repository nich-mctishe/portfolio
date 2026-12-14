import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  getActiveCaseStudies,
  getFeaturedCaseStudies,
  shouldShowViewAll,
  getCaseStudyHref,
  getCaseStudiesPageHref,
  type CaseStudy
} from './case-studies'

const buildFixture = (overrides: Partial<CaseStudy> = {}): CaseStudy => ({
  slug: 'fixture-one',
  title: 'Fixture study one',
  summary: 'Fixture summary one',
  context: 'Fixture context one',
  approach: ['Fixture approach one'],
  decisions: [],
  technologies: ['Fixture tech'],
  featured: true,
  active: true,
  ...overrides
})

describe('Testing getActiveCaseStudies(studies: CaseStudy[])', () => {
  describe('Given an empty array', () => {
    describe('When called', () => {
      it('Then it should return an empty array', () => {
        expect(getActiveCaseStudies([])).toEqual([])
      })
    })
  })

  describe('Given a mix of active and inactive studies', () => {
    const activeStudy = buildFixture({ slug: 'fixture-active', active: true })
    const inactiveStudy = buildFixture({
      slug: 'fixture-inactive',
      active: false
    })

    describe('When called', () => {
      it('Then it should keep only the active study', () => {
        expect(
          getActiveCaseStudies([activeStudy, inactiveStudy])
        ).toEqual([activeStudy])
      })
    })
  })

  describe('Given a study with active undefined', () => {
    const studyWithoutActiveFlag = {
      ...buildFixture({ slug: 'fixture-no-flag' }),
      active: undefined
    } as unknown as CaseStudy

    describe('When called', () => {
      it('Then it should treat the study as active', () => {
        expect(getActiveCaseStudies([studyWithoutActiveFlag])).toEqual([
          studyWithoutActiveFlag
        ])
      })
    })
  })
})

describe('Testing getFeaturedCaseStudies(studies: CaseStudy[])', () => {
  describe('Given an empty array', () => {
    describe('When called', () => {
      it('Then it should return an empty array', () => {
        expect(getFeaturedCaseStudies([])).toEqual([])
      })
    })
  })

  describe('Given featured, non-featured and inactive featured studies', () => {
    const featuredStudy = buildFixture({
      slug: 'fixture-featured',
      featured: true
    })
    const notFeaturedStudy = buildFixture({
      slug: 'fixture-not-featured',
      featured: false
    })
    const inactiveFeaturedStudy = buildFixture({
      slug: 'fixture-inactive-featured',
      featured: true,
      active: false
    })

    describe('When called', () => {
      it('Then it should return only active featured studies', () => {
        expect(
          getFeaturedCaseStudies([
            featuredStudy,
            notFeaturedStudy,
            inactiveFeaturedStudy
          ])
        ).toEqual([featuredStudy])
      })
    })
  })
})

describe('Testing shouldShowViewAll(studies: CaseStudy[])', () => {
  describe('Given an empty array', () => {
    describe('When called', () => {
      it('Then it should return false', () => {
        expect(shouldShowViewAll([])).toBe(false)
      })
    })
  })

  describe('Given only featured active studies', () => {
    const studies = [buildFixture({ featured: true })]

    describe('When called', () => {
      it('Then it should return false', () => {
        expect(shouldShowViewAll(studies)).toBe(false)
      })
    })
  })

  describe('Given an active study that is not featured', () => {
    const studies = [
      buildFixture({ slug: 'fixture-featured', featured: true }),
      buildFixture({ slug: 'fixture-plain', featured: false })
    ]

    describe('When called', () => {
      it('Then it should return true', () => {
        expect(shouldShowViewAll(studies)).toBe(true)
      })
    })
  })

  describe('Given only an inactive study that is not featured', () => {
    const studies = [buildFixture({ featured: false, active: false })]

    describe('When called', () => {
      it('Then it should return false', () => {
        expect(shouldShowViewAll(studies)).toBe(false)
      })
    })
  })
})

describe('Testing getCaseStudyHref(slug: string)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe('Given BASE_URL is "/"', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/')
    })

    describe('When called with "fixture-one"', () => {
      it('Then it should return "/case-studies/#fixture-one"', () => {
        expect(getCaseStudyHref('fixture-one')).toBe(
          '/case-studies/#fixture-one'
        )
      })
    })
  })

  describe('Given BASE_URL has a trailing slash and a sub path', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/portfolio/')
    })

    describe('When called with "fixture-one"', () => {
      it('Then it should contain exactly one slash between segments', () => {
        expect(getCaseStudyHref('fixture-one')).toBe(
          '/portfolio/case-studies/#fixture-one'
        )
      })
    })
  })

  describe('Given BASE_URL has multiple trailing slashes', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/portfolio//')
    })

    describe('When called with "fixture-one"', () => {
      it('Then it should not produce a double slash', () => {
        expect(getCaseStudyHref('fixture-one')).toBe(
          '/portfolio/case-studies/#fixture-one'
        )
      })
    })
  })

  describe('Given BASE_URL has no trailing slash', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/portfolio')
    })

    describe('When called with "fixture-one"', () => {
      it('Then it should return "/portfolio/case-studies/#fixture-one"', () => {
        expect(getCaseStudyHref('fixture-one')).toBe(
          '/portfolio/case-studies/#fixture-one'
        )
      })
    })
  })
})

describe('Testing getCaseStudiesPageHref()', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe('Given BASE_URL is "/"', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/')
    })

    describe('When called', () => {
      it('Then it should return "/case-studies/"', () => {
        expect(getCaseStudiesPageHref()).toBe('/case-studies/')
      })
    })
  })

  describe('Given BASE_URL has a trailing slash and a sub path', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/portfolio/')
    })

    describe('When called', () => {
      it('Then it should return "/portfolio/case-studies/"', () => {
        expect(getCaseStudiesPageHref()).toBe('/portfolio/case-studies/')
      })
    })
  })

  describe('Given BASE_URL has multiple trailing slashes', () => {
    beforeEach(() => {
      vi.stubEnv('BASE_URL', '/portfolio//')
    })

    describe('When called', () => {
      it('Then it should not produce a double slash', () => {
        expect(getCaseStudiesPageHref()).toBe('/portfolio/case-studies/')
      })
    })
  })
})
