import React, {useContext} from 'react';
import type {DeviOptions, DevPreset} from '../../types';
import {
  Arm,
  Beard,
  Crown,
  Dhoti,
  Face,
  GOLD,
  GOLD_DARK,
  Garland,
  FaceCtx,
  HEAD,
  Hair,
  HairCap,
  Head,
  INK,
  Legs,
  Lotus,
  Necklace,
  Palm,
  Sash,
  Tilak,
  Torso,
} from './parts';

// हर कैरेक्टर को frame मिलता है ताकि वो ख़ुद हल्की-फुल्की हरकत कर सके
export type FigureProps = {frame: number};

const BLESS: [number, number][] = [
  [50, -262],
  [84, -214],
  [90, -262],
];

// ---------------- श्री राम ----------------
export const Ram: React.FC<FigureProps> = ({frame}) => {
  const skin = '#4f83c9';
  return (
    <g>
      {/* तरकश (पीठ पर) */}
      <g transform="rotate(18 60 -250)">
        <rect x={44} y={-360} width={32} height={140} rx={8} fill="#8d5524" />
        {(frame * 2.5) % 160 < 136 && (
          <rect x={47} y={-356 + ((frame * 2.5) % 160)} width={26} height={5} rx={2} fill="#fff6d5" opacity={0.7} />
        )}
        {[50, 60, 70].map((x) => (
          <g key={x}>
            <line x1={x} y1={-360} x2={x} y2={-392} stroke="#5d4037" strokeWidth={3} />
            <path d={`M ${x} -396 l -5 -12 l 5 4 l 5 -4 Z`} fill="#e53935" />
          </g>
        ))}
      </g>
      <Legs skin={skin} />
      <Torso color={skin} />
      <Dhoti color="#ffcf1f" border="#d32f2f" />
      <Sash color="#ff8f1f" />
      <Necklace />
      {/* धनुष (हल्की सुनहरी चमक) */}
      <path d="M -108 -450 Q -180 -262 -108 -74" stroke={GOLD} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.18 + 0.14 * Math.sin(frame / 9)} />
      <path d="M -108 -450 Q -180 -262 -108 -74" stroke="#8d5524" strokeWidth={11} fill="none" strokeLinecap="round" />
      <line x1={-108} y1={-450} x2={-108} y2={-74} stroke="#f3e5c4" strokeWidth={2.5} />
      <Arm pts={[[-50, -262], [-96, -250], [-140, -262]]} skin={skin} />
      <Arm pts={BLESS} skin={skin} />
      <Palm x={90} y={-262} skin={skin} />
      <Hair />
      <Head skin={skin} />
      <HairCap />
      <Face frame={frame} seed={3} />
      <Tilak kind="u" />
      <Crown />
    </g>
  );
};

// ---------------- श्री कृष्ण ----------------
export const Krishna: React.FC<FigureProps> = ({frame}) => {
  const {speaking} = useContext(FaceCtx);
  const skin = '#3a6fd6';
  const sway = Math.sin(frame / 14) * 3;
  return (
    <g>
      <Legs skin={skin} />
      <Torso color={skin} />
      <Dhoti color="#ffd21f" border="#e53935" />
      <Garland />
      <Hair />
      <Head skin={skin} />
      <HairCap />
      <Face frame={frame} seed={11} eyes="closed" />
      <Tilak kind="u" />
      {/* मोर पंख */}
      <g transform={`rotate(${22 + sway} ${HEAD.x + 18} ${HEAD.y - 60})`}>
        <line x1={HEAD.x + 18} y1={HEAD.y - 50} x2={HEAD.x + 18} y2={HEAD.y - 150} stroke="#6d4c41" strokeWidth={3} />
        <ellipse cx={HEAD.x + 18} cy={HEAD.y - 118} rx={17} ry={42} fill="#2e7d32" />
        <ellipse cx={HEAD.x + 18} cy={HEAD.y - 126} rx={11} ry={16} fill="#26c6da" />
        <ellipse cx={HEAD.x + 18} cy={HEAD.y - 128} rx={6} ry={8} fill="#1a237e" />
      </g>
      <Crown />
      {speaking ? (
        <>
          {/* बोलते समय: बाँसुरी हाथ में नीचे, दूसरा हाथ आशीर्वाद */}
          <Arm pts={[[-50, -262], [-80, -212], [-86, -176]]} skin={skin} />
          <line x1={-96} y1={-236} x2={-78} y2={-96} stroke={GOLD_DARK} strokeWidth={10} strokeLinecap="round" />
          <Arm pts={BLESS} skin={skin} />
          <Palm x={90} y={-262} skin={skin} />
        </>
      ) : (
        <>
      {/* बाँसुरी */}
      <line x1={HEAD.x + 4} y1={HEAD.y + 28} x2={HEAD.x + 178} y2={HEAD.y + 44} stroke={GOLD_DARK} strokeWidth={10} strokeLinecap="round" />
      {Array.from({length: 6}, (_, i) => {
        const t = (frame / 20 + i * 0.37) % 1;
        const sx = HEAD.x + 150 + i * 9 + t * 40;
        const sy = HEAD.y + 20 - t * 70 + (i % 2) * 14;
        const o = Math.sin(t * Math.PI);
        return <path key={`s${i}`} d={`M ${sx} ${sy - 7} L ${sx + 2} ${sy - 2} L ${sx + 7} ${sy} L ${sx + 2} ${sy + 2} L ${sx} ${sy + 7} L ${sx - 2} ${sy + 2} L ${sx - 7} ${sy} L ${sx - 2} ${sy - 2} Z`} fill="#fff59d" opacity={o} />;
      })}
      {[60, 80, 100, 150].map((d) => (
        <circle key={d} cx={HEAD.x + d} cy={HEAD.y + 28 + d * 0.09} r={2.5} fill={INK} />
      ))}
      <Arm pts={[[-50, -262], [10, -236], [70, -298]]} skin={skin} />
      <Arm pts={[[50, -262], [118, -250], [128, -292]]} skin={skin} />
        </>
      )}
    </g>
  );
};

// ---------------- विष्णु जी (चार भुजाएँ) ----------------
export const Vishnu: React.FC<FigureProps> = ({frame}) => {
  const skin = '#3f72cf';
  const spin = frame * 6;
  return (
    <g>
      <Legs skin={skin} />
      <Torso color={skin} />
      <Dhoti color="#ffd21f" border="#d32f2f" />
      <Sash color="#ff8f1f" />
      <Necklace />
      {/* ऊपर के दो हाथ: शंख और चक्र */}
      <Arm pts={[[-48, -258], [-108, -296], [-124, -366]]} skin={skin} />
      <Arm pts={[[48, -258], [108, -296], [124, -366]]} skin={skin} />
      <g transform="translate(-128, -404)">
        <path d="M -18 20 Q -26 -10 0 -34 Q 22 -14 16 18 Q 0 30 -18 20 Z" fill="#fffaf0" stroke="#d7ccc8" strokeWidth={3} />
        <path d="M -10 10 Q 0 -6 8 8" stroke="#f48fb1" strokeWidth={3} fill="none" />
      </g>
      <g transform={`translate(130, -408) rotate(${spin})`}>
        <circle r={30} fill="none" stroke={GOLD} strokeWidth={7} />
        {Array.from({length: 8}, (_, i) => (
          <line key={i} x1={0} y1={0} x2={30 * Math.cos((i * Math.PI) / 4)} y2={30 * Math.sin((i * Math.PI) / 4)} stroke={GOLD_DARK} strokeWidth={3} />
        ))}
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d="M 30 -5 L 40 0 L 30 5 Z" fill={GOLD} transform={`rotate(${i * 30})`} />
        ))}
        <circle r={7} fill="#e53935" />
      </g>
      {/* नीचे के दो हाथ: कमल और आशीर्वाद */}
      <Arm pts={[[-50, -250], [-82, -200], [-92, -168]]} skin={skin} />
      <Lotus x={-94} y={-176} s={0.9} />
      <Arm pts={BLESS} skin={skin} />
      <Palm x={90} y={-262} skin={skin} />
      <Hair />
      <Head skin={skin} />
      <HairCap />
      <Face frame={frame} seed={7} />
      <Tilak kind="u" />
      <Crown tall />
    </g>
  );
};

// ---------------- शिव जी ----------------
export const Shiva: React.FC<FigureProps> = ({frame}) => {
  const skin = '#8fb3d9';
  const snakeBob = Math.sin(frame / 9) * 4;
  return (
    <g>
      {/* जटाएँ (पीछे) */}
      <path d={`M ${-HEAD.r - 6} ${HEAD.y} Q -78 -250 -58 -214 L -34 -240 Q -40 -290 ${-HEAD.r + 10} ${HEAD.y + 10} Z`} fill="#3b2a20" />
      <path d={`M ${HEAD.r + 6} ${HEAD.y} Q 78 -250 58 -214 L 34 -240 Q 40 -290 ${HEAD.r - 10} ${HEAD.y + 10} Z`} fill="#3b2a20" />
      {/* त्रिशूल + डमरू */}
      <line x1={-122} y1={-8} x2={-122} y2={-480} stroke="#7a828c" strokeWidth={9} strokeLinecap="round" />
      <path d="M -160 -520 L -160 -486 Q -160 -466 -122 -466 Q -84 -466 -84 -486 L -84 -520" stroke="#7a828c" strokeWidth={9} fill="none" strokeLinecap="round" />
      <line x1={-122} y1={-466} x2={-122} y2={-548} stroke="#7a828c" strokeWidth={9} strokeLinecap="round" />
      {[-160, -122, -84].map((x) => (
        <path key={x} d={`M ${x - 9} ${x === -122 ? -546 : -518} L ${x} ${x === -122 ? -566 : -538} L ${x + 9} ${x === -122 ? -546 : -518} Z`} fill="#7a828c" />
      ))}
      <g transform="translate(-122, -436)">
        <path d="M -22 -14 L -22 14 L 0 0 Z M 22 -14 L 22 14 L 0 0 Z" fill="#b5651d" />
        <line x1={-22} y1={0} x2={22} y2={0} stroke="#e53935" strokeWidth={3} />
      </g>
      <Legs skin={skin} />
      <Torso color={skin} />
      {/* बाघम्बर */}
      <Dhoti color="#f2a03d" stripes />
      {/* रुद्राक्ष माला */}
      {Array.from({length: 13}, (_, i) => {
        const t = i / 12;
        return <circle key={i} cx={-40 + 80 * t} cy={-282 + Math.sin(t * Math.PI) * 74} r={5} fill="#6d3b1f" />;
      })}
      {/* गले में नाग */}
      <path d="M -36 -286 Q 0 -250 36 -286" stroke="#3e8e41" strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={`M 36 -286 Q 56 -300 58 ${-330 + snakeBob}`} stroke="#3e8e41" strokeWidth={11} fill="none" strokeLinecap="round" />
      <ellipse cx={60} cy={-342 + snakeBob} rx={15} ry={19} fill="#3e8e41" />
      <circle cx={55} cy={-346 + snakeBob} r={2.5} fill="#ffeb3b" />
      <circle cx={65} cy={-346 + snakeBob} r={2.5} fill="#ffeb3b" />
      <Arm pts={[[-50, -262], [-96, -246], [-122, -232]]} skin={skin} />
      <Arm pts={BLESS} skin={skin} />
      <Palm x={90} y={-262} skin={skin} />
      <Head skin={skin} earrings={false} />
      <HairCap color="#3b2a20" />
      <Face frame={frame} eyes="closed" />
      <Tilak kind="tripundra" />
      {/* जटाजूट और चंद्रमा */}
      <ellipse cx={0} cy={HEAD.y - HEAD.r - 18} rx={30} ry={30} fill="#3b2a20" />
      <ellipse cx={0} cy={HEAD.y - HEAD.r - 50} rx={18} ry={18} fill="#3b2a20" />
      <mask id="shivaMoon">
        <circle cx={26} cy={HEAD.y - 76} r={20} fill="#fff" />
        <circle cx={36} cy={HEAD.y - 82} r={17} fill="#000" />
      </mask>
      <circle cx={26} cy={HEAD.y - 76} r={20} fill="#fff8e1" mask="url(#shivaMoon)" />
    </g>
  );
};

// ---------------- हनुमान जी ----------------
export const Hanuman: React.FC<FigureProps> = ({frame}) => {
  const skin = '#e4602c';
  const tail = Math.sin(frame / 12) * 5;
  return (
    <g>
      {/* पूँछ */}
      <g transform={`rotate(${tail} -40 -160)`}>
        <path d="M -40 -164 C -170 -150, -190 -330, -124 -380 C -100 -398, -134 -424, -156 -398" stroke={skin} strokeWidth={17} fill="none" strokeLinecap="round" />
      </g>
      <Legs skin={skin} />
      <Torso color={skin} />
      <Dhoti color="#c62828" border={GOLD} length={-100} />
      <Necklace />
      {/* गदा */}
      <line x1={84} y1={-150} x2={124} y2={-392} stroke={GOLD_DARK} strokeWidth={13} strokeLinecap="round" />
      <g transform="translate(128, -428)">
        <circle r={44} fill={GOLD} stroke={GOLD_DARK} strokeWidth={4} />
        <path d="M -44 0 Q 0 16 44 0 M -38 -22 Q 0 -8 38 -22 M -38 22 Q 0 36 38 22" stroke={GOLD_DARK} strokeWidth={3} fill="none" />
        <path d="M -8 -42 L 0 -62 L 8 -42 Z" fill={GOLD_DARK} />
      </g>
      <Arm pts={[[50, -262], [92, -232], [98, -212]]} skin={skin} />
      <Arm pts={[[-50, -262], [-66, -206], [-16, -230]]} skin={skin} />
      <Head skin={skin} />
      {/* मुख (थूथन) */}
      <ellipse cx={0} cy={HEAD.y + 20} rx={34} ry={26} fill="#f6c79a" />
      <ellipse cx={0} cy={HEAD.y + 8} rx={7} ry={4.5} fill="#5d4037" />
      <Face frame={frame} seed={21} />
      <Tilak kind="u" />
      <Crown />
    </g>
  );
};

// ---------------- गणेश जी ----------------
export const Ganesha: React.FC<FigureProps> = ({frame}) => {
  const skin = '#f2a27e';
  const r = 60;
  const hy = HEAD.y - 4;
  const ear = Math.sin(frame / 10) * 5;
  return (
    <g>
      {/* कान */}
      <g transform={`rotate(${-ear} -60 ${hy})`}>
        <ellipse cx={-74} cy={hy + 8} rx={44} ry={58} fill={skin} />
        <ellipse cx={-74} cy={hy + 8} rx={28} ry={40} fill="#f7b9b0" />
      </g>
      <g transform={`rotate(${ear} 60 ${hy})`}>
        <ellipse cx={74} cy={hy + 8} rx={44} ry={58} fill={skin} />
        <ellipse cx={74} cy={hy + 8} rx={28} ry={40} fill="#f7b9b0" />
      </g>
      <Legs skin={skin} />
      {/* बड़ा पेट */}
      <rect x={-14} y={-300} width={28} height={30} fill={skin} />
      <ellipse cx={0} cy={-212} rx={80} ry={84} fill={skin} />
      <circle cx={0} cy={-196} r={4} fill="#c47a5a" />
      <line x1={-50} y1={-276} x2={62} y2={-160} stroke="#fffde7" strokeWidth={3} />
      <Dhoti color="#ffcf1f" border="#d32f2f" wide={16} />
      <path d="M -72 -176 Q 0 -150 72 -176" stroke="#3e8e41" strokeWidth={8} fill="none" />
      <Necklace />
      {/* मोदक की थाली */}
      <Arm pts={[[-62, -262], [-104, -214], [-86, -170]]} skin={skin} />
      <ellipse cx={-86} cy={-162} rx={34} ry={9} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
      {[-104, -86, -68].map((x, i) => (
        <path key={x} d={`M ${x - 10} ${-168 - (i === 1 ? 10 : 0)} Q ${x} ${-196 - (i === 1 ? 10 : 0)} ${x + 10} ${-168 - (i === 1 ? 10 : 0)} Z`} fill="#fff3d6" stroke="#e0c08a" strokeWidth={2} />
      ))}
      <Arm pts={[[62, -262], [94, -214], [98, -262]]} skin={skin} />
      <Palm x={98} y={-262} skin={skin} />
      {/* सिर और सूँड */}
      <circle cx={0} cy={hy} r={r} fill={skin} />
      <path d={`M 0 ${hy + 14} C 4 ${hy + 64}, -8 ${hy + 100}, -40 ${hy + 98} C -60 ${hy + 96}, -64 ${hy + 76}, -50 ${hy + 70}`} stroke="#c9775a" strokeWidth={33} fill="none" strokeLinecap="round" />
      <path d={`M 0 ${hy + 14} C 4 ${hy + 64}, -8 ${hy + 100}, -40 ${hy + 98} C -60 ${hy + 96}, -64 ${hy + 76}, -50 ${hy + 70}`} stroke={skin} strokeWidth={27} fill="none" strokeLinecap="round" />
      <path d={`M 0 ${hy + 14} C 4 ${hy + 64}, -8 ${hy + 100}, -40 ${hy + 98}`} stroke="#e08f6c" strokeWidth={3} fill="none" strokeDasharray="4 10" />
      <path d={`M 20 ${hy + 30} Q 34 ${hy + 46} 30 ${hy + 64}`} stroke="#fffaf0" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M -20 ${hy + 30} L -24 ${hy + 40}`} stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" />
      <Face x={0} y={hy - 8} r={50} frame={frame} seed={40} mouth="none" />
      <Tilak x={0} y={hy - 8} r={50} kind="u" />
      <Crown x={0} y={hy} r={r} />
      {/* मूषक */}
      <g transform="translate(96, -14)">
        <ellipse rx={26} ry={16} fill="#9e9e9e" />
        <circle cx={22} cy={-10} r={11} fill="#9e9e9e" />
        <circle cx={20} cy={-20} r={6} fill="#bdbdbd" />
        <circle cx={27} cy={-11} r={2} fill={INK} />
        <path d="M -26 0 Q -44 -4 -48 -18" stroke="#9e9e9e" strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};

// ---------------- ब्रह्मा जी (तीन दिखते मुख) ----------------
export const Brahma: React.FC<FigureProps> = ({frame}) => {
  const skin = '#f0bf73';
  const side = (x: number, seed: number) => (
    <g>
      <Head x={x} y={-318} r={40} skin={skin} />
      <Beard x={x} y={-318} r={40} />
      <Face x={x} y={-318} r={40} frame={frame} seed={seed} mouth="none" eyes="closed" />
      <Crown x={x} y={-318} r={40} />
    </g>
  );
  return (
    <g>
      <Legs skin={skin} />
      <Torso color={skin} />
      <Dhoti color="#c62828" border={GOLD} length={-30} />
      <Sash color="#fafafa" />
      {side(-66, 5)}
      {side(66, 9)}
      {/* वेद के पास तैरती दिव्य रोशनी */}
      <circle cx={-98} cy={-190} r={52 + Math.sin(frame / 10) * 6} fill="#fff3b0" opacity={0.35} />
      {Array.from({length: 4}, (_, i) => {
        const t = (frame / 45 + i / 4) % 1;
        return <circle key={`m${i}`} cx={-118 + i * 14} cy={-210 - t * 90} r={4} fill="#ffe082" opacity={1 - t} />;
      })}
      {/* वेद (पुस्तक) */}
      <Arm pts={[[-50, -262], [-90, -216], [-96, -186]]} skin={skin} />
      <g transform="translate(-98, -188) rotate(-8)">
        <rect x={-30} y={-22} width={60} height={42} rx={4} fill="#8d3b1f" stroke={GOLD} strokeWidth={3} />
        <line x1={0} y1={-22} x2={0} y2={20} stroke={GOLD} strokeWidth={3} />
      </g>
      <Arm pts={BLESS} skin={skin} />
      <Palm x={90} y={-262} skin={skin} />
      <Head skin={skin} />
      <Beard length={1.7} />
      <Face frame={frame} seed={1} mouth="none" />
      <Tilak kind="u" />
      <Crown tall />
    </g>
  );
};

// ---------------- रावण (दस सिर) ----------------
export const Ravan: React.FC<FigureProps> = ({frame}) => {
  const skin = '#c98b5a';
  const heads = Array.from({length: 10}, (_, i) => {
    const x = -243 + i * 54;
    const d = Math.abs(x) / 243;
    return {x, d, r: 44 - d * 13, y: -330 + d * 22};
  }).sort((a, b) => b.d - a.d);
  return (
    <g>
      {/* लबादा */}
      <path d="M -60 -280 Q -150 -150 -120 -40 L 120 -40 Q 150 -150 60 -280 Z" fill="#3d1450" />
      <Legs skin={skin} />
      <Torso color="#6a1b2a" wide={8} />
      <path d="M -40 -270 L 0 -200 L 40 -270" stroke={GOLD} strokeWidth={6} fill="none" />
      <Dhoti color="#6a1b2a" border={GOLD} wide={6} />
      {/* तलवार */}
      <path d="M 96 -206 Q 168 -300 126 -440" stroke="#cfd8dc" strokeWidth={14} fill="none" strokeLinecap="round" />
      <rect x={78} y={-214} width={40} height={10} rx={4} fill={GOLD} transform="rotate(-30 98 -209)" />
      <Arm pts={[[58, -262], [92, -226], [96, -206]]} skin={skin} />
      <Arm pts={[[-58, -262], [-100, -216], [-62, -176]]} skin={skin} />
      {heads.map((h, i) => (
        <g key={i}>
          <Head x={h.x} y={h.y} r={h.r} skin={skin} />
          {[-1, 1].map((d) => (
            <circle key={d} cx={h.x + d * 18 * (h.r / 52)} cy={h.y + 2 * (h.r / 52)} r={13 * (h.r / 52)} fill="#ff1744" opacity={0.35 + 0.25 * Math.sin(frame / 6 + i)} />
          ))}
          <Face x={h.x} y={h.y} r={h.r} frame={frame} seed={i * 13} eyes="angry" mouth="frown" />
          {[-1, 1].map((d) => (
            <circle key={`p${d}`} cx={h.x + d * 18 * (h.r / 52)} cy={h.y + 2 * (h.r / 52)} r={2.6 * (h.r / 52)} fill="#ff5252" />
          ))}
          <path
            d={`M ${h.x - h.r * 0.42} ${h.y + h.r * 0.44} Q ${h.x - h.r * 0.12} ${h.y + h.r * 0.3} ${h.x} ${h.y + h.r * 0.4} Q ${h.x + h.r * 0.12} ${h.y + h.r * 0.3} ${h.x + h.r * 0.42} ${h.y + h.r * 0.44}`}
            stroke={INK}
            strokeWidth={h.r * 0.12}
            fill="none"
            strokeLinecap="round"
          />
          <Crown x={h.x} y={h.y} r={h.r} color="#b8860b" gem="#311b92" />
        </g>
      ))}
    </g>
  );
};

// ---------------- ऋषि ----------------
export const Rishi: React.FC<FigureProps> = ({frame}) => {
  const skin = '#e2b48a';
  const robe = '#f57c00';
  return (
    <g>
      <Legs skin={skin} />
      <Torso color={robe} />
      <Dhoti color={robe} length={-20} />
      <Sash color="#ffb74d" />
      {/* कमंडल */}
      <Arm pts={[[-50, -262], [-82, -210], [-88, -168]]} skin={skin} />
      <g transform="translate(-90, -140)">
        <path d="M -24 -20 Q -30 22 0 26 Q 30 22 24 -20 Z" fill="#b8860b" />
        <path d="M -20 -20 Q 0 -54 20 -20" stroke="#8d6e63" strokeWidth={4} fill="none" />
        <path d="M 24 -10 L 40 -22" stroke="#b8860b" strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* माला */}
      <Arm pts={[[50, -262], [80, -214], [70, -196]]} skin={skin} />
      {Array.from({length: 8}, (_, i) => (
        <circle key={i} cx={70 + Math.cos(i) * 12} cy={-180 + i * 5} r={4} fill="#6d3b1f" />
      ))}
      <Head skin={skin} earrings={false} />
      <Beard length={2} />
      <Face frame={frame} eyes="closed" mouth="none" />
      <Tilak kind="tripundra" />
      <ellipse cx={0} cy={HEAD.y - HEAD.r + 4} rx={42} ry={16} fill="#f4f4f4" />
      <ellipse cx={0} cy={HEAD.y - HEAD.r - 18} rx={22} ry={22} fill="#f4f4f4" />
    </g>
  );
};

// ---------------- भक्त (पुरुष) — नमस्ते मुद्रा ----------------
export const Bhakt: React.FC<FigureProps> = ({frame}) => {
  const skin = '#d8a274';
  return (
    <g>
      <Legs skin={skin} />
      <Dhoti color="#fafafa" length={-20} />
      <Torso color="#ff9933" />
      <rect x={-54} y={-200} width={108} height={46} rx={14} fill="#ff9933" />
      <Arm pts={[[-50, -262], [-52, -204], [-8, -228]]} skin={skin} bangle={false} />
      <Arm pts={[[50, -262], [52, -204], [8, -228]]} skin={skin} bangle={false} />
      <ellipse cx={0} cy={-240} rx={11} ry={24} fill={skin} />
      <Head skin={skin} earrings={false} />
      <HairCap />
      <Face frame={frame} seed={60} />
      <Tilak kind="dot" />
    </g>
  );
};

// ---------------- भक्त (स्त्री) — नमस्ते मुद्रा (सीता/पार्वती की जगह भी) ----------------
export const Bhaktin: React.FC<FigureProps> = ({frame}) => {
  const skin = '#e0a982';
  const saree = '#c2185b';
  return (
    <g>
      <path d={`M -50 ${HEAD.y} Q -70 -230 -46 -160 L 46 -160 Q 70 -230 50 ${HEAD.y} Z`} fill="#1d1a26" />
      <Legs skin={skin} />
      <Torso color={saree} />
      <Dhoti color={saree} border={GOLD} length={-14} wide={4} />
      <path d="M -52 -280 L -20 -290 L 56 -170 L 30 -160 Z" fill="#e91e63" />
      <Arm pts={[[-50, -262], [-52, -204], [-8, -228]]} skin={skin} />
      <Arm pts={[[50, -262], [52, -204], [8, -228]]} skin={skin} />
      <ellipse cx={0} cy={-240} rx={11} ry={24} fill={skin} />
      <Necklace />
      <Head skin={skin} />
      <HairCap />
      <Face frame={frame} seed={33} />
      <Tilak kind="dot" />
    </g>
  );
};

// ---------------- दैत्य / असुर ----------------
export const Daitya: React.FC<FigureProps> = ({frame}) => {
  const skin = '#3e6b54';
  const sway = Math.sin(frame / 11) * 3;
  const flame = (i: number) => Math.sin(frame / 4 + i) * 6;
  return (
    <g>
      {/* जलते हुए बाल */}
      <path
        d={`M -58 ${HEAD.y - 10} L -66 ${HEAD.y - 70 + flame(1)} L -36 ${HEAD.y - 48} L -26 ${HEAD.y - 104 + flame(2)} L 0 ${HEAD.y - 60} L 22 ${HEAD.y - 110 + flame(3)} L 36 ${HEAD.y - 50} L 66 ${HEAD.y - 74 + flame(4)} L 58 ${HEAD.y - 10} Z`}
        fill="#d84315"
      />
      <Legs skin={skin} />
      <Torso color={skin} wide={20} />
      {/* चमड़े की पट्टियाँ */}
      <path d="M -66 -276 L 72 -168 M 66 -276 L -72 -168" stroke="#5d4037" strokeWidth={12} />
      <Dhoti color="#212121" border="#b71c1c" wide={14} length={-84} />
      {/* खोपड़ियों की माला */}
      {Array.from({length: 7}, (_, i) => {
        const t = i / 6;
        const x = -40 + 80 * t;
        const y = -282 + Math.sin(t * Math.PI) * 62;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill="#f5f0e1" />
            <circle cx={x - 3} cy={y - 1} r={2} fill={INK} />
            <circle cx={x + 3} cy={y - 1} r={2} fill={INK} />
          </g>
        );
      })}
      {/* काँटेदार गदा */}
      <g transform={`rotate(${sway} 100 -210)`}>
        <line x1={96} y1={-170} x2={132} y2={-370} stroke="#4e342e" strokeWidth={14} strokeLinecap="round" />
        <g transform="translate(140, -420) rotate(10)">
          {Array.from({length: 10}, (_, i) => (
            <path key={i} d="M 30 -8 L 48 0 L 30 8 Z" fill="#9e9e9e" transform={`rotate(${i * 36})`} />
          ))}
          <ellipse rx={34} ry={56} fill="#5d4037" stroke="#3e2723" strokeWidth={4} />
          <path d="M 0 -56 L 0 -76" stroke="#9e9e9e" strokeWidth={8} strokeLinecap="round" />
        </g>
      </g>
      <Arm pts={[[66, -262], [96, -230], [100, -210]]} skin={skin} width={26} />
      {/* उठी हुई मुट्ठी */}
      <Arm pts={[[-66, -262], [-116, -262], [-126, -326]]} skin={skin} width={26} />
      {/* सींग */}
      <path d={`M -38 ${HEAD.y - 34} Q -70 ${HEAD.y - 50} -82 ${HEAD.y - 106} Q -60 ${HEAD.y - 74} -24 ${HEAD.y - 46} Z`} fill="#efe6cf" stroke="#bfae8a" strokeWidth={3} />
      <path d={`M 38 ${HEAD.y - 34} Q 70 ${HEAD.y - 50} 82 ${HEAD.y - 106} Q 60 ${HEAD.y - 74} 24 ${HEAD.y - 46} Z`} fill="#efe6cf" stroke="#bfae8a" strokeWidth={3} />
      <Head skin={skin} />
      {/* लाल-पीली आँखें */}
      <circle cx={-18} cy={HEAD.y + 2} r={10} fill="#ffeb3b" />
      <circle cx={18} cy={HEAD.y + 2} r={10} fill="#ffeb3b" />
      <Face frame={frame} seed={77} eyes="angry" mouth="frown" />
      {/* मूँछ और नुकीले दाँत */}
      <path d={`M -26 ${HEAD.y + 22} Q -10 ${HEAD.y + 12} 0 ${HEAD.y + 20} Q 10 ${HEAD.y + 12} 26 ${HEAD.y + 22}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M -12 ${HEAD.y + 28} L -8 ${HEAD.y + 42} L -4 ${HEAD.y + 28} Z M 4 ${HEAD.y + 28} L 8 ${HEAD.y + 42} L 12 ${HEAD.y + 28} Z`} fill="#ffffff" />
    </g>
  );
};

// ---------------- देवी (सीता, पार्वती, लक्ष्मी, दुर्गा, सरस्वती) ----------------

const DEVI_PRESETS: Record<DevPreset, Required<Omit<DeviOptions, 'preset'>>> = {
  sita: {sareeColor: '#d81b60', borderColor: GOLD, skin: '#f1c69a', crown: 'tiara', jewelry: 'light', holding: 'lotus'},
  parvati: {sareeColor: '#2e7d32', borderColor: '#e53935', skin: '#f0c08e', crown: 'mukut', jewelry: 'heavy', holding: 'lotus'},
  lakshmi: {sareeColor: '#c62828', borderColor: GOLD, skin: '#f3c98f', crown: 'mukut', jewelry: 'heavy', holding: 'kalash'},
  durga: {sareeColor: '#b71c1c', borderColor: GOLD, skin: '#f2c185', crown: 'mukut', jewelry: 'heavy', holding: 'trishul'},
  saraswati: {sareeColor: '#fafafa', borderColor: GOLD, skin: '#f3cd9e', crown: 'tiara', jewelry: 'light', holding: 'veena'},
};

export const resolveDevi = (opts?: DeviOptions) => ({...DEVI_PRESETS[opts?.preset ?? 'sita'], ...Object.fromEntries(Object.entries(opts ?? {}).filter(([, v]) => v !== undefined))}) as Required<Omit<DeviOptions, 'preset'>>;

export const Devi: React.FC<FigureProps & {opts?: DeviOptions}> = ({frame, opts}) => {
  const o = resolveDevi(opts);
  const skin = o.skin;
  const heavy = o.jewelry === 'heavy';
  const pallu = o.sareeColor === '#fafafa' ? '#ffe082' : o.sareeColor;
  return (
    <g>
      {/* लंबे बाल */}
      <path d={`M -52 ${HEAD.y} Q -74 -220 -50 -150 L 50 -150 Q 74 -220 52 ${HEAD.y} Z`} fill="#1d1a26" />
      {/* त्रिशूल (दुर्गा) — हाथ के पीछे */}
      {o.holding === 'trishul' && (
        <g>
          <line x1={-118} y1={-8} x2={-118} y2={-470} stroke="#b0bec5" strokeWidth={9} strokeLinecap="round" />
          <path d="M -150 -505 L -150 -476 Q -150 -458 -118 -458 Q -86 -458 -86 -476 L -86 -505" stroke="#b0bec5" strokeWidth={9} fill="none" strokeLinecap="round" />
          <line x1={-118} y1={-458} x2={-118} y2={-532} stroke="#b0bec5" strokeWidth={9} strokeLinecap="round" />
          <path d="M -124 -548 L -118 -566 L -112 -548 Z" fill="#b0bec5" />
          <path d="M -124 -430 L -112 -430 L -100 -410 L -136 -410 Z" fill="#e53935" />
        </g>
      )}
      <Legs skin={skin} />
      <Torso color={o.sareeColor} />
      <Dhoti color={o.sareeColor} border={o.borderColor} length={-12} wide={6} />
      {/* पल्लू */}
      <path d="M -52 -282 L -18 -292 L 60 -166 L 30 -152 Z" fill={pallu} />
      <path d="M -18 -292 L 60 -166" stroke={o.borderColor} strokeWidth={6} />
      {heavy && <path d="M -40 -282 Q 0 -200 40 -282" stroke={GOLD} strokeWidth={7} fill="none" />}
      <Necklace />
      {/* बायाँ हाथ: कमल / कलश / वीणा */}
      <Arm pts={[[-50, -262], [-86, -212], [-92, -176]]} skin={skin} />
      {o.holding === 'lotus' && <Lotus x={-94} y={-186} s={0.95} />}
      {o.holding === 'kalash' && (
        <g transform="translate(-94, -160)">
          <path d="M -26 -22 Q -34 22 0 26 Q 34 22 26 -22 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={3} />
          <rect x={-14} y={-34} width={28} height={12} rx={4} fill={GOLD_DARK} />
          {[-12, 0, 12].map((x) => (
            <ellipse key={x} cx={x} cy={-40} rx={6} ry={14} fill="#43a047" transform={`rotate(${x * 2} ${x} -40)`} />
          ))}
          {[0, 1, 2].map((i) => {
            const t = (frame / 25 + i / 3) % 1;
            return <circle key={i} cx={-6 + i * 6} cy={30 + t * 70} r={5} fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.5} opacity={1 - t} />;
          })}
        </g>
      )}
      {o.holding === 'veena' && (
        <g transform="translate(-60, -190) rotate(-55)">
          <line x1={-120} y1={0} x2={110} y2={0} stroke="#8d5524" strokeWidth={10} strokeLinecap="round" />
          <circle cx={-110} cy={10} r={26} fill="#a1662f" />
          <circle cx={92} cy={10} r={20} fill="#a1662f" />
          {[-4, 0, 4].map((d) => (
            <line key={d} x1={-110} y1={d - 6} x2={100} y2={d - 6} stroke="#fff3c4" strokeWidth={1} />
          ))}
        </g>
      )}
      {/* दायाँ हाथ: आशीर्वाद */}
      <Arm pts={[[50, -262], [84, -214], [90, -262]]} skin={skin} />
      <Palm x={90} y={-262} skin={skin} />
      <Head skin={skin} />
      <HairCap />
      <Face frame={frame} seed={45} />
      <Tilak kind="dot" />
      {heavy && (
        <>
          <line x1={0} y1={HEAD.y - HEAD.r + 6} x2={0} y2={HEAD.y - 34} stroke={GOLD} strokeWidth={3} />
          <circle cx={0} cy={HEAD.y - 32} r={6} fill={GOLD} stroke="#e53935" strokeWidth={2} />
          <circle cx={9} cy={HEAD.y + 14} r={5} fill="none" stroke={GOLD} strokeWidth={2.5} />
        </>
      )}
      {o.crown === 'mukut' && <Crown />}
      {o.crown === 'tiara' && (
        <g>
          <path d={`M -44 ${HEAD.y - 26} Q 0 ${HEAD.y - 66} 44 ${HEAD.y - 26}`} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M -10 ${HEAD.y - 50} L 0 ${HEAD.y - 72} L 10 ${HEAD.y - 50} Z`} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
          <circle cx={0} cy={HEAD.y - 54} r={4} fill="#e53935" />
        </g>
      )}
    </g>
  );
};
