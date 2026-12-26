# Shiva Sai — Full-Stack Developer & AI Enthusiast

Personal 3D developer portfolio built with React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, GSAP, and Framer Motion — featuring a deep black (`#030504`) and electric-green (`#39FF14`) visual identity, an interactive emerald glass sphere, and a focus on full-stack development, artificial intelligence, and cybersecurity.

> **Live Portfolio:** _Coming soon — deployment on Vercel pending._

---

## Key Features

- **Premium Dark Aesthetic** — Deep black (`#030504`) backdrop paired with electric-green (`#39FF14`) accents, subtle glass panels, and crisp typography (`Space Grotesk`, `Inter`, and `JetBrains Mono`).
- **Interactive 3D Emerald Sphere** — Custom Three.js / React Three Fiber centerpiece with translucent emerald glass physics, GLSL Fresnel rim lighting, procedural `PMREMGenerator` studio reflections (no external HDR downloads), drifting particles, subtle pointer tilt, scroll-linked motion, and a matching CSS/SVG fallback if WebGL is unavailable.
- **Cinematic Loading Screen** — Brief GSAP-powered emerald shard intro with a **Skip intro** button, `Escape` key dismissal, and `sessionStorage` gating so it plays once per browser session.
- **Smooth Animations** — Scroll-triggered reveals powered by GSAP (`ScrollTrigger` + `@gsap/react`) and tactile UI interactions with Framer Motion.
- **Responsive Design & Navigation** — Optimized for mobile, tablet, and desktop viewports with a fixed translucent navbar, active-section tracking, and an accessible mobile drawer.
- **Core Sections** — Dedicated **Hero**, **About**, **Projects**, and **Contact** sections, plus a clean footer with a **Back to Top** control.
- **Web3Forms Contact Form** — Client-side validation, loading/success/error states, honeypot (`botcheck`) spam protection, and submission cooldown with no custom backend required.
- **Accessibility & Reduced Motion** — Semantic HTML landmarks, skip-to-content link, visible keyboard focus indicators, ARIA attributes, and full `prefers-reduced-motion` support across CSS, GSAP, Framer Motion, and Three.js (pausing the 3D render loop when off-screen or under reduced motion).

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **3D Graphics:** Three.js, React Three Fiber
- **Animation:** GSAP (`ScrollTrigger`, `@gsap/react`), Framer Motion
- **Icons:** Lucide React (plus lightweight inline SVGs for brand icons)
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

## Project Structure

```text
shiva-sai-portfolio/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── 3d/
│   │   │   └── EmeraldSphere.tsx
│   │   ├── animations/
│   │   │   └── LoadingScreen.tsx
│   │   ├── Navbar.tsx
│   │   ├── ProjectArtwork.tsx
│   │   └── SocialIcons.tsx
│   ├── hooks/
│   │   ├── useReducedMotion.ts
│   │   └── useScrollAnimation.ts
│   ├── lib/
│   │   ├── gsap.ts
│   │   ├── motion.ts
│   │   ├── scroll.ts
│   │   └── site.ts
│   ├── sections/
│   │   ├── AboutSection.tsx
│   │   ├── ContactSection.tsx
│   │   ├── HeroSection.tsx
│   │   └── ProjectsSection.tsx
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/shivasai-06/shiva-sai-portfolio.git
cd shiva-sai-portfolio

# 2. Install dependencies
npm install

# 3. Set up environment variables (see below)
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Environment Variables

The contact form uses [Web3Forms](https://web3forms.com/) to deliver messages directly from the client without a custom backend.

1. Create your own free access key at [web3forms.com](https://web3forms.com/).
2. Copy `.env.example` to `.env.local` and add your key:

   ```env
   VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key_here
   ```

3. Restart `npm run dev` after updating `.env.local`.
4. When deploying (e.g., to Vercel), add `VITE_WEB3FORMS_ACCESS_KEY` under your project's **Environment Variables** settings.

> `.env.local` is excluded via `.gitignore` to prevent accidentally committing the access key to source control. Note that Vite variables prefixed with `VITE_` are included in the client-side bundle. Web3Forms access keys are designed for frontend usage; do not use this pattern for private server-side secrets.

---

## Contact

- **Email:** [shivasai.d.06@gmail.com](mailto:shivasai.d.06@gmail.com)
- **LinkedIn:** [linkedin.com/in/shiva-sai-5a811b3ab](https://www.linkedin.com/in/shiva-sai-5a811b3ab/)
- **GitHub:** [github.com/shivasai-06](https://github.com/shivasai-06)

Open to internships and freelance projects.

---

## License

This repository is currently unlicensed — no separate `LICENSE` file is included. All content and code remain © 2026 Shiva Sai unless otherwise specified. Please contact the author before reusing or redistributing.
