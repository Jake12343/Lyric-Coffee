export default function CoffeeBag({ className }) {
  return (
    <svg
      viewBox="0 0 360 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Lyric Coffee bag"
    >
      <defs>
        <linearGradient id="bagBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2a1d" />
          <stop offset="55%" stopColor="#2b1d14" />
          <stop offset="100%" stopColor="#1d130d" />
        </linearGradient>
        <linearGradient id="bagShine" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="labelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4ead9" />
          <stop offset="100%" stopColor="#e7d8bf" />
        </linearGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="180" cy="438" rx="120" ry="18" fill="#000" opacity="0.35" />

      {/* bag body */}
      <path
        d="M70 120 C70 90 92 70 122 70 H238 C268 70 290 90 290 120 V380 C290 412 264 438 232 438 H128 C96 438 70 412 70 380 Z"
        fill="url(#bagBody)"
        stroke="#4a362544"
        strokeWidth="1.5"
      />
      <path
        d="M70 120 C70 90 92 70 122 70 H238 C268 70 290 90 290 120 V380 C290 412 264 438 232 438 H128 C96 438 70 412 70 380 Z"
        fill="url(#bagShine)"
      />

      {/* fold top */}
      <path
        d="M96 70 C96 50 110 36 132 36 H228 C250 36 264 50 264 70"
        fill="none"
        stroke="#4a3625"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <rect x="92" y="64" width="176" height="26" rx="13" fill="#3a2a1d" stroke="#4a362566" />

      {/* valve */}
      <circle cx="180" cy="190" r="9" fill="#1a120c" stroke="#5a4530" strokeWidth="2" />

      {/* label */}
      <rect x="104" y="218" width="152" height="150" rx="14" fill="url(#labelGrad)" />
      <g transform="translate(180,250)" textAnchor="middle">
        <text y="0" fontFamily="Fraunces, Georgia, serif" fontSize="13" letterSpacing="3" fill="#9c7c54">
          EST. LYRIC
        </text>
        <text y="34" fontFamily="Fraunces, Georgia, serif" fontSize="30" fill="#2b1d14" fontStyle="italic">
          Lyric
        </text>
        <text y="58" fontFamily="Fraunces, Georgia, serif" fontSize="18" fill="#2b1d14" letterSpacing="2">
          COFFEE
        </text>
        <line x1="-46" y1="76" x2="46" y2="76" stroke="#c9a878" strokeWidth="1.5" />
        <text y="98" fontFamily="Inter, sans-serif" fontSize="11" letterSpacing="2" fill="#8a7866">
          SINGLE ORIGIN · 12oz
        </text>
      </g>

      {/* stitch lines */}
      <line x1="86" y1="400" x2="274" y2="400" stroke="#4a3625" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.6" />
    </svg>
  );
}
