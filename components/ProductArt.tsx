import type { Kind } from "@/lib/types";

/** Big hero watch: black case, curved strap, radial-pattern dial, hands. */
export function WatchArt({ accent = "#a855f7", size = 520 }: { accent?: string; size?: number }) {
  const rings = Array.from({ length: 36 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 520" width={size} height={(size * 520) / 400} role="img" aria-label="Smartwatch with black strap">
      <defs>
        <radialGradient id="dial" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#1b1530" /><stop offset="1" stopColor="#07060d" />
        </radialGradient>
        <linearGradient id="strap" x1="0" x2="1">
          <stop offset="0" stopColor="#0c0c0e" /><stop offset=".5" stopColor="#2b2b30" /><stop offset="1" stopColor="#0c0c0e" />
        </linearGradient>
        <linearGradient id="case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4a52" /><stop offset=".5" stopColor="#111114" /><stop offset="1" stopColor="#35353b" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="505" rx="130" ry="10" fill="#000" opacity=".18" />
      {/* straps */}
      <path d="M135 110 Q200 40 265 110 L282 220 L118 220 Z" fill="url(#strap)" />
      <path d="M118 300 L282 300 L300 420 Q320 470 270 500 Q200 520 130 500 Q80 470 100 420 Z" fill="url(#strap)" />
      <ellipse cx="205" cy="455" rx="24" ry="12" fill="#cfcfd4" opacity=".85" />
      {/* crown + button */}
      <rect x="352" y="238" width="22" height="46" rx="8" fill="#2a2a30" />
      <rect x="340" y="300" width="10" height="26" rx="4" fill="#202026" />
      {/* case */}
      <circle cx="200" cy="260" r="158" fill="url(#case)" />
      <circle cx="200" cy="260" r="144" fill="#050507" />
      <circle cx="200" cy="260" r="136" fill="url(#dial)" />
      {/* radial dotted pattern */}
      {rings.map((i) => {
        const a = (i / rings.length) * Math.PI * 2;
        return [34, 56, 78, 100, 120].map((r, j) => (
          <circle key={`${i}-${j}`} cx={200 + Math.cos(a + j * 0.09) * r} cy={260 + Math.sin(a + j * 0.09) * r}
            r={1.4 + j * 0.45} fill="#c9c3ff" opacity={0.35 + j * 0.12} />
        ));
      })}
      {/* hour marks */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={200 + Math.cos(a) * 124} y1={260 + Math.sin(a) * 124} x2={200 + Math.cos(a) * 132} y2={260 + Math.sin(a) * 132} stroke="#fff" strokeWidth="2" opacity=".7" />;
      })}
      {/* hands */}
      <line x1="200" y1="260" x2="262" y2="205" stroke="#e5e5ea" strokeWidth="6" strokeLinecap="round" />
      <line x1="200" y1="260" x2="150" y2="170" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      <circle cx="200" cy="260" r="7" fill={accent} />
      <circle cx="200" cy="330" r="26" fill="#2a1f4d" stroke={accent} strokeWidth="2" />
      <path d="M200 316 l5 10 10 5 -10 5 -5 10 -5 -10 -10 -5 10 -5z" fill="#f0e9ff" />
    </svg>
  );
}

function SmallWatch({ color }: { color: string }) {
  return (
    <>
      <rect x="62" y="10" width="76" height="60" rx="14" fill="#8c8f7a" />
      <rect x="62" y="130" width="76" height="60" rx="14" fill="#8c8f7a" />
      <rect x="48" y="52" width="104" height="96" rx="30" fill="#2b2b2b" />
      <rect x="56" y="60" width="88" height="80" rx="24" fill="#0b0b0e" />
      <text x="100" y="108" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" fontFamily="system-ui">9:30</text>
      <circle cx="78" cy="124" r="5" fill={color} /><circle cx="100" cy="124" r="5" fill="#4ade80" /><circle cx="122" cy="124" r="5" fill="#fbbf24" />
    </>
  );
}

function Phone({ color }: { color: string }) {
  return (
    <>
      <rect x="60" y="14" width="80" height="172" rx="16" fill={color} />
      <rect x="60" y="40" width="80" height="24" fill="#2a2a2a" opacity=".9" />
      <circle cx="82" cy="52" r="8" fill="#0b0b0b" /><circle cx="104" cy="52" r="8" fill="#0b0b0b" />
      <circle cx="123" cy="52" r="3" fill="#e5e7eb" />
    </>
  );
}

function Buds({ color }: { color: string }) {
  return (
    <>
      <ellipse cx="100" cy="176" rx="44" ry="5" fill="#000" opacity=".25" />
      <path d="M52 110 Q52 70 100 70 Q148 70 148 110 L148 150 Q148 176 100 176 Q52 176 52 150 Z" fill="#fff" stroke="#e5e7eb" />
      <path d="M52 108 Q100 92 148 108" fill="none" stroke="#e5e7eb" />
      <ellipse cx="80" cy="84" rx="16" ry="14" fill={color} />
      <ellipse cx="120" cy="84" rx="16" ry="14" fill={color} />
      <ellipse cx="80" cy="76" rx="14" ry="10" fill="#161616" />
      <ellipse cx="120" cy="76" rx="14" ry="10" fill="#161616" />
    </>
  );
}

function Headphones({ color }: { color: string }) {
  return (
    <>
      <path d="M44 120 Q44 30 100 30 Q156 30 156 120" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
      <rect x="32" y="108" width="28" height="56" rx="12" fill={color} />
      <rect x="140" y="108" width="28" height="56" rx="12" fill={color} />
      <rect x="38" y="116" width="10" height="40" rx="5" fill="#e5e7eb" opacity=".6" />
      <rect x="152" y="116" width="10" height="40" rx="5" fill="#e5e7eb" opacity=".6" />
    </>
  );
}

function Earphones({ color }: { color: string }) {
  return (
    <>
      <path d="M70 30 Q70 130 70 160 M130 30 Q130 130 130 160" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="70" cy="30" rx="12" ry="18" fill="#e5e7eb" /><ellipse cx="130" cy="30" rx="12" ry="18" fill="#e5e7eb" />
      <circle cx="70" cy="162" r="6" fill={color} /><circle cx="130" cy="162" r="6" fill={color} />
    </>
  );
}

function Speaker({ color }: { color: string }) {
  return (
    <>
      <rect x="42" y="60" width="116" height="80" rx="40" fill={color} />
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={70 + i * 15} cy="100" r="4" fill="#0b1f1d" opacity=".6" />)}
    </>
  );
}

/** Square product thumbnail used on cards, cart and product page. */
export default function ProductArt({ kind, color }: { kind: Kind; color: string }) {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label={kind}>
      {kind === "watch" && <SmallWatch color={color} />}
      {kind === "phone" && <Phone color={color} />}
      {kind === "buds" && <Buds color={color} />}
      {kind === "headphones" && <Headphones color={color} />}
      {kind === "earphones" && <Earphones color={color} />}
      {kind === "speaker" && <Speaker color={color} />}
    </svg>
  );
}
