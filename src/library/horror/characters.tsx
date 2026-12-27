import React, {useContext} from 'react';
import type {HorrorCharacterId, Mood} from '../../types';
import {FaceCtx, blink} from '../characters/parts';

// ============================================================
//  हॉरर चैनल के हाथ से बने पात्र। पैर (0,0) पर, सिर का बीच (0,-330) पर।
//  (तांत्रिक, गाँव के लोग वग़ैरह channels/horror/characters/*.json में हैं)
//  नया पात्र: यहाँ बनाएँ → HORROR_CHARACTERS → types.ts का HorrorCharacterId
//  → channels/horror/catalog.json
// ============================================================

type Fig = React.FC<{frame: number}>;

// ---------- भूत: सफ़ेद, धुँधला, हवा में तैरता ----------
const Ghost: Fig = ({frame}) => {
  const {talk, mood} = useContext(FaceCtx);
  const float = Math.sin(frame / 16) * 12 - 34;
  const flicker = 0.86 + 0.08 * Math.sin(frame / 5) + (frame % 71 < 2 ? -0.35 : 0);
  const hem = Array.from({length: 7}, (_, i) => {
    const x = 104 - i * 34.6;
    const y = -30 + (i % 2 ? -46 : 0) + Math.sin(frame / 9 + i) * 9;
    return `Q ${x + 16} ${y + 18} ${x} ${y}`;
  }).join(' ');
  const open = mood === 'shocked' || mood === 'evil' ? 16 : 7;
  return (
    <g transform={`translate(${Math.sin(frame / 27) * 7}, ${float})`} opacity={flicker}>
      <defs>
        <linearGradient id="ghostBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2f8ff" />
          <stop offset="60%" stopColor="#b8cbe0" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#7f98b8" stopOpacity={0.05} />
        </linearGradient>
        <radialGradient id="ghostGlow">
          <stop offset="0%" stopColor="#cfe6ff" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#cfe6ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-230} rx={210} ry={260} fill="url(#ghostGlow)" />
      {/* लटकती बाँहें */}
      {[-1, 1].map((d) => (
        <path key={d} d={`M ${d * 58} -262 Q ${d * 132} -238 ${d * (128 + Math.sin(frame / 13) * 6)} -150 Q ${d * 120} -128 ${d * 106} -152 Q ${d * 98} -200 ${d * 52} -206 Z`} fill="#d5e3f2" />
      ))}
      <path d={`M 0 -396 C 62 -396 74 -330 80 -270 C 90 -190 104 -110 104 -30 ${hem} C -104 -110 -90 -190 -80 -270 C -74 -330 -62 -396 0 -396 Z`} fill="url(#ghostBody)" />
      {/* खोखली आँखें और मुँह */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M ${d * 22} -358 Q ${d * 40} -340 ${d * 24} -312 Q ${d * 5} -332 ${d * 22} -358 Z`} fill="#0b1018" />
          <circle cx={d * 22} cy={-334} r={3.2} fill={mood === 'evil' ? '#ff2a2a' : '#dff0ff'} />
        </g>
      ))}
      <ellipse cx={0} cy={-288} rx={11 + talk * 4} ry={open + talk * 16} fill="#0b1018" />
    </g>
  );
};

// ---------- चुड़ैल: बिखरे लंबे बाल, सफ़ेद साड़ी, उल्टे पैर ----------
const Chudail: Fig = ({frame}) => {
  const {talk, mood} = useContext(FaceCtx);
  const sway = Math.sin(frame / 20) * 5;
  const b = blink(frame, 40);
  const skin = '#a9b39c';
  const eye = mood === 'calm' ? '#f4f4e8' : '#ff3524';
  const twitch = frame % 83 < 5 ? 7 : 0;
  return (
    <g>
      {/* उल्टे पैर: एड़ी आगे, पंजे पीछे की ओर */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 36}, 0)`}>
          <rect x={-9} y={-62} width={18} height={54} rx={8} fill={skin} />
          <path d={`M ${-d * 6} -16 Q ${-d * 28} -16 ${-d * 32} -5 Q ${-d * 20} 4 ${d * 12} 2 Q ${d * 16} -12 ${d * 8} -16 Z`} fill={skin} />
          <circle cx={d * 5} cy={-6} r={8} fill="#8f9a83" />
        </g>
      ))}
      <g transform={`rotate(${sway * 0.3})`}>
        {/* पीछे के बाल */}
        <path d={`M -62 -350 Q -120 -250 ${-104 + sway} -120 L -70 -150 L ${-58 + sway} -96 L -34 -140 L 34 -140 L ${60 + sway} -92 L 72 -150 L ${106 + sway} -124 Q 122 -250 62 -350 Z`} fill="#0d0b12" />
        <path d="M -52 -282 Q 0 -300 52 -282 L 88 -40 Q 60 -56 44 -36 Q 22 -54 0 -34 Q -24 -54 -44 -36 Q -62 -56 -88 -40 Z" fill="#d9d6ca" />
        <path d="M -48 -278 L 70 -120 L 82 -56 L 64 -52 Q 34 -170 -56 -240 Z" fill="#b9b4a4" />
        <path d="M -88 -40 L -84 -66 L 84 -66 L 88 -40 Q 60 -56 44 -36 Q 22 -54 0 -34 Q -24 -54 -44 -36 Q -62 -56 -88 -40 Z" fill="#7c1c1c" />
        {/* पंजे जैसे हाथ */}
        {[-1, 1].map((d) => {
          const hx = d * 126;
          const hy = -236 + Math.sin(frame / 12 + d) * 8;
          return (
            <g key={d}>
              <polyline points={`${d * 48},-266 ${d * 92},-196 ${hx},${hy}`} fill="none" stroke={skin} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
              {[-26, -9, 8, 25].map((a) => (
                <path key={a} d="M -4 0 L 0 -40 L 4 0 Z" fill={skin} stroke="#5e6654" strokeWidth={1} transform={`translate(${hx}, ${hy}) rotate(${a + d * 14})`} />
              ))}
            </g>
          );
        })}
        <g transform={`rotate(${twitch + sway * 0.6}, 0, -290)`}>
          <rect x={-13} y={-296} width={26} height={30} fill="#98a28b" />
          <path d="M -48 -346 Q -48 -388 0 -388 Q 48 -388 48 -346 Q 46 -296 0 -272 Q -46 -296 -48 -346 Z" fill={skin} />
          {[-1, 1].map((d) => (
            <g key={d}>
              <ellipse cx={d * 19} cy={-334} rx={15} ry={13} fill="#39402f" />
              <ellipse cx={d * 19} cy={-334} rx={9} ry={9 * b} fill={eye} />
              <circle cx={d * 19} cy={-334} r={2.6 * b} fill="#120404" />
            </g>
          ))}
          <path d={`M -24 -304 Q 0 ${-292 + talk * 8} 24 -304 Q 14 ${-280 + talk * 18} 0 ${-280 + talk * 20} Q -14 ${-280 + talk * 18} -24 -304 Z`} fill="#24070a" />
          {[-13, -4, 5, 14].map((x) => (
            <path key={x} d={`M ${x - 3.5} -301 L ${x} -291 L ${x + 3.5} -301 Z`} fill="#e6dfbf" />
          ))}
          {/* चेहरे पर गिरते बाल */}
          <path d={`M 0 -398 Q -70 -398 -66 -320 Q -66 -262 ${-54 + sway} -226 L -44 -272 L ${-36 + sway * 0.5} -240 Q -46 -318 -18 -366 Q -8 -340 ${-6 + sway * 0.4} -312 Q -2 -350 8 -370 Q 40 -340 40 -262 L ${50 + sway} -222 Q 70 -270 66 -324 Q 68 -398 0 -398 Z`} fill="#15121c" />
        </g>
      </g>
    </g>
  );
};

// ---------- काली परछाईं: बस आकृति और लाल आँखें ----------
const ShadowFigure: Fig = ({frame}) => {
  const {talk} = useContext(FaceCtx);
  const jitter = frame % 47 < 3 ? Math.sin(frame * 9) * 6 : 0;
  const glow = 0.75 + 0.25 * Math.sin(frame / 9);
  const b = blink(frame, 17);
  return (
    <g transform={`translate(${jitter}, 0)`}>
      <defs>
        <radialGradient id="shadowMist">
          <stop offset="0%" stopColor="#000" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="shadowBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07060b" />
          <stop offset="75%" stopColor="#07060b" />
          <stop offset="100%" stopColor="#07060b" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={-220} rx={190} ry={300} fill="url(#shadowMist)" />
      <path d="M 0 -424 C 44 -424 50 -384 44 -348 C 40 -326 30 -318 28 -306 C 74 -296 92 -270 100 -214 L 118 -66 L 104 -40 L 90 -70 L 72 -180 L 66 0 L 12 0 L 0 -130 L -12 0 L -66 0 L -72 -180 L -90 -70 L -104 -40 L -118 -66 L -100 -214 C -92 -270 -74 -296 -28 -306 C -30 -318 -40 -326 -44 -348 C -50 -384 -44 -424 0 -424 Z" fill="url(#shadowBody)" stroke="#2b3550" strokeWidth={2} strokeOpacity={0.6} />
      {[-1, 1].map((d) => (
        <g key={d} opacity={glow}>
          <circle cx={d * 17} cy={-368} r={17} fill="#ff1a1a" opacity={0.28} />
          <ellipse cx={d * 17} cy={-368} rx={7} ry={5 * b} fill="#ff3b30" transform={`rotate(${d * 14}, ${d * 17}, -368)`} />
        </g>
      ))}
      {talk > 0.08 && <ellipse cx={0} cy={-338} rx={12} ry={2 + talk * 9} fill="#ff1a1a" opacity={0.7} />}
    </g>
  );
};

// ---------- कंकाल ----------
const Skeleton: Fig = ({frame}) => {
  const {talk, mood} = useContext(FaceCtx);
  const rattle = Math.sin(frame / 2) * (frame % 60 < 14 ? 1.6 : 0.2);
  const bone = '#e4dcc2';
  const line = '#75694c';
  const jaw = 4 + talk * 16;
  const Bone: React.FC<{a: [number, number]; b: [number, number]; w?: number}> = ({a, b, w = 11}) => (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={line} strokeWidth={w + 3} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={bone} strokeWidth={w} strokeLinecap="round" />
      <circle cx={a[0]} cy={a[1]} r={w * 0.8} fill={bone} stroke={line} strokeWidth={1.5} />
      <circle cx={b[0]} cy={b[1]} r={w * 0.8} fill={bone} stroke={line} strokeWidth={1.5} />
    </g>
  );
  return (
    <g transform={`rotate(${rattle})`}>
      {[-1, 1].map((d) => (
        <g key={d}>
          <Bone a={[d * 24, -150]} b={[d * 32, -82]} />
          <Bone a={[d * 32, -82]} b={[d * 28, -12]} />
          <ellipse cx={d * 38} cy={-5} rx={22} ry={7} fill={bone} stroke={line} strokeWidth={1.5} />
          <Bone a={[d * 54, -268]} b={[d * 86, -204]} w={9} />
          <Bone a={[d * 86, -204]} b={[d * 70, -140 + Math.sin(frame / 14) * 6]} w={9} />
        </g>
      ))}
      <rect x={-7} y={-290} width={14} height={140} rx={6} fill={bone} stroke={line} strokeWidth={2} />
      <path d="M -42 -168 Q 0 -190 42 -168 Q 38 -134 12 -138 L 0 -148 L -12 -138 Q -38 -134 -42 -168 Z" fill={bone} stroke={line} strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M 0 ${-268 + i * 20} Q ${-60 + i * 5} ${-280 + i * 20} ${-48 + i * 5} ${-248 + i * 20} M 0 ${-268 + i * 20} Q ${60 - i * 5} ${-280 + i * 20} ${48 - i * 5} ${-248 + i * 20}`} fill="none" stroke={bone} strokeWidth={8} strokeLinecap="round" />
      ))}
      <path d={`M -26 ${-300 + jaw} Q 0 ${-282 + jaw} 26 ${-300 + jaw} L 22 ${-314 + jaw} L -22 ${-314 + jaw} Z`} fill={bone} stroke={line} strokeWidth={2} />
      <path d="M -50 -352 Q -50 -400 0 -400 Q 50 -400 50 -352 Q 48 -328 30 -322 L 28 -306 L -28 -306 L -30 -322 Q -48 -328 -50 -352 Z" fill={bone} stroke={line} strokeWidth={2} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <ellipse cx={d * 21} cy={-348} rx={14} ry={15} fill="#171208" />
          <circle cx={d * 21} cy={-347} r={4} fill={mood === 'calm' ? '#ffd27a' : '#ff3b30'} opacity={0.7 + 0.3 * Math.sin(frame / 6)} />
        </g>
      ))}
      <path d="M 0 -336 L -6 -324 L 6 -324 Z" fill="#171208" />
      {[-16, -8, 0, 8, 16].map((x) => (
        <line key={x} x1={x} y1={-314} x2={x} y2={-305} stroke={line} strokeWidth={2} />
      ))}
    </g>
  );
};

export const HORROR_CHARACTERS: Record<HorrorCharacterId, {component: Fig; name: string; aura: 'none'; mood: Mood; halfWidth: number; gender: 'male' | 'female'}> = {
  ghost: {component: Ghost, name: 'भूत', aura: 'none', mood: 'calm', halfWidth: 145, gender: 'male'},
  chudail: {component: Chudail, name: 'चुड़ैल', aura: 'none', mood: 'evil', halfWidth: 160, gender: 'female'},
  shadow_figure: {component: ShadowFigure, name: 'काली परछाईं', aura: 'none', mood: 'evil', halfWidth: 150, gender: 'male'},
  skeleton: {component: Skeleton, name: 'कंकाल', aura: 'none', mood: 'evil', halfWidth: 110, gender: 'male'},
};
