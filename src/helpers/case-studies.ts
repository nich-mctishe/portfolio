export interface CaseStudy {
  slug: string
  title: string
  summary: string
  context: string
  approach: string[]
  decisions: string[]
  outcome?: string
  technologies: string[]
  featured: boolean
  active: boolean
}

const isActiveCaseStudy = (study: CaseStudy): boolean => study.active !== false

/**
 * Joins the site base URL with a path, guaranteeing exactly one slash
 * between the two regardless of trailing or leading slashes.
 */
const buildSiteUrl = (path: string): string => {
  const siteBase = import.meta.env.BASE_URL.replace(/\/+$/, '')
  const relativePath = path.replace(/^\/+/, '')

  return `${siteBase}/${relativePath}`
}

export const getActiveCaseStudies = (studies: CaseStudy[]): CaseStudy[] =>
  studies.filter(isActiveCaseStudy)

export const getFeaturedCaseStudies = (studies: CaseStudy[]): CaseStudy[] =>
  getActiveCaseStudies(studies).filter(study => study.featured === true)

export const shouldShowViewAll = (studies: CaseStudy[]): boolean =>
  getActiveCaseStudies(studies).some(study => study.featured !== true)

export const getCaseStudyHref = (slug: string): string =>
  `${buildSiteUrl('case-studies/')}#${slug}`

export const getCaseStudiesPageHref = (): string =>
  buildSiteUrl('case-studies/')
