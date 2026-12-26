# Hybrid Future Design System

**Creative Direction:** *Cinematic Architecture × Sci-Fi Intelligence*

Canonical sources of truth:
- CSS & Tailwind v4 tokens: [src/styles/globals.css](../src/styles/globals.css)
- TypeScript constants (UI, Canvas, shaders): [src/lib/designTokens.ts](../src/lib/designTokens.ts)
- Motion timing & easing: [src/lib/motion.ts](../src/lib/motion.ts)

---

## 1. Visual Identity & Color-by-Purpose

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--color-bg` | `#030504` | Primary deep-black canvas |
| `--color-bg-navy` | `#04070D` | Subtle navy architectural depth wash & fog tint |
| `--color-bg-elevated` | `#070B0F` | Quiet elevated surfaces (sparingly) |
| `--color-surface` | `#0A0F14` | Form inputs, mobile drawer surface |
| `--color-accent` | `#39FF14` | **Primary (Emerald):** identity, active markers, key CTAs, 100K Milestone |
| `--color-accent-dim` | `#1F8A0C` | Subdued emerald hover / hairline reinforcement |
| `--color-cyan` | `#00D9FF` | **Secondary (Cyber Cyan):** systems, About planes, Hackathons, Top 100 |
| `--color-violet` | `#A855F7` | **Secondary (Intelligence Violet):** Skills cadence, leadership milestones |
| `--color-arch-white` | `#F5F7FF` | **Architectural White:** primary ink, precision hairlines, Contact eclipse |
| `--color-amber` | `#FF8A3D` | Controlled showcase accent (Project Arise / Adobe qualification) |
| `--color-rose` | `#FF4D9D` | Controlled showcase accent (DSSEduAI) |

**Rule:** Assign **one dominant accent per section or milestone**. Never mix all accents equally inside a single band.

---

## 2. Typography Hierarchy

| Role | Family | Scale / Tracking | Usage |
| :--- | :--- | :--- | :--- |
| **Display** | `Space Grotesk` | `clamp(2.1rem, 5.4vw, 4.75rem)`, `-0.03em` | Hero, section/page headings, monumental milestone figures |
| **Body** | `Inter` | `0.94rem–1.06rem`, line-height `1.65–1.75` | Editorial introductions, descriptions, form labels/content |
| **Technical / Meta** | `JetBrains Mono` | `0.65rem–0.78rem`, `0.14em–0.26em` uppercase | Eyebrows, nav links, provenance, credentials, indices |

---

## 3. Architectural Interface Language

Reusable primitives defined in `@layer components` of [globals.css](../src/styles/globals.css):

- **Navigation:** `.hf-nav-link`, razor-thin active underline, separated route buttons (`/achievements`, `/hackathons`)
- **Buttons & Actions:** `.hf-btn-primary` (solid emerald, `2px` radius), `.hf-btn-ghost` (hairline architectural outline)
- **Section Labels & Meta:** `.hf-eyebrow` (hairline prefix + uppercase mono), `.hf-meta`
- **Dividers & Surfaces:** `.hf-hairline`, `.hf-hairline-accent`, `.hf-grid-overlay`, `.hf-scrim-center`
- **Focus & Status:** `.hf-focus-ring` (high-contrast keyboard focus), `.hf-status-dot` (restrained active dot), `.hf-loading-bar` (1px emerald progress line)

### Design Anti-Patterns (Avoid)
- Generic `backdrop-blur` glassmorphism on every element
- Excessive neon drop shadows or pulsing glow stacks
- Rounded dashboard card grids (`rounded-2xl`) for editorial content
- Random floating shapes or decorative continuous GPU animations
- Invented metrics, badges, proficiency bars, or unverified claims

---

## 4. Motion Principles

- **Architectural deceleration:** `FRAMER_EASE.architectural` (`[0.22, 1, 0.36, 1]`) and GSAP `power3.out` / `expo.out` — zero bounce.
- **Controlled cadence:** Short staggers (`0.05s–0.12s`), single-shot scroll reveals (`once: true`), restrained hover lifts (`2px–4px`).
- **GPU discipline:** Animate only `transform` and `opacity`; pause WebGL rendering when the tab is hidden (`visibilitychange`).
- **Accessibility:** Always honor `prefers-reduced-motion: reduce` via `useReducedMotion()` and the global CSS clamp (`frameloop="demand"` on the persistent Canvas).

---

## 5. Architecture Boundaries & Phase 2 Notes

- **Single persistent WebGL Canvas:** [PortfolioCanvas.tsx](../src/components/3d/PortfolioCanvas.tsx) mounts once at the root across `/`, `/achievements`, and `/hackathons`. Never mount a second `<Canvas>`.
- **Camera & Scroll:** [ScrollCameraRig.tsx](../src/components/3d/ScrollCameraRig.tsx) and [sceneState.ts](../src/lib/sceneState.ts) use mutable refs with zero per-frame React re-renders.
- **Existing Technical Debt (deferred to Phase 2+):**
  - `AboutSection.tsx` and `ContactSection.tsx` still contain a few legacy `rounded-2xl` glass containers that can be migrated to open hairline primitives in Phase 2.
  - `src/components/3d/EmeraldSphere.tsx` is preserved untouched on disk (unused).
  - `@react-three/drei` remains listed in `package.json` with zero active imports in `src/`.
  - `vendor-three` (`~925 kB` raw / `243 kB` gzip) is lazy-loaded (triggers Vite's expected `>500 kB` reporter warning).
