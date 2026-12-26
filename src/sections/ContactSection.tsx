import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
} from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons.tsx'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { CONTACT_CONTENT, SITE_CONFIG } from '../lib/site.ts'

interface FormValues {
  name: string
  email: string
  subject: string
  message: string
  botcheck: boolean
}

type FormErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>

type SubmitStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'success'; message: string }
  | { state: 'error'; message: string }

interface Web3FormsResponse {
  success?: boolean
  message?: string
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
const SUBMIT_COOLDOWN_MS = 3000

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  botcheck: false,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const CHANNEL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  email: Mail,
  whatsapp: MessageCircle,
  linkedin: LinkedInIcon,
  github: GitHubIcon,
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.'
  }

  const trimmedEmail = values.email.trim()
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!values.subject.trim()) {
    errors.subject = 'Please add a subject.'
  }

  const trimmedMessage = values.message.trim()
  if (!trimmedMessage) {
    errors.message = 'Please enter your message.'
  } else if (trimmedMessage.length < 10) {
    errors.message = 'Please write a brief message (at least 10 characters).'
  }

  return errors
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastSubmitAtRef = useRef<number>(0)
  const reducedMotion = useReducedMotion()

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>({ state: 'idle' })

  const isSubmitting = submitStatus.state === 'submitting'

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  useScrollAnimation(
    ({ gsap }) => {
      const headerTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '[data-contact-header]',
          start: 'top 84%',
          once: true,
        },
      })

      headerTl
        .from('[data-contact-eyebrow]', {
          opacity: 0,
          y: 12,
          duration: 0.5,
        })
        .from(
          '[data-contact-heading]',
          {
            opacity: 0,
            y: 22,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.08,
        )
        .from(
          '[data-contact-description]',
          {
            opacity: 0,
            y: 16,
            duration: 0.65,
          },
          0.18,
        )
        .from(
          '[data-contact-availability]',
          {
            opacity: 0,
            y: 10,
            duration: 0.5,
          },
          0.26,
        )

      gsap.from('[data-contact-card]', {
        opacity: 0,
        y: 20,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-contact-cards]',
          start: 'top 85%',
          once: true,
        },
      })

      gsap.from('[data-contact-form]', {
        opacity: 0,
        y: 26,
        duration: 0.78,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-contact-form]',
          start: 'top 85%',
          once: true,
        },
      })
    },
    { scope: sectionRef },
  )

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const target = event.target

    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      setValues((prev) => ({ ...prev, botcheck: target.checked }))
      return
    }

    const field = target.name as keyof FormErrors
    const nextValue = target.value

    setValues((prev) => ({ ...prev, [field]: nextValue }))
    setErrors((prev) => {
      if (!prev[field]) {
        return prev
      }
      const next = { ...prev }
      delete next[field]
      return next
    })

    if (submitStatus.state === 'error' || submitStatus.state === 'success') {
      setSubmitStatus({ state: 'idle' })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    // Honeypot spam trap: silently ignore automated submissions.
    if (values.botcheck) {
      lastSubmitAtRef.current = Date.now()
      setValues(INITIAL_VALUES)
      setSubmitStatus({
        state: 'success',
        message: 'Thank you for your message. I will get back to you soon.',
      })
      return
    }

    const validationErrors = validateForm(values)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setSubmitStatus({ state: 'idle' })
      return
    }

    // Simple client-side rate limit against accidental duplicate submissions.
    const now = Date.now()
    if (now - lastSubmitAtRef.current < SUBMIT_COOLDOWN_MS) {
      setSubmitStatus({
        state: 'error',
        message: 'Please wait a moment before sending another message.',
      })
      return
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
    if (!accessKey) {
      setSubmitStatus({
        state: 'error',
        message:
          'The contact form is not configured yet (missing VITE_WEB3FORMS_ACCESS_KEY). Please reach out directly by email below.',
      })
      return
    }

    setSubmitStatus({ state: 'submitting' })

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          replyto: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          from_name: 'Shiva Sai Portfolio',
          botcheck: '',
        }),
      })

      let payload: Web3FormsResponse | null = null
      try {
        payload = (await response.json()) as Web3FormsResponse
      } catch {
        payload = null
      }

      if (!response.ok || !payload?.success) {
        setSubmitStatus({
          state: 'error',
          message:
            payload?.message ||
            'Something went wrong while sending your message. Please try again or email me directly.',
        })
        return
      }

      lastSubmitAtRef.current = Date.now()
      setValues(INITIAL_VALUES)
      setErrors({})
      setSubmitStatus({
        state: 'success',
        message: 'Message sent successfully. Thanks for reaching out!',
      })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }
      setSubmitStatus({
        state: 'error',
        message:
          'Unable to reach the mail service right now. Please check your connection or email me directly.',
      })
    }
  }

  const inputBaseClass =
    'w-full rounded-[2px] border bg-[#050906]/90 px-4 py-3 text-base text-fg placeholder:text-fg-muted/75 transition-[border-color,box-shadow,background-color,opacity] duration-200 focus-visible:border-accent/70 focus-visible:bg-[#060b07] focus-visible:shadow-[0_0_0_2px_rgba(57,255,20,0.14)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-[0.95rem]'

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-transparent pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-36 lg:pb-24"
    >
      {/* Subtle section transition hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent"
      />

      {/* Lightweight centered readability scrim so the Contact eclipse shines cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_74%_66%_at_50%_46%,rgba(3,5,4,0.44)_0%,rgba(3,5,4,0.2)_66%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_42%_at_22%_30%,rgba(57,255,20,0.055),transparent_70%),radial-gradient(ellipse_48%_38%_at_80%_72%,rgba(168,85,247,0.045),transparent_74%)]"
      />

      <div className="layout-container relative z-10">
        {/* Section header */}
        <div data-contact-header className="max-w-[44rem]">
          <div
            data-contact-eyebrow
            className="mb-4 inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-accent/90 uppercase"
          >
            <span aria-hidden="true" className="h-px w-7 bg-accent/60" />
            <span>{CONTACT_CONTENT.eyebrow}</span>
          </div>

          <h2
            id="contact-heading"
            data-contact-heading
            className="font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
          >
            {CONTACT_CONTENT.heading}
            <span className="text-accent">.</span>
          </h2>

          <p
            data-contact-description
            className="mt-5 max-w-[36rem] text-[0.975rem] leading-[1.75] text-fg-muted sm:text-[1.05rem]"
          >
            {CONTACT_CONTENT.description}
          </p>

          <div
            data-contact-availability
            className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-accent/20 bg-accent/[0.045] px-3.5 py-1.5 backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {!reducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_#39FF14]" />
            </span>
            <span className="font-mono text-[0.65rem] font-medium tracking-[0.16em] text-fg/90 uppercase sm:text-[0.6875rem] sm:tracking-[0.2em]">
              {CONTACT_CONTENT.availability}
            </span>
          </div>
        </div>

        {/* Two-column desktop layout: Contact cards + Web3Forms contact form */}
        <div className="mt-14 grid grid-cols-1 gap-8 sm:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Left column: clickable contact channels */}
          <div
            data-contact-cards
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"
          >
            {CONTACT_CONTENT.channels.map((channel) => {
              const Icon = CHANNEL_ICONS[channel.id] ?? Mail

              return (
                <motion.a
                  key={channel.id}
                  data-contact-card
                  href={channel.href}
                  target={channel.external ? '_blank' : undefined}
                  rel={channel.external ? 'noopener noreferrer' : undefined}
                  aria-label={
                    channel.external
                      ? `${channel.label}: ${channel.value} (opens in a new tab)`
                      : `${channel.label}: ${channel.value}`
                  }
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[2px] border border-white/[0.1] bg-[#050907]/64 p-5 transition-[border-color,background-color,box-shadow] duration-300 hover:border-accent/45 hover:bg-[#060d09]/76 hover:shadow-[0_16px_40px_-28px_rgba(57,255,20,0.24)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-accent/20 bg-accent/[0.06] text-accent transition-[border-color,background-color,transform] duration-300 group-hover:scale-105 group-hover:border-accent/50 group-hover:bg-accent/[0.12]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[0.6875rem] tracking-[0.2em] text-fg-muted uppercase">
                        {channel.label}
                      </span>
                      <span className="mt-1 block truncate font-display text-[0.9rem] font-medium text-fg transition-colors duration-300 group-hover:text-[#e6ffe2] sm:text-[1.02rem]">
                        {channel.value}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-fg-muted transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                  />
                </motion.a>
              )
            })}
          </div>

          {/* Right column: Web3Forms contact form */}
          <div data-contact-form className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label="Contact form"
              aria-busy={isSubmitting}
              className="relative overflow-hidden rounded-[2px] border border-white/[0.1] bg-[#050907]/68 p-6 sm:p-8 lg:p-9"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/45 to-transparent opacity-70"
              />

              {/* Honeypot field for bot/spam protection */}
              <input
                type="checkbox"
                name="botcheck"
                checked={values.botcheck}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    disabled={isSubmitting}
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={`${inputBaseClass} ${
                      errors.name ? 'border-red-400/60' : 'border-white/[0.1]'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-red-300"
                    >
                      <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={isSubmitting}
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={`${inputBaseClass} ${
                      errors.email ? 'border-red-400/60' : 'border-white/[0.1]'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-red-300"
                    >
                      <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={values.subject}
                  onChange={handleChange}
                  placeholder="Internship, freelance project, or hello"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className={`${inputBaseClass} ${
                    errors.subject ? 'border-red-400/60' : 'border-white/[0.1]'
                  }`}
                />
                {errors.subject && (
                  <p
                    id="contact-subject-error"
                    role="alert"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-red-300"
                  >
                    <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.subject}</span>
                  </p>
                )}
              </div>

              {/* Message */}
              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  disabled={isSubmitting}
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Tell me a bit about what you'd like to build or discuss..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={`${inputBaseClass} resize-y ${
                    errors.message ? 'border-red-400/60' : 'border-white/[0.1]'
                  }`}
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-red-300"
                  >
                    <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              {/* Submission status messages */}
              {submitStatus.state === 'success' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex items-start gap-3 rounded-[2px] border border-accent/30 bg-accent/[0.06] px-4 py-3 text-sm text-fg/95"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  />
                  <p className="leading-[1.6]">{submitStatus.message}</p>
                </div>
              )}

              {submitStatus.state === 'error' && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-[2px] border border-red-400/35 bg-red-500/[0.07] px-4 py-3 text-sm text-red-200"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                  />
                  <p className="leading-[1.6]">
                    {submitStatus.message}{' '}
                    <a
                      href={SITE_CONFIG.emailHref}
                      className="text-accent underline decoration-accent/50 underline-offset-4 hover:text-[#7cff61]"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </p>
                </div>
              )}

              {/* Submit button & note */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={reducedMotion || isSubmitting ? undefined : { y: -2 }}
                  whileTap={reducedMotion || isSubmitting ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-accent px-7 text-sm font-semibold tracking-[0.02em] text-[#030504] transition-[background-color,box-shadow,opacity] duration-300 hover:bg-[#52ff30] hover:shadow-[0_0_28px_rgba(57,255,20,0.34)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </>
                  )}
                </motion.button>

                <p className="text-xs leading-[1.55] text-fg-muted">
                  Protected against spam and delivered via Web3Forms.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
