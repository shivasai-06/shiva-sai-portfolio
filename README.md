# Dubbula Shiva Sai — Full-Stack Developer & AI Enthusiast

Personal developer portfolio of **Dubbula Shiva Sai (Shiva Sai)** designed around the **Hybrid Future** visual direction (*Cinematic Architecture × Sci-Fi Intelligence*) — built with React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, GSAP, and Framer Motion over a single persistent WebGL universe.

> **Live Portfolio:** [https://shiva-sai-portfolio.vercel.app](https://shiva-sai-portfolio.vercel.app)

---

## Key Features

- **Hybrid Future Design System** — Centralized CSS & TypeScript tokens (`globals.css`, `designTokens.ts`, `motion.ts`, `docs/DESIGN_SYSTEM.md`) uniting obsidian black (`#030504`), subtle navy depth, electric emerald (`#39FF14`), cyber cyan (`#00D9FF`), intelligence violet (`#A855F7`), and architectural white (`#F5F7FF`).
- **Single Persistent 3D World** — One lazy-loaded full-viewport WebGL `<Canvas>` (`PortfolioCanvas.tsx`) driving a smooth Catmull-Rom scroll camera (`ScrollCameraRig.tsx`), GLSL topographic corridor, interactive **SHIVA SAI** particle morph identity, About architectural planes, 4-act physical project showcase, and Contact horizon eclipse — with WebGL fallback, tab-visibility pausing, and `prefers-reduced-motion` support.
- **Dedicated Pages & Cinematic Transitions** — Client-side History API routing with animated architectural transitions (`PageTransition.tsx`) for:
  - `/` — Hero, About, Skills, Projects, Education, Developer Terminal, Contact & Closing Statement
  - `/achievements` — **Achievement Vault** highlighting verified milestones, `Top 100`, `100K Milestone`, `CampusCrew Ambassador — JNTUH`, and `Adobe University Hackathon 2026`
  - `/hackathons` — **Hackathon Archive** with filtering (`All`, `Recognitions`, `Participation`) across all 9 verified participation records
- **Ctrl + K / ⌘ + K Command Center** — Accessible quick-navigation modal (`CommandCenter.tsx`) with live search, arrow-key/Enter navigation, input-field shortcut protection, and focus restoration.
- **Interactive Developer Terminal** — Safe, read-only browser shell (`DeveloperTerminal.tsx`) supporting `help`, `about`, `skills`, `projects`, `education`, `achievements`, `hackathons`, `contact`, `github`, `linkedin`, `resume`, `clear`, `whoami`, `ls`, and `date` with command history and `Tab` autocomplete.
- **Interactive Technology Constellation** — Accessible SVG + DOM constellation (`TechnologyConstellation.tsx`) displaying all 30 verified skills across 8 domains with category filters, provenance inspection, and connected-technology highlighting.
- **Web3Forms Contact Form** — Client-side validation, loading/success/error states, honeypot (`botcheck`) protection, cooldown guard, and `AbortController` cleanup.
- **ATS-Friendly Downloadable Resume** — Single-page recruiter-ready PDF (`public/resume/Shiva-Sai-Resume.pdf`) with selectable text and clickable links, accessible from About, the Command Center, and the Developer Terminal (`resume` command).
- **Verified Certificates Integration** — Direct viewing for all 10 verified, privacy-redacted public certificate assets (9 PDFs opening in a new tab + 1 high-resolution PNG inside an accessible lightbox modal `CertificateViewerModal.tsx`).

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **3D Graphics:** Three.js, React Three Fiber *(custom `PMREMGenerator` dark-studio reflections)*
- **Animation:** GSAP (`ScrollTrigger`, `@gsap/react`), Framer Motion
- **Icons:** Lucide React + lightweight inline brand SVGs
- **Contact Delivery:** Web3Forms API
- **Tooling:** ESLint 10, `typescript-eslint`, npm

---

## Featured Projects

| Project | Description | Stack | Links |
| --- | --- | --- | --- |
| **CyberShadow** | AI-powered digital twin for safe cyberattack simulation, security analysis, and counterfactual defense testing using fictional identities and a deterministic simulation engine. | React, TypeScript, Tailwind CSS, Python, FastAPI, Gemini API, Supabase | [Live Demo](https://cyber-shadow-eight.vercel.app/) · [GitHub](https://github.com/shivasai-06/CyberShadow) |
| **EventPilot AI** | Multi-agent AI event planning web app where three specialized agents collaborate with a revision loop to generate budgets, schedules, checklists, and risk audits. | React, JavaScript, Vite, Tailwind CSS, Gemini API | [Live Demo](https://eventpilot-ai-navy.vercel.app/) · [GitHub](https://github.com/shivasai-06/EventPilot-AI) |
| **DSSEduAI** | AI-powered personalized learning and skill gap platform that assesses student skills, builds tailored learning roadmaps, and features the context-aware EduAI Mentor. | React, TypeScript, Tailwind CSS, Python, FastAPI, Gemini API | [Live Demo](https://dsseduai.vercel.app/) · [GitHub](https://github.com/shivasai-06/DSSEduAI) |
| **Project Arise** | An ongoing project currently under development. | — | _In Development (Private Repository)_ |

---

## Architecture Overview

```text
shiva-sai-portfolio/
├── docs/DESIGN_SYSTEM.md           # Hybrid Future tokens, motion & rules
├── public/
│   ├── certificates/               # 10 verified, privacy-redacted public certificates
│   ├── resume/Shiva-Sai-Resume.pdf # ATS-friendly 1-page PDF resume
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── 3d/                     # Single persistent Canvas & environments
│   │   ├── animations/             # LoadingScreen & PageTransition
│   │   ├── CertificateViewerModal.tsx # Accessible image certificate lightbox
│   │   ├── CommandCenter.tsx       # Ctrl+K / Cmd+K palette
│   │   ├── DeveloperTerminal.tsx   # Read-only portfolio shell
│   │   ├── ExploreLinksStrip.tsx   # Route links to /achievements & /hackathons
│   │   ├── Navbar.tsx              # Architectural header & progress bar
│   │   ├── ProjectArtwork.tsx      # Domain-matched SVG artwork
│   │   ├── ResumeView.tsx          # Print-ready resume view
│   │   └── TechnologyConstellation.tsx
│   ├── data/                       # skills, profile, caseStudies, resume
│   ├── hooks/                      # useReducedMotion, useScrollAnimation
│   ├── lib/                        # designTokens, motion, gsap, sceneState, site, features/
│   ├── pages/                      # AchievementsPage, HackathonsPage
│   ├── sections/                   # Hero, About, Skills, Projects, Education, Contact, ClosingQuote
│   ├── styles/globals.css          # Tailwind v4 @theme & .hf-* primitives
│   └── App.tsx
├── vercel.json                     # SPA rewrites for /achievements & /hackathons
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm

### Installation & Local Development

```bash
git clone https://github.com/shivasai-06/shiva-sai-portfolio.git
cd shiva-sai-portfolio
npm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

### Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Type-check and build production assets into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Environment Variables

The contact form uses [Web3Forms](https://web3forms.com/) to deliver messages from the client.

1. Create a free access key at [web3forms.com](https://web3forms.com/).
2. Add it to `.env.local`:

   ```env
   VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key_here
   ```

3. Restart `npm run dev` after editing `.env.local`.
4. Add `VITE_WEB3FORMS_ACCESS_KEY` to your hosting provider's environment variables (e.g., Vercel) before deploying.

> `.env.local` is excluded via `.gitignore` to prevent accidentally committing the access key to source control. Note that Vite variables prefixed with `VITE_` are included in the client-side bundle. Web3Forms access keys are designed for frontend usage; do not use this pattern for private server-side secrets.

---

## Contact

- **Email:** [shivasai.d.06@gmail.com](mailto:shivasai.d.06@gmail.com)
- **WhatsApp:** [+91 8500624766](https://wa.me/918500624766)
- **LinkedIn:** [linkedin.com/in/shiva-sai-5a811b3ab](https://www.linkedin.com/in/shiva-sai-5a811b3ab/)
- **GitHub:** [github.com/shivasai-06](https://github.com/shivasai-06)

Open to internships and freelance projects.

---

## License

No separate `LICENSE` file is included. All code and content remain © 2026 Shiva Sai.
