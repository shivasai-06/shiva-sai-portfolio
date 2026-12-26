/**
 * Stage 4 architecture contract — Downloadable PDF Resume Export.
 *
 * Interface only. Does not generate a fake file or load heavy PDF libraries.
 * The matching print-ready ResumeView component supports native browser
 * Print -> Save as PDF once Shiva Sai fills in the missing profile fields.
 */

import type { ResumeData } from '../../data/resume.ts'

export type ResumeExportFormat = 'pdf' | 'print'

export interface ResumeExportOptions {
  readonly format: ResumeExportFormat
  readonly filename: string
  readonly includeTodoNotice: boolean
}

export interface ResumeExporter {
  readonly id: string
  export: (data: ResumeData, options: ResumeExportOptions) => Promise<void>
}

export const DEFAULT_RESUME_EXPORT_OPTIONS: ResumeExportOptions = {
  format: 'print',
  filename: 'Shiva-Sai-Resume.pdf',
  includeTodoNotice: false,
}
