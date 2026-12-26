import type { ProjectId } from '../lib/site.ts'

interface ProjectArtworkProps {
  variant: ProjectId
}

/**
 * Distinct domain-inspired SVG compositions matching each project's visual
 * identity inside the Hybrid Future palette:
 * - CyberShadow:    Emerald (#39FF14) & deep black — digital twin shield
 * - EventPilot AI:  Cyan (#00D9FF) & dark navy — 3-agent coordination loop
 * - DSSEduAI:       Violet (#A855F7) & subtle rose (#FF4D9D) — ascending roadmap
 * - Project Arise:  Obsidian & amber (#FF8A3D) — emerging private prototype spire
 *
 * Zero placeholder images, stock dashboards, or fabricated UI screenshots.
 */
export function ProjectArtwork({ variant }: ProjectArtworkProps) {
  switch (variant) {
    case 'cybershadow':
      return (
        <svg
          viewBox="0 0 480 220"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="cs-glow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#030504" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cs-shield" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#07190B" stopOpacity="0.78" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="#030504" />
          <rect width="480" height="220" fill="url(#cs-glow)" />

          {/* Architectural radar guides */}
          <circle cx="240" cy="110" r="88" stroke="rgba(57,255,20,0.1)" strokeDasharray="3 8" />
          <circle cx="240" cy="110" r="62" stroke="rgba(57,255,20,0.14)" />
          <line x1="56" y1="110" x2="424" y2="110" stroke="rgba(57,255,20,0.06)" />

          {/* Attack/defense twin paths */}
          <path
            d="M84 152 L148 118 L196 132 L240 110"
            stroke="rgba(57,255,20,0.44)"
            strokeWidth="1.2"
          />
          <path
            d="M396 68 L332 102 L284 88 L240 110"
            stroke="rgba(218,255,212,0.34)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M110 66 L176 82 L240 110 L312 142 L374 156"
            stroke="rgba(57,255,20,0.2)"
            strokeWidth="0.9"
          />

          {/* Central mirrored digital twin shield */}
          <polygon
            points="240,54 279,73 273,127 240,158 207,127 201,73"
            fill="url(#cs-shield)"
            stroke="rgba(57,255,20,0.72)"
            strokeWidth="1.15"
          />
          <line x1="240" y1="54" x2="240" y2="158" stroke="rgba(218,255,210,0.48)" strokeWidth="0.85" />
          <polygon
            points="240,76 260,87 255,118 240,136 225,118 220,87"
            fill="rgba(57,255,20,0.12)"
            stroke="rgba(57,255,20,0.48)"
            strokeWidth="0.85"
          />

          {[
            [84, 152, 3.2],
            [148, 118, 2.6],
            [196, 132, 2.4],
            [110, 66, 2.4],
            [176, 82, 2.8],
            [396, 68, 3.2],
            [332, 102, 2.6],
            [284, 88, 2.4],
            [312, 142, 2.8],
            [374, 156, 2.2],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#39FF14" fillOpacity="0.88" />
          ))}
          <circle cx="240" cy="108" r="4" fill="#F5F7FF" />
        </svg>
      )

    case 'eventpilot-ai':
      return (
        <svg
          viewBox="0 0 480 220"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="ep-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#04070D" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ep-node" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#061626" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="#04070D" />
          <rect width="480" height="220" fill="url(#ep-glow)" />

          {/* Outer coordination orbit */}
          <ellipse
            cx="240"
            cy="112"
            rx="138"
            ry="64"
            stroke="rgba(0,217,255,0.16)"
            strokeDasharray="3 7"
          />
          <circle cx="240" cy="112" r="70" stroke="rgba(0,217,255,0.2)" />

          {/* Three collaborating agent loop arcs */}
          <path
            d="M240 50 C294 58 328 104 308 148"
            stroke="rgba(0,217,255,0.68)"
            strokeWidth="1.3"
          />
          <path
            d="M308 148 C264 180 212 178 172 148"
            stroke="rgba(245,247,255,0.48)"
            strokeWidth="1.2"
          />
          <path
            d="M172 148 C152 102 186 58 240 50"
            stroke="rgba(0,217,255,0.46)"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />

          {/* Convergence triangle */}
          <polygon
            points="240,56 302,144 178,144"
            fill="rgba(0,217,255,0.045)"
            stroke="rgba(0,217,255,0.26)"
            strokeWidth="0.9"
          />

          {[
            [240, 50],
            [308, 148],
            [172, 148],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle
                cx={cx}
                cy={cy}
                r="16"
                fill="url(#ep-node)"
                stroke="rgba(0,217,255,0.75)"
                strokeWidth="1.15"
              />
              <circle cx={cx} cy={cy} r="4" fill="#00D9FF" />
            </g>
          ))}

          {/* Center orchestration core */}
          <circle cx="240" cy="112" r="8.5" fill="rgba(0,217,255,0.18)" stroke="#00D9FF" strokeWidth="1" />
          <circle cx="240" cy="112" r="2.8" fill="#F5F7FF" />
        </svg>
      )

    case 'dsseduai':
      return (
        <svg
          viewBox="0 0 480 220"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="de-glow" cx="62%" cy="38%" r="52%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#FF4D9D" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#05040A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="de-path" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#C084FC" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#FF4D9D" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="#05040A" />
          <rect width="480" height="220" fill="url(#de-glow)" />

          {/* Architectural background horizon guides */}
          {[56, 92, 128, 164].map((y) => (
            <line
              key={y}
              x1="64"
              y1={y}
              x2="416"
              y2={y}
              stroke="rgba(168,85,247,0.11)"
              strokeWidth="0.75"
            />
          ))}

          {/* Ascending learning roadmap curves */}
          <path
            d="M84 166 C146 166 154 128 214 128 C274 128 282 90 340 90 C368 90 382 72 396 58"
            stroke="url(#de-path)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M84 176 C158 176 178 144 236 144 C294 144 316 108 386 78"
            stroke="rgba(255,77,157,0.28)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />

          {/* Stepped glass milestone planes */}
          {[
            [114, 152, 52, 22],
            [194, 118, 56, 22],
            [276, 86, 56, 22],
            [356, 52, 50, 22],
          ].map(([x, y, w, h]) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="2"
              fill="rgba(168,85,247,0.08)"
              stroke="rgba(192,132,252,0.34)"
              strokeWidth="0.85"
            />
          ))}

          {[
            [84, 166, 3.2, '#A855F7'],
            [214, 128, 4, '#C084FC'],
            [340, 90, 4, '#E879F9'],
            [396, 58, 4.8, '#FF4D9D'],
          ].map(([cx, cy, r, fill]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx as number} cy={cy as number} r={(r as number) + 5} fill={fill as string} fillOpacity="0.16" />
              <circle cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} />
            </g>
          ))}
        </svg>
      )

    case 'project-arise':
      return (
        <svg
          viewBox="0 0 480 220"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="pa-glow" cx="50%" cy="68%" r="54%">
              <stop offset="0%" stopColor="#FF8A3D" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#6E2E0C" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#050404" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pa-apex" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#FFF0E5" stopOpacity="0.48" />
              <stop offset="45%" stopColor="#FF8A3D" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#140904" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id="pa-horizon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF8A3D" stopOpacity="0" />
              <stop offset="50%" stopColor="#FF8A3D" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FF8A3D" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="#050404" />
          <rect width="480" height="220" fill="url(#pa-glow)" />

          {/* Partially sealed concentric prototype arcs */}
          <path
            d="M128 154 A112 112 0 0 1 352 154"
            stroke="rgba(255,138,61,0.18)"
            strokeWidth="0.9"
            strokeDasharray="3 8"
          />
          <path
            d="M164 154 A76 76 0 0 1 316 154"
            stroke="rgba(255,138,61,0.34)"
            strokeWidth="1"
          />
          <path
            d="M198 154 A42 42 0 0 1 282 154"
            stroke="rgba(255,232,214,0.46)"
            strokeWidth="1.15"
          />

          {/* Obsidian prototype spire */}
          <polygon
            points="240,48 274,154 206,154"
            fill="url(#pa-apex)"
            stroke="rgba(255,138,61,0.58)"
            strokeWidth="1"
          />
          <line
            x1="240"
            y1="48"
            x2="240"
            y2="154"
            stroke="rgba(255,238,224,0.58)"
            strokeWidth="0.85"
          />

          {/* Horizon rule */}
          <line
            x1="64"
            y1="154"
            x2="416"
            y2="154"
            stroke="url(#pa-horizon)"
            strokeWidth="1.25"
          />

          <line x1="240" y1="24" x2="240" y2="38" stroke="rgba(255,138,61,0.68)" strokeWidth="1" />
          <circle cx="240" cy="48" r="3.4" fill="#FFF4EB" />
          <circle cx="240" cy="154" r="2.6" fill="#FF8A3D" fillOpacity="0.92" />
        </svg>
      )
  }
}

export default ProjectArtwork
