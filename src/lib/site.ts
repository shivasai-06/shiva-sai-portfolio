export interface NavItem {
  readonly label: string
  readonly href: `#${string}`
  readonly id: string
}

export interface RouteNavItem {
  readonly label: string
  readonly href: '/achievements' | '/hackathons'
}

export const SITE_CONFIG = {
  name: 'Shiva Sai',
  wordmark: 'SHIVA SAI',
  role: 'Full-Stack Developer & AI Enthusiast',
  availability: 'AVAILABLE FOR INTERNSHIPS & FREELANCE',
  email: 'shivasai.d.06@gmail.com',
  emailHref: 'mailto:shivasai.d.06@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/shiva-sai-5a811b3ab/',
  githubUrl: 'https://github.com/shivasai-06',
  whatsapp: '+91 8500624766',
  whatsappHref: 'https://wa.me/918500624766',
  resumeUrl: '/resume/Shiva-Sai-Resume.pdf',
  resumeFileName: 'Shiva-Sai-Resume.pdf',
  introStorageKey: 'shiva-sai-portfolio:intro-seen',
} as const

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Education', href: '#education', id: 'education' },
  { label: 'Contact', href: '#contact', id: 'contact' },
] as const

export const ROUTE_NAV_ITEMS: readonly RouteNavItem[] = [
  { label: 'Achievements', href: '/achievements' },
  { label: 'Hackathons', href: '/hackathons' },
] as const

export const HERO_CONTENT = {
  headline: 'Building Digital Experiences That Matter.',
  description:
    "I'm Shiva Sai, a Full-Stack Developer and AI enthusiast who enjoys turning ideas into useful, interactive digital products.",
  primaryCta: {
    label: 'Explore My Work',
    href: '#projects',
  },
  secondaryCta: {
    label: "Let's Connect",
    href: '#contact',
  },
} as const

export const ABOUT_CONTENT = {
  eyebrow: 'GET TO KNOW ME',
  heading: 'A Little About Me',
  paragraphs: [
    "I'm Dubbula Shiva Sai (Shiva Sai), a B.Tech student and Full-Stack Developer & AI Enthusiast with a strong interest in full-stack web development, artificial intelligence, and cybersecurity. I enjoy breaking down ideas through creative problem-solving and practical development.",
    'Whether building responsive interfaces and backends, connecting AI-powered tools through meaningful integrations, or studying security fundamentals, I keep learning through hands-on projects and experimentation to create reliable, safer digital experiences.',
  ],
  mindset: [
    {
      index: '01',
      title: 'Full-Stack Development',
      description: 'Building useful and responsive web applications.',
      accentPosition: 'from-accent/[0.10] via-transparent to-transparent',
      accentOrigin: 'bg-[radial-gradient(circle_at_12%_0%,rgba(57,255,20,0.14),transparent_58%)]',
    },
    {
      index: '02',
      title: 'AI Exploration',
      description: 'Exploring AI-powered tools and intelligent applications.',
      accentPosition: 'from-transparent via-accent/[0.08] to-transparent',
      accentOrigin: 'bg-[radial-gradient(circle_at_88%_10%,rgba(57,255,20,0.16),transparent_60%)]',
    },
    {
      index: '03',
      title: 'Cybersecurity',
      description: 'Learning security fundamentals and building safer digital experiences.',
      accentPosition: 'from-transparent via-transparent to-accent/[0.10]',
      accentOrigin: 'bg-[radial-gradient(circle_at_50%_100%,rgba(57,255,20,0.14),transparent_62%)]',
    },
  ],
  details: [
    {
      id: 'education',
      label: 'Education',
      value: 'B.Tech Student',
    },
    {
      id: 'languages',
      label: 'Languages',
      value: 'English, Hindi, Telugu',
    },
    {
      id: 'focus',
      label: 'Focus',
      value: 'Full-Stack Development • AI • Cybersecurity',
    },
  ],
} as const

export type ProjectId =
  | 'cybershadow'
  | 'eventpilot-ai'
  | 'dsseduai'
  | 'project-arise'

export interface ProjectItem {
  readonly id: ProjectId
  readonly index: string
  readonly name: string
  readonly tagline: string
  readonly taglineLabel?: string
  readonly description: string
  readonly techStack: readonly string[]
  readonly liveDemoUrl?: string
  readonly repoUrl?: string
  readonly status?: string
  readonly isPrivate?: boolean
}

export const PROJECTS_CONTENT = {
  eyebrow: 'SELECTED WORK',
  heading: 'Projects That Bring Ideas to Life',
  description:
    "A collection of projects I've built through experimentation, problem-solving, and continuous learning.",
  items: [
    {
      id: 'cybershadow',
      index: '01',
      name: 'CyberShadow',
      tagline:
        'A cybersecurity platform focused on making digital security smarter and more accessible.',
      description:
        'AI-powered digital twin for safe cyberattack simulation, security analysis, and counterfactual defense testing using fictional identities and a deterministic simulation engine.',
      techStack: [
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Python',
        'FastAPI',
        'Gemini API',
        'Supabase',
      ],
      liveDemoUrl: 'https://cyber-shadow-eight.vercel.app/',
      repoUrl: 'https://github.com/shivasai-06/CyberShadow',
    },
    {
      id: 'eventpilot-ai',
      index: '02',
      name: 'EventPilot AI',
      tagline:
        'An AI-powered event management platform designed to simplify planning and coordination.',
      description:
        'Multi-agent AI event planning web app where three specialized agents collaborate with a revision loop to generate budgets, schedules, checklists, and risk audits.',
      techStack: [
        'React',
        'JavaScript',
        'Vite',
        'Tailwind CSS',
        'Gemini API',
      ],
      liveDemoUrl: 'https://eventpilot-ai-navy.vercel.app/',
      repoUrl: 'https://github.com/shivasai-06/EventPilot-AI',
    },
    {
      id: 'dsseduai',
      index: '03',
      name: 'DSSEduAI',
      tagline:
        'An AI-driven educational platform built to make learning and academic support smarter.',
      description:
        'AI-powered personalized learning and skill gap platform that assesses student skills, builds tailored learning roadmaps, and features the context-aware EduAI Mentor.',
      techStack: [
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Python',
        'FastAPI',
        'Gemini API',
        'Supabase',
      ],
      liveDemoUrl: 'https://dsseduai.vercel.app/',
      repoUrl: 'https://github.com/shivasai-06/DSSEduAI',
    },
    {
      id: 'project-arise',
      index: '04',
      name: 'Project Arise',
      taglineLabel: 'Vision',
      tagline:
        'An ambitious AI agent inspired by JARVIS and Ultron, exploring intelligent assistance, autonomous decision-making and next-generation AI capabilities.',
      description: 'An ongoing project currently under development.',
      techStack: [],
      status: 'IN DEVELOPMENT',
      isPrivate: true,
    },
  ] satisfies readonly ProjectItem[],
} as const

export const CONTACT_CONTENT = {
  eyebrow: "LET'S CONNECT",
  heading: "Have an Idea? Let's Build Something Great",
  description:
    "I'm always interested in connecting with people, exploring opportunities, and building meaningful digital experiences.",
  availability: 'OPEN TO INTERNSHIPS & FREELANCE PROJECTS',
  closingLine: 'Thanks for stopping by.',
  copyright: '© 2026 Shiva Sai. Built with curiosity and code.',
  channels: [
    {
      id: 'email',
      label: 'Email',
      value: SITE_CONFIG.email,
      href: SITE_CONFIG.emailHref,
      external: false,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: SITE_CONFIG.whatsapp,
      href: SITE_CONFIG.whatsappHref,
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/shiva-sai-5a811b3ab',
      href: SITE_CONFIG.linkedinUrl,
      external: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/shivasai-06',
      href: SITE_CONFIG.githubUrl,
      external: true,
    },
  ],
} as const

export const CLOSING_QUOTE_CONTENT = {
  quote:
    "This is only the beginning. I'm constantly exploring new ideas, planning ambitious projects, and finding new ways to combine existing technologies through meaningful integrations to build something more powerful, useful, and innovative. The bigger vision is to create something of my own that makes a difference.",
  attribution: 'Shiva Sai',
} as const
