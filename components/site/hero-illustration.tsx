export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 640 460"
      fill="none"
      role="img"
      aria-label="Illustration of sorted recyclable glass, paper, plastic, and metal beside an electric EcoCycle collection cart"
      className="h-auto w-full rounded-3xl border border-[var(--border)] bg-[#e9f1ec]"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="640" y2="460" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3f8f5" />
          <stop offset="100%" stopColor="#dde9e2" />
        </linearGradient>
        <linearGradient id="cartBody" x1="250" y1="190" x2="540" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14704f" />
          <stop offset="100%" stopColor="#0c4833" />
        </linearGradient>
      </defs>

      <rect width="640" height="460" fill="url(#sky)" />
      {/* Soft morning sun arc */}
      <circle cx="515" cy="96" r="56" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="515" cy="96" r="34" fill="#d9ecdf" fillOpacity="0.8" />

      {/* Background architectural blocks */}
      <rect x="44" y="138" width="94" height="222" rx="12" fill="#d4e2da" />
      <rect x="152" y="102" width="110" height="258" rx="12" fill="#c7d9ce" />
      <rect x="278" y="158" width="76" height="202" rx="12" fill="#d9e6de" />

      {/* Subtle windows */}
      <g fill="#edf4f0">
        <rect x="172" y="128" width="18" height="24" rx="4" />
        <rect x="200" y="128" width="18" height="24" rx="4" />
        <rect x="228" y="128" width="18" height="24" rx="4" />
        <rect x="172" y="168" width="18" height="24" rx="4" />
        <rect x="200" y="168" width="18" height="24" rx="4" />
        <rect x="228" y="168" width="18" height="24" rx="4" />
        <rect x="64" y="164" width="16" height="22" rx="4" />
        <rect x="92" y="164" width="16" height="22" rx="4" />
      </g>

      {/* Botanical foliage behind cart */}
      <ellipse cx="482" cy="240" rx="68" ry="86" fill="#b4d2c0" />
      <ellipse cx="566" cy="264" rx="52" ry="70" fill="#99bfa8" />
      <path d="M518 360V196" stroke="#4f7560" strokeWidth="5" strokeLinecap="round" />
      <path d="M518 268C536 250 554 246 566 248" stroke="#4f7560" strokeWidth="3.5" strokeLinecap="round" />

      {/* Ground plane */}
      <rect x="0" y="352" width="640" height="108" fill="#c9dad0" />
      <ellipse cx="385" cy="364" rx="170" ry="15" fill="#9cb5a6" fillOpacity="0.45" />
      <ellipse cx="146" cy="368" rx="92" ry="10" fill="#9cb5a6" fillOpacity="0.38" />

      {/* Electric emerald pickup cart */}
      <rect x="242" y="218" width="224" height="106" rx="18" fill="url(#cartBody)" />
      <rect x="466" y="232" width="68" height="92" rx="14" fill="#17382b" />
      <path d="M476 246h42l12 30h-54v-30z" fill="#c4ded1" />
      <rect x="242" y="308" width="292" height="22" rx="8" fill="#10271e" />
      <circle cx="306" cy="340" r="28" fill="#112119" />
      <circle cx="306" cy="340" r="13" fill="#dce8e1" />
      <circle cx="486" cy="340" r="28" fill="#112119" />
      <circle cx="486" cy="340" r="13" fill="#dce8e1" />

      {/* Clean sorted cargo crates on top of cart */}
      <rect x="262" y="182" width="52" height="44" rx="8" fill="#d9b98c" />
      <rect x="272" y="192" width="32" height="5" rx="2.5" fill="#b99667" />
      <rect x="322" y="176" width="52" height="50" rx="8" fill="#89c2a8" />
      <rect x="336" y="160" width="12" height="18" rx="4" fill="#5da688" />
      <rect x="352" y="165" width="10" height="13" rx="3" fill="#b8dfd0" />
      <rect x="384" y="188" width="56" height="38" rx="8" fill="#8ba39d" />

      {/* Foreground recycling symbol mark on cart side */}
      <circle cx="354" cy="264" r="22" fill="white" fillOpacity="0.14" />
      <path
        d="M354 250l8 12h-5l-3-5-3 5h-5l8-12zm-12 20l4-6h4l-2 4h8l-2 4h-10a2 2 0 01-2-2zm24 0a2 2 0 01-2 2h-4l-3-5 4-2 2 3h1l-1-3 3-2 2 5a2 2 0 010 2z"
        fill="#f0f7f3"
      />

      {/* Foreground sorted bins */}
      {/* Paper bundle */}
      <rect x="64" y="294" width="60" height="62" rx="8" fill="#d9b98c" />
      <rect x="60" y="314" width="68" height="6" rx="3" fill="#f3ede2" />
      <rect x="74" y="280" width="40" height="16" rx="5" fill="#e6cfa9" />

      {/* Glass bin + bottles */}
      <rect x="134" y="280" width="44" height="76" rx="9" fill="#58a385" />
      <rect x="143" y="254" width="11" height="28" rx="4" fill="#9fd1bc" />
      <rect x="158" y="260" width="10" height="22" rx="3" fill="#d7ede3" />
      <rect x="134" y="302" width="44" height="4" fill="#3f8569" />

      {/* Metal & plastic bin */}
      <rect x="188" y="296" width="38" height="60" rx="8" fill="#6f877f" />
      <rect x="195" y="276" width="10" height="22" rx="3" fill="#b7c9c2" />
      <rect x="208" y="280" width="11" height="18" rx="3" fill="#dcebe5" />

      {/* Leaf accents */}
      <path d="M54 360c0-18 14-28 24-28-2 18-10 28-24 28z" fill="#3a8a68" />
      <path d="M582 356c0-20 16-30 28-30-3 20-12 30-28 30z" fill="#2c7a59" />
    </svg>
  );
}
