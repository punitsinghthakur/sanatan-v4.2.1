import React, {createContext, useContext} from 'react';
import type {Mood} from '../../types';

// पात्र का भाव (mood) और बोलना (talk: 0–1, होंठ कितने खुले) — CharacterView इसे देता है
export const FaceCtx = createContext<{mood: Mood; talk: number; frame: number; speaking: boolean}>({mood: 'calm', talk: 0, frame: 0, speaking: false});

// ============================================================
//  कैरेक्टर बनाने के छोटे-छोटे हिस्से (body parts)।
//  निर्देशांक (coordinates): पैर (0,0) पर, सिर का बीच (0,-330) पर।
//  ऊपर की ओर y घटता है। एक कैरेक्टर लगभग 480px ऊँचा है (scale 1)।
// ============================================================

export const HEAD = {x: 0, y: -330, r: 52};
export const GOLD = '#f6c344';
export const GOLD_DARK = '#c8901c';
export const INK = '#1b1b1b';

export type Pt = [number, number];

// पलक झपकना: हर ~110 फ़्रेम में 4 फ़्रेम के लिए आँख बंद
export const blink = (frame: number, seed = 0) => (((frame + seed) % 110) < 4 ? 0.12 : 1);

export const Legs: React.FC<{skin: string}> = ({skin}) => (
  <g>
    <rect x={-38} y={-90} width={24} height={84} rx={11} fill={skin} />
    <rect x={14} y={-90} width={24} height={84} rx={11} fill={skin} />
    <ellipse cx={-30} cy={-5} rx={20} ry={8} fill={skin} />
    <ellipse cx={30} cy={-5} rx={20} ry={8} fill={skin} />
  </g>
);

export const Torso: React.FC<{color: string; wide?: number}> = ({color, wide = 0}) => (
  <g>
    <rect x={-14} y={-296} width={28} height={30} fill={color} />
    <rect x={-52 - wide} y={-284} width={104 + wide * 2} height={128} rx={28} fill={color} />
  </g>
);

// धोती / निचला वस्त्र। length = घुटने (-70) या टखने (-18) तक
export const Dhoti: React.FC<{color: string; border?: string; length?: number; wide?: number; stripes?: boolean}> = ({
  color,
  border,
  length = -70,
  wide = 0,
  stripes,
}) => {
  const w1 = 56 + wide;
  const w2 = 68 + wide + (length > -40 ? 8 : 0);
  return (
    <g>
      <path d={`M ${-w1} -178 L ${w1} -178 L ${w2} ${length} Q 0 ${length + 10} ${-w2} ${length} Z`} fill={color} />
      {border && <path d={`M ${-w2 + 1} ${length - 14} L ${w2 - 1} ${length - 14} L ${w2} ${length} Q 0 ${length + 10} ${-w2} ${length} Z`} fill={border} />}
      {stripes &&
        [-40, -10, 22, 48].map((x, i) => (
          <path key={i} d={`M ${x} ${-170 + (i % 2) * 20} q 10 30 -4 60`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
      <rect x={-w1 - 2} y={-184} width={(w1 + 2) * 2} height={12} rx={6} fill={GOLD} />
    </g>
  );
};

// हाथ: कंधे → कोहनी → हथेली
export const Arm: React.FC<{pts: Pt[]; skin: string; width?: number; bangle?: boolean}> = ({pts, skin, width = 22, bangle = true}) => {
  const [hx, hy] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2];
  const bx = hx + (px - hx) * 0.22;
  const by = hy + (py - hy) * 0.22;
  return (
    <g>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} stroke={skin} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {bangle && <circle cx={bx} cy={by} r={width / 2 + 1} fill="none" stroke={GOLD} strokeWidth={5} />}
      <circle cx={hx} cy={hy} r={width * 0.62} fill={skin} />
    </g>
  );
};

// आशीर्वाद वाली खुली हथेली (अभय मुद्रा)
export const Palm: React.FC<{x: number; y: number; skin: string}> = ({x, y, skin}) => {
  const {mood, frame} = useContext(FaceCtx);
  const glow = mood === 'blessing' ? 0.55 + 0.25 * Math.sin(frame / 8) : 0;
  return (
    <g>
      {glow > 0 && <circle cx={x} cy={y - 10} r={34} fill="#fff3b0" opacity={glow} />}
      <rect x={x - 15} y={y - 30} width={30} height={40} rx={13} fill={skin} />
      <circle cx={x} cy={y - 12} r={4} fill="#e2463b" />
    </g>
  );
};

export const Head: React.FC<{x?: number; y?: number; r?: number; skin: string; earrings?: boolean}> = ({
  x = HEAD.x,
  y = HEAD.y,
  r = HEAD.r,
  skin,
  earrings = true,
}) => (
  <g>
    <circle cx={x - r + 2} cy={y + 6} r={r * 0.2} fill={skin} />
    <circle cx={x + r - 2} cy={y + 6} r={r * 0.2} fill={skin} />
    {earrings && (
      <>
        <circle cx={x - r + 1} cy={y + r * 0.38} r={r * 0.12} fill={GOLD} />
        <circle cx={x + r - 1} cy={y + r * 0.38} r={r * 0.12} fill={GOLD} />
      </>
    )}
    <circle cx={x} cy={y} r={r} fill={skin} />
  </g>
);

export type EyeStyle = 'open' | 'closed' | 'angry';

// चेहरा: eyes/mouth पात्र का स्वाभाविक रूप है; mood और talk (context से) उसे बदलते हैं
export const Face: React.FC<{
  x?: number;
  y?: number;
  r?: number;
  eyes?: EyeStyle;
  mouth?: 'smile' | 'frown' | 'open' | 'none';
  frame: number;
  seed?: number;
}> = ({x = HEAD.x, y = HEAD.y, r = HEAD.r, eyes = 'open', mouth = 'smile', frame, seed = 0}) => {
  const {mood, talk} = useContext(FaceCtx);
  const k = r / 52;
  const ex = 18 * k;
  const ey = y + 2 * k;
  const b = blink(frame, seed);

  // भाव के हिसाब से आँखें और मुँह
  let eyeStyle: EyeStyle | 'serious' = eyes;
  let mouthStyle: 'smile' | 'frown' | 'open' | 'none' | 'line' = mouth;
  if (mood === 'angry') {
    eyeStyle = 'angry';
    if (mouth !== 'none') mouthStyle = 'frown';
  } else if (mood === 'serious') {
    eyeStyle = eyes === 'closed' ? 'open' : 'serious';
    if (mouth !== 'none') mouthStyle = 'line';
  } else if (mood === 'evil') {
    eyeStyle = 'angry';
    if (mouth !== 'none') mouthStyle = 'smile';
  } else if (mood === 'scared' || mood === 'shocked') {
    eyeStyle = 'open';
    if (mouth !== 'none') mouthStyle = 'open';
  } else if (mood === 'blessing') {
    eyeStyle = 'closed';
    if (mouth !== 'none') mouthStyle = 'smile';
  } else if (eyes === 'angry') {
    eyeStyle = 'open';
    if (mouth !== 'none') mouthStyle = 'line';
  }
  const talking = talk > 0.08;

  const brow = (dir: 1 | -1, tilt: number) => (
    <line
      x1={x + dir * (ex + 12 * k)}
      y1={ey - 16 * k - tilt * k}
      x2={x + dir * (ex - 9 * k)}
      y2={ey - 16 * k + tilt * k}
      stroke={INK}
      strokeWidth={5 * k}
      strokeLinecap="round"
    />
  );

  return (
    <g>
      {eyeStyle === 'closed' ? (
        <>
          <path d={`M ${x - ex - 8 * k} ${ey} Q ${x - ex} ${ey + 7 * k} ${x - ex + 8 * k} ${ey}`} stroke={INK} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" />
          <path d={`M ${x + ex - 8 * k} ${ey} Q ${x + ex} ${ey + 7 * k} ${x + ex + 8 * k} ${ey}`} stroke={INK} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={x - ex} cy={ey} rx={6 * k} ry={7.5 * k * b} fill={INK} />
          <ellipse cx={x + ex} cy={ey} rx={6 * k} ry={7.5 * k * b} fill={INK} />
        </>
      )}
      {/* डर: फटी आँखें, ऊपर उठी भौंहें */}
      {(mood === 'scared' || mood === 'shocked') && (
        <>
          {[-1, 1].map((d) => (
            <g key={d}>
              <ellipse cx={x + d * ex} cy={ey} rx={11 * k} ry={(mood === 'shocked' ? 14 : 12) * k * b} fill="#fff" stroke={INK} strokeWidth={2 * k} />
              <circle cx={x + d * ex} cy={ey} r={4 * k * b} fill={INK} />
            </g>
          ))}
          <g transform={`translate(0, ${-6 * k})`}>
            {brow(-1, -4)}
            {brow(1, -4)}
          </g>
        </>
      )}
      {eyeStyle === 'angry' && (
        <>
          {brow(-1, 4.5)}
          {brow(1, 4.5)}
        </>
      )}
      {eyeStyle === 'serious' && (
        <>
          {brow(-1, 1)}
          {brow(1, 1)}
        </>
      )}
      {talking ? (
        <ellipse cx={x} cy={y + 26 * k} rx={(7 + talk * 3) * k} ry={(2.5 + talk * 9) * k} fill="#5a1414" stroke={INK} strokeWidth={2 * k} />
      ) : (
        <>
          {mouthStyle === 'smile' && (
            <path d={`M ${x - 12 * k} ${y + 22 * k} Q ${x} ${y + 31 * k} ${x + 12 * k} ${y + 22 * k}`} stroke={INK} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'frown' && (
            <path d={`M ${x - 12 * k} ${y + 30 * k} Q ${x} ${y + 21 * k} ${x + 12 * k} ${y + 30 * k}`} stroke={INK} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" />
          )}
          {mouthStyle === 'line' && <line x1={x - 10 * k} y1={y + 26 * k} x2={x + 10 * k} y2={y + 26 * k} stroke={INK} strokeWidth={3.5 * k} strokeLinecap="round" />}
          {mouthStyle === 'open' && <ellipse cx={x} cy={y + 26 * k} rx={7 * k} ry={9 * k} fill={INK} />}
        </>
      )}
    </g>
  );
};

// तिलक: 'u' = वैष्णव (U + लाल रेखा), 'tripundra' = शैव (तीन रेखाएँ), 'dot' = बिंदी
export const Tilak: React.FC<{x?: number; y?: number; r?: number; kind: 'u' | 'tripundra' | 'dot'}> = ({x = HEAD.x, y = HEAD.y, r = HEAD.r, kind}) => {
  const k = r / 52;
  const fy = y - 22 * k;
  if (kind === 'dot') return <circle cx={x} cy={fy + 4 * k} r={4.5 * k} fill="#e2231a" />;
  if (kind === 'tripundra')
    return (
      <g>
        {[-7, 0, 7].map((d) => (
          <line key={d} x1={x - 22 * k} y1={fy + d * k} x2={x + 22 * k} y2={fy + d * k} stroke="#f5f5f5" strokeWidth={3.5 * k} strokeLinecap="round" />
        ))}
        <ellipse cx={x} cy={fy} rx={3.5 * k} ry={6 * k} fill="#e2231a" />
      </g>
    );
  return (
    <g>
      <path d={`M ${x - 7 * k} ${fy - 12 * k} L ${x - 6 * k} ${fy + 8 * k} Q ${x} ${fy + 14 * k} ${x + 6 * k} ${fy + 8 * k} L ${x + 7 * k} ${fy - 12 * k}`} stroke="#fff3c4" strokeWidth={3 * k} fill="none" />
      <line x1={x} y1={fy - 12 * k} x2={x} y2={fy + 8 * k} stroke="#e2231a" strokeWidth={3.5 * k} strokeLinecap="round" />
    </g>
  );
};

// काले बाल (सिर के ऊपर) + कंधों तक लटें
export const Hair: React.FC<{x?: number; y?: number; r?: number; color?: string; locks?: boolean}> = ({x = HEAD.x, y = HEAD.y, r = HEAD.r, color = '#1d1a26', locks = true}) => (
  <g>
    {locks && (
      <>
        <path d={`M ${x - r + 4} ${y - 6} Q ${x - r - 16} ${y + 50} ${x - r + 4} ${y + 78} L ${x - r + 22} ${y + 70} Q ${x - r + 6} ${y + 40} ${x - r + 18} ${y} Z`} fill={color} />
        <path d={`M ${x + r - 4} ${y - 6} Q ${x + r + 16} ${y + 50} ${x + r - 4} ${y + 78} L ${x + r - 22} ${y + 70} Q ${x + r - 6} ${y + 40} ${x + r - 18} ${y} Z`} fill={color} />
      </>
    )}
  </g>
);

export const HairCap: React.FC<{x?: number; y?: number; r?: number; color?: string}> = ({x = HEAD.x, y = HEAD.y, r = HEAD.r, color = '#1d1a26'}) => (
  <path d={`M ${x - r} ${y + 2} A ${r} ${r} 0 0 1 ${x + r} ${y + 2} Q ${x + r * 0.5} ${y - r * 0.45} ${x} ${y - r * 0.42} Q ${x - r * 0.5} ${y - r * 0.45} ${x - r} ${y + 2} Z`} fill={color} />
);

// मुकुट। tall = विष्णु जी जैसा ऊँचा किरीट
export const Crown: React.FC<{x?: number; y?: number; r?: number; tall?: boolean; color?: string; gem?: string}> = ({
  x = HEAD.x,
  y = HEAD.y,
  r = HEAD.r,
  tall,
  color = GOLD,
  gem = '#e53935',
}) => {
  const top = y - r * 0.62;
  const w = r * 0.86;
  if (tall) {
    const h = r * 1.7;
    return (
      <g>
        <path d={`M ${x - w} ${top + 6} L ${x - w * 0.7} ${top - h} Q ${x} ${top - h - r * 0.45} ${x + w * 0.7} ${top - h} L ${x + w} ${top + 6} Z`} fill={color} stroke={GOLD_DARK} strokeWidth={3} />
        {[0.3, 0.62, 0.92].map((f) => (
          <line key={f} x1={x - w * (1 - f * 0.3)} y1={top - h * f + 6} x2={x + w * (1 - f * 0.3)} y2={top - h * f + 6} stroke={GOLD_DARK} strokeWidth={3} />
        ))}
        <circle cx={x} cy={top - h * 0.45} r={r * 0.15} fill={gem} />
        <circle cx={x} cy={top - h - r * 0.32} r={r * 0.1} fill={gem} />
        <rect x={x - w - 4} y={top} width={(w + 4) * 2} height={r * 0.28} rx={5} fill={color} stroke={GOLD_DARK} strokeWidth={3} />
      </g>
    );
  }
  const h = r * 0.9;
  return (
    <g>
      <path
        d={`M ${x - w} ${top + 4} L ${x - w * 0.9} ${top - h * 0.55} L ${x - w * 0.45} ${top - h * 0.35} L ${x} ${top - h} L ${x + w * 0.45} ${top - h * 0.35} L ${x + w * 0.9} ${top - h * 0.55} L ${x + w} ${top + 4} Z`}
        fill={color}
        stroke={GOLD_DARK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={x} cy={top - h * 0.38} r={r * 0.13} fill={gem} />
      <rect x={x - w - 4} y={top} width={(w + 4) * 2} height={r * 0.26} rx={5} fill={color} stroke={GOLD_DARK} strokeWidth={3} />
    </g>
  );
};

export const Necklace: React.FC<{color?: string}> = ({color = GOLD}) => (
  <g>
    <path d="M -34 -284 Q 0 -232 34 -284" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-252} r={8} fill={color} stroke={GOLD_DARK} strokeWidth={2} />
    <circle cx={0} cy={-252} r={3.5} fill="#e53935" />
  </g>
);

// कंधे से कमर तक तिरछा दुपट्टा (उत्तरीय)
export const Sash: React.FC<{color: string}> = ({color}) => <path d="M -52 -262 L -34 -284 L 54 -196 L 50 -172 Z" fill={color} />;

// फूलों की माला (वैजयंती)
export const Garland: React.FC = () => {
  const colors = ['#e53935', '#ffb300', '#ffffff', '#43a047'];
  return (
    <g>
      {Array.from({length: 15}, (_, i) => {
        const t = i / 14;
        const x = -42 + 84 * t;
        const y = -282 + Math.sin(t * Math.PI) * 118;
        return <circle key={i} cx={x} cy={y} r={7} fill={colors[i % colors.length]} stroke="#00000022" strokeWidth={1} />;
      })}
    </g>
  );
};

export const Lotus: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`}>
    {[-50, -25, 0, 25, 50].map((a) => (
      <ellipse key={a} cx={0} cy={-18} rx={10} ry={22} fill={a === 0 ? '#f06292' : '#f48fb1'} stroke="#c2185b" strokeWidth={2} transform={`rotate(${a})`} />
    ))}
    <ellipse cx={0} cy={2} rx={22} ry={7} fill="#66bb6a" />
  </g>
);

// सफ़ेद दाढ़ी (ऋषि, ब्रह्मा जी)
export const Beard: React.FC<{x?: number; y?: number; r?: number; length?: number; color?: string}> = ({x = HEAD.x, y = HEAD.y, r = HEAD.r, length = 1.4, color = '#f4f4f4'}) => (
  <g>
    <path d={`M ${x - r * 0.78} ${y + r * 0.15} Q ${x - r * 0.7} ${y + r * (0.6 + length)} ${x} ${y + r * (0.75 + length)} Q ${x + r * 0.7} ${y + r * (0.6 + length)} ${x + r * 0.78} ${y + r * 0.15} Q ${x} ${y + r * 0.55} ${x - r * 0.78} ${y + r * 0.15} Z`} fill={color} />
    <path d={`M ${x - r * 0.4} ${y + r * 0.42} Q ${x} ${y + r * 0.3} ${x + r * 0.4} ${y + r * 0.42}`} stroke={color} strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
  </g>
);
