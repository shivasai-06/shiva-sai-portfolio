import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, X } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { FRAMER_EASE, FRAMER_TRANSITION } from '../lib/motion.ts'

export interface CertificateViewerModalProps {
  image: { readonly label: string; readonly url: string } | null
  onClose: () => void
}

/**
 * Accessible high-resolution lightbox for genuine image certificates.
 * Preserves original asset quality and restores focus on close.
 */
export function CertificateViewerModal({
  image,
  onClose,
}: CertificateViewerModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!image || typeof document === 'undefined') {
      return
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus()
    }, 16)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      const toRestore = previousFocusRef.current
      previousFocusRef.current = null
      if (toRestore && toRestore.isConnected) {
        toRestore.focus()
      }
    }
  }, [image, onClose])

  return (
    <AnimatePresence>
      {image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={image.label}
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reducedMotion
                ? FRAMER_TRANSITION.reduced
                : { duration: 0.22, ease: FRAMER_EASE.swift }
            }
            onClick={onClose}
            className="fixed inset-0 bg-[#020404]/86 backdrop-blur-sm"
          />

          <motion.div
            initial={
              reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }
            }
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }
            }
            transition={
              reducedMotion
                ? FRAMER_TRANSITION.reduced
                : { duration: 0.28, ease: FRAMER_EASE.architectural }
            }
            className="relative z-10 flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[2px] border border-white/[0.14] bg-[#050809] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] px-4 py-3 sm:px-5">
              <p className="min-w-0 truncate font-mono text-[0.72rem] tracking-[0.14em] text-fg uppercase">
                {image.label}
              </p>

              <div className="flex shrink-0 items-center gap-2.5">
                <a
                  href={image.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hf-focus-ring inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-white/[0.16] px-3 font-mono text-[0.65rem] tracking-[0.14em] text-fg-secondary uppercase transition-colors hover:border-accent/60 hover:text-accent"
                >
                  <span>Open Original</span>
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate viewer"
                  className="hf-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.16] text-fg-muted transition-colors hover:border-accent/60 hover:text-accent"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#030506] p-3 sm:p-5">
              <img
                src={image.url}
                alt={image.label}
                className="max-h-[76dvh] w-auto max-w-full rounded-[2px] border border-white/[0.08] object-contain"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default CertificateViewerModal
