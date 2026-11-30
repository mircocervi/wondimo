// I personaggi di Wondimo disegnati in SVG (niente immagini di terzi, niente font esterni).
// Stesso tratto per tutti: contorno scuro morbido, colori pieni, occhi grandi.
// `mood` cambia occhi e bocca: idle (fermo), happy (festeggia), oops (riproviamo).

export type BuddyId = "bo" | "pip" | "daisy" | "zuri" | "luna" | "otto" | "iris";
export type Mood = "idle" | "happy" | "oops";

const INK = "#2b2a4c";
const line = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

type Eye = { cx: number; cy: number; r: number };
type MouthSpec = { x: number; y: number; w: number };

function Eyes({ eyes, mood, white = true }: { eyes: Eye[]; mood: Mood; white?: boolean }) {
  return (
    <g className={mood === "idle" ? "buddy-blink" : undefined}>
      {eyes.map((e, i) =>
        mood === "happy" ? (
          <path key={i} d={`M${e.cx - e.r * 0.75} ${e.cy + 2} Q${e.cx} ${e.cy - e.r} ${e.cx + e.r * 0.75} ${e.cy + 2}`} fill="none" {...line} strokeWidth={3.5} />
        ) : (
          <g key={i}>
            {white && <circle cx={e.cx} cy={e.cy} r={e.r} fill="#fff" {...line} />}
            <circle cx={e.cx + (mood === "oops" ? 0 : 1)} cy={e.cy + (mood === "oops" ? 2.5 : 1)} r={white ? e.r * 0.45 : e.r} fill={INK} />
            <circle cx={e.cx + (white ? e.r * 0.25 : e.r * 0.35)} cy={e.cy - (white ? e.r * 0.2 : e.r * 0.3)} r={Math.max(1.4, e.r * 0.16)} fill="#fff" />
            {mood === "oops" && <path d={`M${e.cx - e.r} ${e.cy - e.r - 4} l${e.r * 2} ${i === 0 ? -3 : 3}`} fill="none" {...line} />}
          </g>
        ),
      )}
    </g>
  );
}

function Mouth({ m, mood }: { m: MouthSpec; mood: Mood }) {
  if (mood === "happy") {
    return <path d={`M${m.x - m.w} ${m.y} Q${m.x} ${m.y + m.w * 1.5} ${m.x + m.w} ${m.y} Z`} fill="#FF7A8A" {...line} />;
  }
  if (mood === "oops") return <ellipse cx={m.x} cy={m.y + 3} rx={m.w * 0.35} ry={m.w * 0.42} fill={INK} />;
  return <path d={`M${m.x - m.w} ${m.y} Q${m.x} ${m.y + m.w * 0.8} ${m.x + m.w} ${m.y}`} fill="none" {...line} />;
}

function Bo({ mood }: { mood: Mood }) {
  return (
    <>
      <path d="M60 15 V27" {...line} />
      <circle cx="60" cy="11" r="5.5" fill="#FF7A59" {...line} className="buddy-glow" />
      <rect x="13" y="43" width="12" height="20" rx="5" fill="#5DB3E0" {...line} />
      <rect x="95" y="43" width="12" height="20" rx="5" fill="#5DB3E0" {...line} />
      <path d="M37 93 Q22 97 24 110" fill="none" {...line} strokeWidth={6} />
      <path d="M83 93 Q98 97 96 110" fill="none" {...line} strokeWidth={6} />
      <rect x="37" y="83" width="46" height="30" rx="11" fill="#5DB3E0" {...line} />
      <rect x="48" y="91" width="24" height="13" rx="4" fill="#FFD66B" {...line} />
      <path d="M53 97.5 h4 M61 97.5 h6" {...line} strokeWidth={2.5} />
      <rect x="23" y="26" width="74" height="56" rx="18" fill="#8FD0F2" {...line} />
      <rect x="32" y="35" width="56" height="38" rx="12" fill="#E8F6FD" />
      <Eyes eyes={[{ cx: 47, cy: 50, r: 8 }, { cx: 73, cy: 50, r: 8 }]} mood={mood} />
      <Mouth m={{ x: 60, y: 63, w: 9 }} mood={mood} />
    </>
  );
}

function Pip({ mood }: { mood: Mood }) {
  return (
    <>
      <path d="M36 32 L27 11 L50 24 Z" fill="#C98A00" {...line} />
      <path d="M84 32 L93 11 L70 24 Z" fill="#C98A00" {...line} />
      <ellipse cx="21" cy="78" rx="9" ry="21" fill="#D99A12" transform="rotate(12 21 78)" {...line} />
      <ellipse cx="99" cy="78" rx="9" ry="21" fill="#D99A12" transform="rotate(-12 99 78)" {...line} />
      <path d="M48 108 l-6 7 M48 108 v8 M48 108 l6 7 M72 108 l-6 7 M72 108 v8 M72 108 l6 7" stroke="#FF7A59" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx="60" cy="66" rx="40" ry="44" fill="#F2B632" {...line} />
      <ellipse cx="60" cy="84" rx="24" ry="22" fill="#FFE9A8" />
      <path d="M50 82 q3 4 6 0 M64 82 q3 4 6 0 M57 92 q3 4 6 0" fill="none" stroke="#E0A92E" strokeWidth={2.5} strokeLinecap="round" />
      <Eyes eyes={[{ cx: 44, cy: 50, r: 14 }, { cx: 76, cy: 50, r: 14 }]} mood={mood} />
      {mood === "happy" ? (
        <path d="M53 62 L67 62 L60 74 Z" fill="#FF7A59" {...line} />
      ) : (
        <path d="M54 62 L66 62 L60 71 Z" fill="#FF7A59" {...line} />
      )}
    </>
  );
}

function Daisy({ mood }: { mood: Mood }) {
  return (
    <>
      <path d="M33 93 Q60 108 87 93 L91 113 Q60 122 29 113 Z" fill="#FF7A59" {...line} />
      <ellipse cx="23" cy="58" rx="13" ry="27" fill="#A8683E" transform="rotate(14 23 58)" {...line} />
      <ellipse cx="97" cy="58" rx="13" ry="27" fill="#A8683E" transform="rotate(-14 97 58)" {...line} />
      <circle cx="60" cy="58" r="38" fill="#F6B78A" {...line} />
      <ellipse cx="78" cy="46" rx="13" ry="15" fill="#E39A66" />
      <ellipse cx="60" cy="75" rx="21" ry="15" fill="#FFF3E6" {...line} />
      {mood !== "oops" && <path d="M54 82 Q60 96 66 82 Z" fill="#FF7A8A" {...line} />}
      <path d="M60 71 V79 M49 79 Q54.5 85 60 79 Q65.5 85 71 79" fill="none" {...line} />
      <ellipse cx="60" cy="67" rx="7.5" ry="5.5" fill={INK} />
      <Eyes eyes={[{ cx: 45, cy: 50, r: 5.5 }, { cx: 77, cy: 50, r: 5.5 }]} mood={mood} white={false} />
      {/* la margherita di Daisy */}
      <g transform="translate(31 27)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-8" rx="4.5" ry="7" fill="#fff" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />
        ))}
        <circle r="5" fill="#FFCF4A" stroke={INK} strokeWidth={2} />
      </g>
    </>
  );
}

function Zuri({ mood }: { mood: Mood }) {
  return (
    <>
      <path d="M21 93 Q3 84 8 106 Q16 100 24 109 Z" fill="#FF9E5E" {...line} />
      <path d="M99 93 Q117 84 112 106 Q104 100 96 109 Z" fill="#FF9E5E" {...line} />
      <ellipse cx="60" cy="102" rx="29" ry="15" fill="#7FD483" {...line} />
      <ellipse cx="60" cy="105" rx="16" ry="9" fill="#FFE9A8" />
      <path d="M40 24 L33 6 L50 18 Z" fill="#FFE9A8" {...line} />
      <path d="M80 24 L87 6 L70 18 Z" fill="#FFE9A8" {...line} />
      <path d="M53 17 L60 5 L67 17 Z" fill="#FF9E5E" {...line} />
      <rect x="19" y="15" width="82" height="72" rx="33" fill="#7FD483" {...line} />
      <circle cx="29" cy="60" r="6" fill="#FF9EAA" opacity="0.6" />
      <circle cx="91" cy="60" r="6" fill="#FF9EAA" opacity="0.6" />
      <ellipse cx="60" cy="70" rx="29" ry="17" fill="#A9E8A6" {...line} />
      <circle cx="51" cy="64" r="2.5" fill={INK} />
      <circle cx="69" cy="64" r="2.5" fill={INK} />
      <Eyes eyes={[{ cx: 42, cy: 42, r: 11 }, { cx: 78, cy: 42, r: 11 }]} mood={mood} />
      <Mouth m={{ x: 60, y: 72, w: 11 }} mood={mood} />
    </>
  );
}

function Luna({ mood }: { mood: Mood }) {
  return (
    <>
      <path d="M29 91 Q60 105 91 91 L94 103 Q60 117 26 103 Z" fill="#5B4BDB" {...line} />
      <path d="M78 101 L88 116 L96 104 Z" fill="#5B4BDB" {...line} />
      <path d="M25 46 L21 11 L52 29 Z" fill="#E79AD3" {...line} />
      <path d="M95 46 L99 11 L68 29 Z" fill="#E79AD3" {...line} />
      <path d="M29 37 L27 20 L42 29 Z" fill="#FFD9F1" />
      <path d="M91 37 L93 20 L78 29 Z" fill="#FFD9F1" />
      <ellipse cx="60" cy="60" rx="41" ry="36" fill="#F2B0E0" {...line} />
      <path d="M53 29 v8 M60 27 v11 M67 29 v8" stroke="#D07CBB" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M31 68 L11 64 M31 73 L12 78 M89 68 L109 64 M89 73 L108 78" {...line} strokeWidth={2.5} />
      <Eyes eyes={[{ cx: 44, cy: 55, r: 9 }, { cx: 76, cy: 55, r: 9 }]} mood={mood} />
      <path d="M56 67 L64 67 L60 72 Z" fill="#FF7A8A" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {mood === "happy" ? (
        <path d="M51 75 Q60 88 69 75 Z" fill="#FF7A8A" {...line} />
      ) : mood === "oops" ? (
        <ellipse cx="60" cy="79" rx="3.5" ry="4" fill={INK} />
      ) : (
        <path d="M60 72 Q54 80 47 75 M60 72 Q66 80 73 75" fill="none" {...line} />
      )}
    </>
  );
}

function Otto({ mood }: { mood: Mood }) {
  const arms = ["M27 74 q-12 14 -4 26 q6 8 -5 13", "M41 80 q-7 14 1 24 q5 8 -5 11", "M54 82 q-3 14 3 22 q4 7 -3 11", "M66 82 q3 14 -3 22 q-4 7 3 11", "M79 80 q7 14 -1 24 q-5 8 5 11", "M93 74 q12 14 4 26 q-6 8 5 13"];
  return (
    <>
      {arms.map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke={INK} strokeWidth={14} />
          <path d={d} stroke="#8E76E8" strokeWidth={8.5} />
        </g>
      ))}
      <path d="M17 68 Q17 12 60 12 Q103 12 103 68 Q103 86 60 86 Q17 86 17 68 Z" fill="#A994F5" {...line} />
      <circle cx="38" cy="27" r="4" fill="#C9BAFB" />
      <circle cx="52" cy="21" r="2.6" fill="#C9BAFB" />
      <circle cx="82" cy="29" r="3.4" fill="#C9BAFB" />
      <circle cx="29" cy="66" r="6" fill="#FF9EAA" opacity="0.65" />
      <circle cx="91" cy="66" r="6" fill="#FF9EAA" opacity="0.65" />
      <Eyes eyes={[{ cx: 44, cy: 51, r: 12 }, { cx: 76, cy: 51, r: 12 }]} mood={mood} />
      <Mouth m={{ x: 60, y: 69, w: 9 }} mood={mood} />
    </>
  );
}

function Iris({ mood }: { mood: Mood }) {
  const tail = "M88 99 q22 4 21 -13 q-2 -12 -13 -9 q-8 3 -4 10";
  // Iris cambia colore quando è felice: da verde a rosa.
  const skin = mood === "happy" ? "#FF9EC4" : "#7BDCA4";
  const dark = mood === "happy" ? "#E86FA4" : "#4FBF86";
  const light = mood === "happy" ? "#FFC9DF" : "#A6EBC3";
  return (
    <>
      <g fill="none" strokeLinecap="round">
        <path d={tail} stroke={INK} strokeWidth={13} />
        <path d={tail} stroke={dark} strokeWidth={7.5} />
      </g>
      <path d="M14 108 L30 84" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M14 108 L30 84" stroke="#E0A92E" strokeWidth={4} strokeLinecap="round" />
      <circle cx="31" cy="82" r="6" fill="#FF7A59" {...line} />
      <ellipse cx="60" cy="98" rx="31" ry="16" fill={skin} {...line} />
      <path d="M44 96 q4 -5 8 0 M56 100 q4 -5 8 0 M68 96 q4 -5 8 0" fill="none" stroke={dark} strokeWidth={3} strokeLinecap="round" />
      <path d="M41 29 Q60 2 79 29 Z" fill={dark} {...line} />
      <path d="M22 60 Q22 27 60 23 Q98 27 98 60 Q98 84 60 86 Q22 84 22 60 Z" fill={skin} {...line} />
      <circle cx="60" cy="34" r="4" fill="#7CC4EA" />
      <circle cx="49" cy="29" r="3" fill="#FFCF4A" />
      <circle cx="71" cy="29" r="3" fill="#B58BFF" />
      <circle cx="41" cy="54" r="15" fill={light} {...line} />
      <circle cx="79" cy="54" r="15" fill={light} {...line} />
      <Eyes eyes={[{ cx: 41, cy: 54, r: 8.5 }, { cx: 79, cy: 54, r: 8.5 }]} mood={mood} />
      <Mouth m={{ x: 60, y: 71, w: 12 }} mood={mood} />
    </>
  );
}

const art: Record<BuddyId, (p: { mood: Mood }) => React.ReactNode> = { bo: Bo, pip: Pip, daisy: Daisy, zuri: Zuri, luna: Luna, otto: Otto, iris: Iris };

export const isBuddyId = (id: string): id is BuddyId => id in art;

type Props = {
  id: string;
  mood?: Mood;
  /** Lato in pixel. */
  size?: number;
  /** Movimento: dondola piano (default), salta quando festeggia. */
  still?: boolean;
  className?: string;
};

export function Buddy({ id, mood = "idle", size = 96, still, className = "" }: Props) {
  const Art = art[isBuddyId(id) ? id : "pip"];
  const motion = still ? "" : mood === "happy" ? "animate-hop" : mood === "oops" ? "animate-wiggle" : "animate-bob";
  return (
    <svg viewBox="0 0 120 124" width={size} height={size} className={`shrink-0 overflow-visible ${motion} ${className}`} aria-hidden>
      <ellipse cx="60" cy="119" rx="30" ry="4" fill={INK} opacity="0.12" />
      <Art mood={mood} />
    </svg>
  );
}
