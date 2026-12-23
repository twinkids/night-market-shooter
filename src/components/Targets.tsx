import React from 'react';

export function HangingLantern({
  color = 'red',
  className = '',
  slow = false,
}: {
  color?: 'red' | 'gold';
  className?: string;
  slow?: boolean;
}) {
  const bodyFill = color === 'red' ? '#e03e2d' : '#f5b316';
  const bodyDark = color === 'red' ? '#ad2619' : '#c98200';
  const glowColor = color === 'red' ? 'rgba(255, 110, 64, 0.35)' : 'rgba(255, 214, 70, 0.35)';

  return (
    <div
      className={`pointer-events-none select-none ${slow ? 'animate-lantern-sway-slow' : 'animate-lantern-sway'} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 96" className="w-full h-full drop-shadow-lg" fill="none">
        <defs>
          <radialGradient id={`lg-${color}`} cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.92" />
            <stop offset="55%" stopColor={bodyFill} />
            <stop offset="100%" stopColor={bodyDark} />
          </radialGradient>
        </defs>
        {/* Cord */}
        <line x1="32" y1="0" x2="32" y2="14" stroke="#5a2e14" strokeWidth="3" />
        {/* Soft aura */}
        <circle cx="32" cy="40" r="28" fill={glowColor} />
        {/* Top cap */}
        <rect x="20" y="13" width="24" height="6" rx="3" fill="#4a2610" stroke="#f5c75d" strokeWidth="1.5" />
        {/* Lantern body */}
        <ellipse cx="32" cy="40" rx="21" ry="24" fill={`url(#lg-${color})`} stroke="#7a1c12" strokeWidth="1.5" />
        {/* Ribs */}
        <ellipse cx="32" cy="40" rx="11" ry="24" stroke="#fff3d1" strokeOpacity="0.35" strokeWidth="1.2" />
        <line x1="32" y1="16" x2="32" y2="64" stroke="#fff3d1" strokeOpacity="0.3" strokeWidth="1.2" />
        {/* Bottom cap */}
        <rect x="20" y="61" width="24" height="6" rx="3" fill="#4a2610" stroke="#f5c75d" strokeWidth="1.5" />
        {/* Tassel */}
        <line x1="32" y1="67" x2="32" y2="75" stroke="#d93829" strokeWidth="2.5" />
        <circle cx="32" cy="75" r="3" fill="#f5c75d" />
        <path d="M27 92L30 76H34L37 92L32 89L27 92Z" fill="#d93829" />
      </svg>
    </div>
  );
}

export function CanTargetSVG({
  variant = 0,
  fallen = false,
}: {
  variant?: number;
  fallen?: boolean;
}) {
  const palettes = [
    { body: '#e53935', stripe: '#fff5e1', dark: '#a91f1c', accent: '#ffca28' }, // 蘋果汽水紅
    { body: '#1e88e5', stripe: '#e3f2fd', dark: '#0d5699', accent: '#80deea' }, // 彈珠汽水藍
    { body: '#f59e0b', stripe: '#fff8e1', dark: '#b45309', accent: '#fde047' }, // 冬瓜茶金
  ];
  const p = palettes[variant % palettes.length];

  return (
    <svg viewBox="0 0 80 102" className="w-full h-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.45)]" fill="none">
      {/* Ground contact shadow */}
      <ellipse cx="40" cy="95" rx="26" ry="5" fill="#2b1407" fillOpacity="0.45" />
      {/* Can cylinder */}
      <rect x="14" y="14" width="52" height="78" rx="9" fill={p.body} stroke="#3a2010" strokeWidth="3.5" />
      {/* Metallic side shade */}
      <path d="M54 16H57C61 16 64 19 64 23V83C64 87 61 90 57 90H54V16Z" fill={p.dark} fillOpacity="0.45" />
      {/* Gloss highlight */}
      <rect x="20" y="21" width="7" height="62" rx="3.5" fill="#ffffff" fillOpacity="0.32" />
      {/* Decorative belly band */}
      <rect x="15" y="34" width="50" height="38" fill={p.stripe} stroke="#3a2010" strokeWidth="2.2" />
      {/* Star emblem strip */}
      <rect x="15" y="34" width="50" height="7" fill={p.accent} />
      {/* Rim top */}
      <ellipse cx="40" cy="15" rx="26" ry="7.5" fill="#dfe6e9" stroke="#3a2010" strokeWidth="3.5" />
      <ellipse cx="40" cy="14" rx="18" ry="4" fill="#b2bec3" stroke="#636e72" strokeWidth="1.5" />
      {/* Pull tab */}
      <ellipse cx="43" cy="14" rx="6" ry="2.2" fill="#f8fafc" stroke="#3a2010" strokeWidth="1.4" />
      {/* Bottom rim */}
      <path d="M16 86C22 93 58 93 64 86" stroke="#dfe6e9" strokeWidth="4" strokeLinecap="round" />

      {/* Cute face */}
      {fallen ? (
        <g stroke="#3a2010" strokeWidth="3" strokeLinecap="round">
          <path d="M27 50L33 56M33 50L27 56" />
          <path d="M47 50L53 56M53 50L47 56" />
          <circle cx="40" cy="64" r="3.5" fill="#fff" />
        </g>
      ) : (
        <g>
          <circle cx="30" cy="53" r="4" fill="#3a2010" />
          <circle cx="28.8" cy="51.6" r="1.4" fill="#fff" />
          <circle cx="50" cy="53" r="4" fill="#3a2010" />
          <circle cx="48.8" cy="51.6" r="1.4" fill="#fff" />
          {/* Rosy cheeks */}
          <ellipse cx="23" cy="59" rx="4" ry="2.4" fill="#ff8a80" fillOpacity="0.8" />
          <ellipse cx="57" cy="59" rx="4" ry="2.4" fill="#ff8a80" fillOpacity="0.8" />
          {/* Smile */}
          <path d="M35 61Q40 66 45 61" stroke="#3a2010" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function DuckTargetSVG({
  direction = 1,
  fallen = false,
}: {
  direction?: 1 | -1;
  fallen?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      className="w-full h-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.42)]"
      style={{ transform: direction === -1 ? 'scaleX(-1)' : undefined }}
      fill="none"
    >
      {/* Wooden dowel stick at bottom */}
      <rect x="44" y="76" width="8" height="20" rx="3" fill="#8b532e" stroke="#3a2010" strokeWidth="2.5" />
      {/* Bullseye target circle on duck side */}
      {/* Tail feathers */}
      <path
        d="M12 52C8 46 12 38 20 42L24 58L12 52Z"
        fill="#f7c600"
        stroke="#3a2010"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Body */}
      <ellipse cx="47" cy="60" rx="31" ry="22" fill="#ffd92b" stroke="#3a2010" strokeWidth="3.8" />
      {/* Belly highlight */}
      <ellipse cx="47" cy="66" rx="22" ry="12" fill="#ffeb75" />
      {/* Wing */}
      <path
        d="M27 56C27 48 43 46 53 53C57 56 54 66 42 66C32 66 27 62 27 56Z"
        fill="#f5b800"
        stroke="#3a2010"
        strokeWidth="3"
      />
      {/* Red bullseye badge on wing */}
      <circle cx="41" cy="57" r="7.5" fill="#fff8eb" stroke="#d93829" strokeWidth="2.8" />
      <circle cx="41" cy="57" r="3" fill="#d93829" />
      {/* Head */}
      <circle cx="62" cy="34" r="19" fill="#ffd92b" stroke="#3a2010" strokeWidth="3.8" />
      {/* Cute tuft on head */}
      <path d="M56 16C54 8 62 6 65 14" stroke="#3a2010" strokeWidth="3.2" strokeLinecap="round" fill="#ffd92b" />
      {/* Beak */}
      <path
        d="M77 32C88 30 92 36 88 41C85 45 77 44 75 41Z"
        fill="#ff7043"
        stroke="#3a2010"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Blush */}
      <ellipse cx="59" cy="40" rx="4.5" ry="2.8" fill="#ff8a80" fillOpacity="0.82" />
      {/* Eyes */}
      {fallen ? (
        <g stroke="#3a2010" strokeWidth="3.2" strokeLinecap="round">
          <path d="M62 26L70 34M70 26L62 34" />
        </g>
      ) : (
        <g>
          <circle cx="67" cy="30" r="4.3" fill="#3a2010" />
          <circle cx="68.3" cy="28.4" r="1.5" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

export function BanditTargetSVG({ fallen = false }: { fallen?: boolean }) {
  return (
    <svg viewBox="0 0 96 108" className="w-full h-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" fill="none">
      {/* Wooden sign handle */}
      <rect x="42" y="90" width="12" height="18" rx="3" fill="#6e3a19" stroke="#3a2010" strokeWidth="2.5" />
      {/* Rounded ears */}
      <circle cx="24" cy="24" r="12" fill="#6d4c41" stroke="#2c1912" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="6" fill="#d7ccc8" />
      <circle cx="72" cy="24" r="12" fill="#6d4c41" stroke="#2c1912" strokeWidth="3.5" />
      <circle cx="72" cy="24" r="6" fill="#d7ccc8" />
      {/* Body/shoulders */}
      <path
        d="M16 92C16 72 30 62 48 62C66 62 80 72 80 92Z"
        fill="#37474f"
        stroke="#211410"
        strokeWidth="3.8"
      />
      {/* Red bandit bandana */}
      <path
        d="M28 65H68L48 87Z"
        fill="#d93829"
        stroke="#211410"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Points hint badge */}
      <text
        x="48"
        y="77"
        textAnchor="middle"
        fill="#fff8eb"
        fontSize="11"
        fontWeight="900"
        fontFamily="Noto Sans TC, sans-serif"
      >
        +30
      </text>
      {/* Head */}
      <ellipse cx="48" cy="40" rx="28" ry="25" fill="#8d6e63" stroke="#2c1912" strokeWidth="3.8" />
      {/* Black bandit mask */}
      <rect x="20" y="29" width="56" height="18" rx="9" fill="#1c242b" stroke="#111" strokeWidth="2" />
      {/* Mask knot tail */}
      <path d="M75 34L86 28L82 37L88 42L75 41Z" fill="#1c242b" stroke="#111" strokeWidth="1.5" />
      {/* Cheeky beret/cap */}
      <path d="M24 22C26 8 70 8 72 22Z" fill="#d93829" stroke="#2c1912" strokeWidth="3.5" />
      {/* Eyes */}
      {fallen ? (
        <g stroke="#fff8eb" strokeWidth="3" strokeLinecap="round">
          <path d="M32 34L40 42M40 34L32 42" />
          <path d="M56 34L64 42M64 34L56 42" />
        </g>
      ) : (
        <g>
          <circle cx="36" cy="38" r="4.5" fill="#fff8eb" />
          <circle cx="37" cy="38" r="2.2" fill="#1c242b" />
          <circle cx="60" cy="38" r="4.5" fill="#fff8eb" />
          <circle cx="61" cy="38" r="2.2" fill="#1c242b" />
          {/* Playful furrowed eyebrows */}
          <path d="M29 31L41 34" stroke="#fff8eb" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M67 31L55 34" stroke="#fff8eb" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {/* Muzzle & grin */}
      <ellipse cx="48" cy="54" rx="14" ry="8" fill="#efebe9" />
      <path d="M40 54Q48 61 56 53" stroke="#2c1912" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <circle cx="48" cy="49" r="3" fill="#2c1912" />
    </svg>
  );
}

export function BossTargetSVG({ oops = false }: { oops?: boolean }) {
  return (
    <svg viewBox="0 0 96 108" className="w-full h-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]" fill="none">
      {/* Wooden sign handle */}
      <rect x="42" y="90" width="12" height="18" rx="3" fill="#6e3a19" stroke="#3a2010" strokeWidth="2.5" />
      {/* Body with green stall apron */}
      <path
        d="M15 92C15 70 30 61 48 61C66 61 81 70 81 92Z"
        fill="#fff8eb"
        stroke="#3a2010"
        strokeWidth="3.8"
      />
      <path
        d="M27 65H69L73 92H23L27 65Z"
        fill="#2e7d32"
        stroke="#1b4d1e"
        strokeWidth="3"
      />
      {/* Penalty reminder badge */}
      <rect x="31" y="72" width="34" height="15" rx="4" fill="#fff8eb" />
      <text
        x="48"
        y="83"
        textAnchor="middle"
        fill="#c62828"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="Noto Sans TC, sans-serif"
      >
        -20
      </text>
      {/* Cute waving hands saying don't shoot */}
      <circle cx="15" cy="70" r="8" fill="#ffd9b3" stroke="#3a2010" strokeWidth="3" />
      <circle cx="81" cy="70" r="8" fill="#ffd9b3" stroke="#3a2010" strokeWidth="3" />
      {/* Ears */}
      <circle cx="20" cy="40" r="7.5" fill="#ffd9b3" stroke="#3a2010" strokeWidth="3" />
      <circle cx="76" cy="40" r="7.5" fill="#ffd9b3" stroke="#3a2010" strokeWidth="3" />
      {/* Head */}
      <circle cx="48" cy="39" r="26" fill="#ffe0bd" stroke="#3a2010" strokeWidth="3.8" />
      {/* White hachimaki towel headband */}
      <path d="M21 28C29 19 67 19 75 28L74 35C64 28 32 28 22 35Z" fill="#ffffff" stroke="#3a2010" strokeWidth="3" />
      <circle cx="48" cy="25" r="4.5" fill="#e53935" />
      {/* Rosy cheeks */}
      <ellipse cx="30" cy="45" rx="5" ry="3" fill="#ff9e9e" fillOpacity="0.85" />
      <ellipse cx="66" cy="45" rx="5" ry="3" fill="#ff9e9e" fillOpacity="0.85" />
      {/* Eyes */}
      {oops ? (
        <g stroke="#3a2010" strokeWidth="3" strokeLinecap="round">
          <path d="M32 36L40 43M32 43L40 36" />
          <path d="M56 36L64 43M56 43L64 36" />
          {/* Sweat drop */}
          <path d="M68 25C72 30 74 34 70 36C66 34 65 30 68 25Z" fill="#4fc3f7" stroke="#0277bd" strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <path d="M31 40Q36 33 41 40" stroke="#3a2010" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M55 40Q60 33 65 40" stroke="#3a2010" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )}
      {/* Cute handlebar mustache */}
      <path
        d="M32 52C36 47 45 48 48 52C51 48 60 47 64 52C61 56 54 55 48 53C42 55 35 56 32 52Z"
        fill="#4e342e"
      />
      {/* Mouth */}
      {oops ? (
        <circle cx="48" cy="58" r="4" fill="#d32f2f" stroke="#3a2010" strokeWidth="2" />
      ) : (
        <path d="M43 56Q48 61 53 56" stroke="#3a2010" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

export function CorkCrosshairSVG() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" fill="none">
      <circle cx="32" cy="32" r="22" stroke="#fff8eb" strokeWidth="3" />
      <circle cx="32" cy="32" r="19" stroke="#d93829" strokeWidth="2.5" />
      <line x1="32" y1="2" x2="32" y2="19" stroke="#fff8eb" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="32" y1="45" x2="32" y2="62" stroke="#fff8eb" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="2" y1="32" x2="19" y2="32" stroke="#fff8eb" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="45" y1="32" x2="62" y2="32" stroke="#fff8eb" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="32" y1="3" x2="32" y2="18" stroke="#d93829" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="46" x2="32" y2="61" stroke="#d93829" strokeWidth="2" strokeLinecap="round" />
      <line x1="3" y1="32" x2="18" y2="32" stroke="#d93829" strokeWidth="2" strokeLinecap="round" />
      <line x1="46" y1="32" x2="61" y2="32" stroke="#d93829" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="32" r="4" fill="#d93829" stroke="#fff8eb" strokeWidth="2" />
    </svg>
  );
}
