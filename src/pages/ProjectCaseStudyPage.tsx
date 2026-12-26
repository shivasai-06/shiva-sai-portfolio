import { CaseStudyTemplate } from '../components/CaseStudyTemplate.tsx'
import {
  PUBLIC_CASE_STUDIES,
  getPublicCaseStudyBySlug,
  type PublicCaseStudySlug,
} from '../data/caseStudies.ts'

export interface ProjectCaseStudyPageProps {
  readonly slug: PublicCaseStudySlug
}

/**
 * Dedicated public project case-study route wrapper (/projects/:slug).
 * Reuses the single persistent PortfolioCanvas and canonical verified data.
 */
export function ProjectCaseStudyPage({ slug }: ProjectCaseStudyPageProps) {
  const studyIndex = PUBLIC_CASE_STUDIES.findIndex((entry) => entry.slug === slug)
  const study = getPublicCaseStudyBySlug(slug)

  if (!study || studyIndex === -1) {
    return null
  }

  const prevStudy =
    PUBLIC_CASE_STUDIES[
      (studyIndex - 1 + PUBLIC_CASE_STUDIES.length) % PUBLIC_CASE_STUDIES.length
    ]
  const nextStudy =
    PUBLIC_CASE_STUDIES[(studyIndex + 1) % PUBLIC_CASE_STUDIES.length]

  return (
    <div className="relative z-10 flex min-h-dvh flex-col">
      <CaseStudyTemplate
        study={study}
        prevStudy={prevStudy}
        nextStudy={nextStudy}
      />
    </div>
  )
}

export default ProjectCaseStudyPage
