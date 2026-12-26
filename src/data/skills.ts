/**
 * Verified technical skills organized across core engineering domains.
 *
 * Provenance rule: Every entry below is backed either by the inspected public
 * repositories (CyberShadow, EventPilot AI, DSSEduAI), this portfolio's own
 * package manifest, or explicit owner confirmation for private projects
 * (without exposing private source code, URLs, or internal architecture).
 * No proficiency ratings, percentages, or unverified skills are included.
 */

export type SkillCategoryId =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'ai-ml'
  | 'cybersecurity'
  | 'cloud-serverless'
  | 'tools-platforms'

export interface VerifiedSkill {
  readonly name: string
  /** Where this technology is verified (public repo or this portfolio). */
  readonly verifiedIn: string
}

export interface SkillCategory {
  readonly id: SkillCategoryId
  readonly index: string
  readonly title: string
  readonly summary: string
  readonly items: readonly VerifiedSkill[]
  /** Explicit TODO note shown transparently where user confirmation is needed. */
  readonly todo?: string
}

export const SKILLS_CONTENT = {
  eyebrow: 'TECHNICAL STACK',
  heading: 'Skills & Verified Technologies',
  description:
    'Technologies used across my active projects and this portfolio. Proficiency ratings are intentionally omitted in favor of real shipped work.',
  categories: [
    {
      id: 'languages',
      index: '01',
      title: 'Programming Languages',
      summary: 'Core languages used across frontend interfaces, APIs, and scripts.',
      items: [
        { name: 'TypeScript', verifiedIn: 'CyberShadow, DSSEduAI, Portfolio' },
        { name: 'JavaScript', verifiedIn: 'EventPilot AI' },
        { name: 'Python', verifiedIn: 'CyberShadow, DSSEduAI' },
      ],
      todo: 'TODO: Add any other verified languages (e.g., C, C++, Java, SQL) you actively code in.',
    },
    {
      id: 'frontend',
      index: '02',
      title: 'Frontend Development',
      summary: 'Responsive web interfaces, styling systems, and interactive 3D graphics.',
      items: [
        { name: 'React', verifiedIn: 'CyberShadow, EventPilot AI, DSSEduAI, Portfolio' },
        { name: 'Vite', verifiedIn: 'CyberShadow, EventPilot AI, DSSEduAI, Portfolio' },
        { name: 'Tailwind CSS', verifiedIn: 'CyberShadow, EventPilot AI, DSSEduAI, Portfolio' },
        { name: 'HTML & CSS', verifiedIn: 'All web projects & Portfolio' },
        { name: 'Lucide React', verifiedIn: 'DSSEduAI, Portfolio' },
        { name: 'Three.js', verifiedIn: 'Portfolio' },
        { name: 'React Three Fiber', verifiedIn: 'Portfolio' },
        { name: 'GSAP', verifiedIn: 'Portfolio' },
        { name: 'Framer Motion', verifiedIn: 'Portfolio' },
      ],
    },
    {
      id: 'backend',
      index: '03',
      title: 'Backend Development',
      summary: 'Typed REST APIs, validation layers, and serverless endpoints.',
      items: [
        { name: 'FastAPI', verifiedIn: 'CyberShadow, DSSEduAI' },
        { name: 'Pydantic', verifiedIn: 'DSSEduAI' },
        { name: 'Vercel Serverless Functions', verifiedIn: 'EventPilot AI (/api/plan)' },
      ],
      todo: 'TODO: Confirm any additional backend runtimes or frameworks (e.g., Node.js, Express).',
    },
    {
      id: 'databases',
      index: '04',
      title: 'Databases',
      summary: 'Data persistence and serverless PostgreSQL integration.',
      items: [
        { name: 'Supabase (PostgreSQL)', verifiedIn: 'CyberShadow, DSSEduAI' },
        {
          name: 'Neon Serverless PostgreSQL',
          verifiedIn: 'Project Arise (private project)',
        },
      ],
    },
    {
      id: 'ai-ml',
      index: '05',
      title: 'AI and Machine Learning',
      summary: 'LLM integrations, reasoning workflows, and multi-agent application design.',
      items: [
        { name: 'Google Gemini API (@google/genai)', verifiedIn: 'CyberShadow, EventPilot AI, DSSEduAI' },
        { name: 'Multi-Agent Workflows', verifiedIn: 'EventPilot AI' },
      ],
      todo: 'TODO: Confirm any additional ML libraries, prompting tools, or model providers you use.',
    },
    {
      id: 'cybersecurity',
      index: '06',
      title: 'Cybersecurity',
      summary: 'Learning security fundamentals through safe, fictional simulation environments.',
      items: [
        {
          name: 'Attack & Defense Simulation Modeling',
          verifiedIn: 'CyberShadow',
        },
        {
          name: 'Ethical Hacking',
          verifiedIn: 'Owner-confirmed focus area',
        },
        {
          name: 'Linux',
          verifiedIn: 'Owner-confirmed focus area',
        },
        {
          name: 'Kali Linux',
          verifiedIn: 'Owner-confirmed focus area',
        },
      ],
      todo: 'TODO: Provide verified cybersecurity tools, labs, fundamentals, or certifications (none added without confirmation).',
    },
    {
      id: 'cloud-serverless',
      index: '07',
      title: 'Cloud Infrastructure & Serverless Computing',
      summary: 'Edge and serverless runtime platforms used in active projects.',
      items: [
        {
          name: 'Cloudflare Workers',
          verifiedIn: 'Project Arise (private project)',
        },
      ],
    },
    {
      id: 'tools-platforms',
      index: '08',
      title: 'Tools and Platforms',
      summary: 'Version control, deployment pipelines, package management, and linting.',
      items: [
        { name: 'Git', verifiedIn: 'Repository workflow' },
        { name: 'GitHub', verifiedIn: 'All public projects' },
        { name: 'Vercel', verifiedIn: 'CyberShadow, EventPilot AI, DSSEduAI' },
        { name: 'Render', verifiedIn: 'CyberShadow, DSSEduAI' },
        { name: 'npm', verifiedIn: 'Portfolio' },
        { name: 'ESLint', verifiedIn: 'Portfolio' },
      ],
    },
  ] satisfies readonly SkillCategory[],
} as const
