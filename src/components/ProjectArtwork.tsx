import type { ProjectId } from '../lib/site.ts'

interface ProjectArtworkProps {
  variant: ProjectId
}

/**
 * Abstract, domain-inspired emerald SVG visuals unique to each project.
 * Zero placeholder images or fabricated UI screenshots.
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
            <radialGradient id="cs-glow" cx="50%" cy="50%" r="45%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#030504" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cs-shield" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#081C0B" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="url(#cs-glow)" />

          {/* Subtle radar rings */}
          <circle cx="240" cy="110" r="88" stroke="rgba(57,255,20,0.09)" strokeDasharray="3 8" />
          <circle cx="240" cy="110" r="62" stroke="rgba(57,255,20,0.12)" />

          {/* Attack/defense twin paths */}
          <path
            d="M84 152 L148 118 L196 132 L240 110"
            stroke="rgba(57,255,20,0.38)"
            strokeWidth="1.2"
          />
          <path
            d="M396 68 L332 102 L284 88 L240 110"
            stroke="rgba(196,255,184,0.32)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M110 66 L176 82 L240 110 L312 142 L374 156"
            stroke="rgba(57,255,20,0.18)"
            strokeWidth="0.9"
          />

          {/* Central mirrored digital twin shield */}
          <polygon
            points="240,56 278,74 272,126 240,156 208,126 202,74"
            fill="url(#cs-shield)"
            stroke="rgba(57,255,20,0.68)"
            strokeWidth="1.1"
          />
          <line x1="240" y1="56" x2="240" y2="156" stroke="rgba(218,255,210,0.45)" strokeWidth="0.8" />
          <polygon
            points="240,76 259,86 255,118 240,136 225,118 221,86"
            fill="rgba(57,255,20,0.1)"
            stroke="rgba(57,255,20,0.45)"
            strokeWidth="0.8"
          />

          {/* Network nodes */}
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
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#39FF14" fillOpacity="0.85" />
          ))}
          <circle cx="240" cy="108" r="4" fill="#E6FFE0" />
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
            <radialGradient id="ep-glow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#030504" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ep-node" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#071509" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="url(#ep-glow)" />

          {/* Outer timing orbit */}
          <ellipse
            cx="240"
            cy="112"
            rx="132"
            ry="62"
            stroke="rgba(57,255,20,0.12)"
            strokeDasharray="3 7"
          />
          <circle cx="240" cy="112" r="70" stroke="rgba(57,255,20,0.16)" />

          {/* Three collaborating agent loop arcs */}
          <path
            d="M240 52 C292 60 326 104 306 146"
            stroke="rgba(57,255,20,0.58)"
            strokeWidth="1.2"
          />
          <path
            d="M306 146 C262 178 214 176 174 146"
            stroke="rgba(196,255,184,0.44)"
            strokeWidth="1.2"
          />
          <path
            d="M174 146 C154 102 188 60 240 52"
            stroke="rgba(57,255,20,0.42)"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />

          {/* Convergence triangle */}
          <polygon
            points="240,56 302,144 178,144"
            fill="rgba(57,255,20,0.035)"
            stroke="rgba(57,255,20,0.2)"
            strokeWidth="0.8"
          />

          {/* Three agent nodes */}
          {[
            [240, 52],
            [306, 146],
            [174, 146],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle
                cx={cx}
                cy={cy}
                r="16"
                fill="url(#ep-node)"
                stroke="rgba(57,255,20,0.68)"
                strokeWidth="1.1"
              />
              <circle cx={cx} cy={cy} r="4" fill="#39FF14" />
            </g>
          ))}

          {/* Center orchestration core */}
          <circle cx="240" cy="112" r="8" fill="rgba(57,255,20,0.16)" stroke="#39FF14" strokeWidth="0.9" />
          <circle cx="240" cy="112" r="2.6" fill="#E6FFE0" />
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
            <radialGradient id="de-glow" cx="62%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#030504" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="de-path" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.2" />
              <stop offset="65%" stopColor="#39FF14" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#D7FFD0" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="url(#de-glow)" />

          {/* Architectural background horizon guides */}
          {[56, 92, 128, 164].map((y) => (
            <line
              key={y}
              x1="64"
              y1={y}
              x2="416"
              y2={y}
              stroke="rgba(57,255,20,0.08)"
              strokeWidth="0.75"
            />
          ))}

          {/* Ascending roadmap curves */}
          <path
            d="M84 166 C146 166 154 128 214 128 C274 128 282 90 340 90 C368 90 382 72 396 58"
            stroke="url(#de-path)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M84 176 C158 176 178 144 236 144 C294 144 316 108 386 78"
            stroke="rgba(57,255,20,0.22)"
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
              rx="4"
              fill="rgba(57,255,20,0.05)"
              stroke="rgba(57,255,20,0.26)"
              strokeWidth="0.85"
            />
          ))}

          {/* Milestone vertices */}
          {[
            [84, 166, 3.2],
            [214, 128, 4],
            [340, 90, 4],
            [396, 58, 4.8],
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r + 5} fill="rgba(57,255,20,0.12)" />
              <circle cx={cx} cy={cy} r={r} fill="#39FF14" />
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
            <radialGradient id="pa-glow" cx="50%" cy="68%" r="52%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#1A6E12" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#030504" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pa-apex" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#E6FFE0" stopOpacity="0.52" />
              <stop offset="45%" stopColor="#39FF14" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#061409" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="pa-horizon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0" />
              <stop offset="50%" stopColor="#39FF14" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#39FF14" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="480" height="220" fill="url(#pa-glow)" />

          {/* Emerging concentric horizon arcs */}
          <path
            d="M128 154 A112 112 0 0 1 352 154"
            stroke="rgba(57,255,20,0.14)"
            strokeWidth="0.9"
            strokeDasharray="3 8"
          />
          <path
            d="M164 154 A76 76 0 0 1 316 154"
            stroke="rgba(57,255,20,0.28)"
            strokeWidth="1"
          />
          <path
            d="M198 154 A42 42 0 0 1 282 154"
            stroke="rgba(198,255,186,0.42)"
            strokeWidth="1.1"
          />

          {/* Ascending geometric spire / prism */}
          <polygon
            points="240,48 274,154 206,154"
            fill="url(#pa-apex)"
            stroke="rgba(57,255,20,0.52)"
            strokeWidth="0.95"
          />
          <line
            x1="240"
            y1="48"
            x2="240"
            y2="154"
            stroke="rgba(228,255,222,0.55)"
            strokeWidth="0.8"
          />

          {/* Horizon line */}
          <line
            x1="64"
            y1="154"
            x2="416"
            y2="154"
            stroke="url(#pa-horizon)"
            strokeWidth="1.2"
          />

          {/* Delicate upward vector ticks */}
          <line x1="240" y1="24" x2="240" y2="38" stroke="rgba(57,255,20,0.65)" strokeWidth="1" />
          <circle cx="240" cy="48" r="3.4" fill="#E6FFE0" />
          <circle cx="240" cy="154" r="2.6" fill="#39FF14" fillOpacity="0.9" />
        </svg>
      )
  }
}

export default ProjectArtwork
