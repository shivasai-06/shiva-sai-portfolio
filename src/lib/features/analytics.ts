/**
 * Stage 4 architecture contract — Privacy-conscious Analytics.
 *
 * No tracking script, cookie, localStorage identifier, or third-party SDK is
 * loaded. Provides a strict interface + safe no-op default adapter so future
 * cookieless providers (e.g., Plausible / Umami / Vercel Web Analytics) can
 * plug in cleanly with zero changes to UI components.
 */

export type AnalyticsEventName =
  | 'page_view'
  | 'section_viewed'
  | 'project_demo_clicked'
  | 'project_repo_clicked'
  | 'case_study_opened'
  | 'contact_form_submitted'
  | 'resume_preview_opened'
  | 'resume_pdf_exported'

export interface AnalyticsEvent {
  readonly name: AnalyticsEventName
  readonly properties?: Readonly<Record<string, string | number | boolean>>
}

export interface AnalyticsProvider {
  readonly id: string
  /** Track a strictly anonymous, PII-free interaction event. */
  track: (event: AnalyticsEvent) => void
}

export const NOOP_ANALYTICS_PROVIDER: AnalyticsProvider = {
  id: 'noop',
  track: () => {
    // Intentionally disabled until a privacy-conscious provider is configured.
  },
}
