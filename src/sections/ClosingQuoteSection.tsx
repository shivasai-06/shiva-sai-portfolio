import { useRef } from 'react'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { CLOSING_QUOTE_CONTENT } from '../lib/site.ts'

/**
 * Dedicated cinematic closing statement immediately before the footer.
 * Open gallery typography over the persistent 3D horizon eclipse — zero card boxes.
 */
export function ClosingQuoteSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useScrollAnimation(
    ({ gsap }) => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      })

      tl.from('[data-quote-rule]', {
        scaleY: 0,
        opacity: 0,
        transformOrigin: 'top center',
        duration: 0.75,
        ease: 'expo.out',
      })
        .from(
          '[data-quote-text]',
          {
            opacity: 0,
            y: 24,
            duration: 0.95,
            ease: 'power3.out',
          },
          0.18,
        )
        .from(
          '[data-quote-author]',
          {
            opacity: 0,
            y: 12,
            duration: 0.6,
          },
          0.52,
        )
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-label="Closing statement"
      className="relative w-full overflow-x-clip bg-transparent py-28 sm:py-36 lg:py-44"
    >
      {/* Delicate top emerald hairline transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"
      />

      {/* Restrained radial readability & emerald atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_50%,rgba(3,5,8,0.62)_0%,rgba(3,5,8,0.22)_62%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(57,255,20,0.065)_0%,transparent_52%)]"
      />

      <div className="layout-container relative z-10 flex flex-col items-center text-center">
        {/* Quiet vertical emerald meridian cue */}
        <span
          data-quote-rule
          aria-hidden="true"
          className="mb-10 h-12 w-px bg-gradient-to-b from-accent/85 to-accent/10 sm:mb-12 sm:h-16"
        />

        <figure className="mx-auto max-w-[58rem]">
          <blockquote
            data-quote-text
            className="font-display text-[clamp(1.38rem,2.75vw,2.25rem)] leading-[1.42] font-light tracking-[-0.022em] text-fg text-balance"
          >
            &ldquo;{CLOSING_QUOTE_CONTENT.quote}&rdquo;
          </blockquote>

          <figcaption
            data-quote-author
            className="mt-8 inline-flex items-center gap-2.5 font-mono text-[0.78rem] tracking-[0.22em] text-fg-muted uppercase sm:mt-10 sm:text-[0.8125rem]"
          >
            <span aria-hidden="true" className="text-accent">
              —
            </span>
            <span>{CLOSING_QUOTE_CONTENT.attribution}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export default ClosingQuoteSection
