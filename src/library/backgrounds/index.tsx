import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import generated from '../../generated/assets.json';
import type {BackgroundId, BuiltinBackgroundId, HorrorBackgroundId, Particles} from '../../types';
import {CaveBackdrop, Water} from './cave/Cave';
import {HORROR_BACKGROUNDS} from '../horror/backgrounds';

// ============================================================
//  बैकग्राउंड (720 × 1280)। कैरेक्टर आम तौर पर y ≈ 1080 पर खड़े होते हैं,
//  इसलिए ज़मीन ~1000 से नीचे रखी गई है।
//  नया बैकग्राउंड: यहाँ कंपोनेंट बनाएँ → BACKGROUNDS में जोड़ें
//  → types.ts के BackgroundId और catalog.json में नाम जोड़ें।
// ============================================================

const W = 720;
const GOLDC = '#f6c344';
const INKC = '#1b1b1b';
const H = 1280;

const Sky: React.FC<{id: string; top: string; bottom: string}> = ({id, top, bottom}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </>
);

const Cloud: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#ffffff'}) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`} fill={color}>
    <ellipse cx={0} cy={0} rx={70} ry={30} />
    <circle cx={-30} cy={-18} r={30} />
    <circle cx={18} cy={-26} r={38} />
    <circle cx={52} cy={-8} r={26} />
  </g>
);

const Diya: React.FC<{x: number; y: number; frame: number; seed: number}> = ({x, y, frame, seed}) => {
  const f = 1 + Math.sin((frame + seed * 7) / 3) * 0.12;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={-18} r={26} fill="#ffb300" opacity={0.18} />
      <path d={`M 0 -32 Q ${7 * f} -16 0 -8 Q ${-7 * f} -16 0 -32 Z`} fill="#ffca28" transform={`scale(1, ${f})`} />
      <path d="M -18 -8 Q 0 10 18 -8 Z" fill="#a0522d" />
    </g>
  );
};

const Tree: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#2e7d32'}) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`}>
    <rect x={-9} y={-110} width={18} height={110} fill="#5d4037" />
    <circle cx={0} cy={-140} r={58} fill={color} />
    <circle cx={-40} cy={-110} r={38} fill={color} />
    <circle cx={42} cy={-108} r={36} fill={color} />
  </g>
);

// ---------- मंदिर ----------
const Temple: React.FC = () => {
  const frame = useCurrentFrame();
  const flag = Math.sin(frame / 6) * 10;
  return (
    <g>
      <Sky id="templeSky" top="#ff9a3c" bottom="#ffd59e" />
      <circle cx={560} cy={330} r={80} fill="#fff1c1" opacity={0.85} />
      <Cloud x={130} y={260} s={0.8} color="#ffe3c0" />
      {/* शिखर */}
      <g transform="translate(360, 0)">
        <path d="M -150 700 Q -140 430 -40 300 L 0 230 L 40 300 Q 140 430 150 700 Z" fill="#c75b2a" />
        {[360, 440, 520, 600].map((y) => (
          <path key={y} d={`M ${-150 + (700 - y) * 0.25} ${y} L ${150 - (700 - y) * 0.25} ${y}`} stroke="#9c3f17" strokeWidth={5} />
        ))}
        <ellipse cx={0} cy={232} rx={26} ry={12} fill="#f6c344" />
        <path d="M -12 230 Q 0 190 12 230 Z" fill="#f6c344" />
        <line x1={0} y1={190} x2={0} y2={110} stroke="#5d4037" strokeWidth={4} />
        <path d={`M 0 112 L ${70} ${128 + flag * 0.5} L 0 ${150} Z`} fill="#ff6f00" />
        {/* मंडप */}
        <rect x={-260} y={640} width={520} height={60} fill="#b54d22" />
        <path d="M -280 640 L 0 560 L 280 640 Z" fill="#d86a33" />
        <rect x={-250} y={700} width={500} height={300} fill="#e88a4a" />
        {[-210, -120, 120, 210].map((x) => (
          <rect key={x} x={x - 16} y={700} width={32} height={300} fill="#f3a86b" />
        ))}
        <path d="M -70 1000 L -70 790 Q 0 720 70 790 L 70 1000 Z" fill="#5a1f0d" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${-40 + i * 40}, 720)`}>
            <line x1={0} y1={0} x2={0} y2={30 + i * 6} stroke="#8d6e63" strokeWidth={2} />
            <path d={`M -9 ${30 + i * 6} Q 0 ${12 + i * 6} 9 ${30 + i * 6} Z`} fill="#f6c344" />
          </g>
        ))}
      </g>
      {/* सीढ़ियाँ और आँगन */}
      <rect y={1000} width={W} height={280} fill="#d7a26c" />
      <rect y={1000} width={W} height={18} fill="#b98450" />
      <rect y={1050} width={W} height={10} fill="#c8935e" />
      {[60, 160, 560, 660].map((x, i) => (
        <Diya key={x} x={x} y={1240} frame={frame} seed={i} />
      ))}
    </g>
  );
};

// ---------- स्वर्ग / देवलोक ----------
const Heaven: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame / 30) * 6;
  return (
    <g>
      <Sky id="heavenSky" top="#7fb6ff" bottom="#ffe9f3" />
      <g transform={`translate(360, 520) rotate(${frame * 0.15})`} opacity={0.35}>
        {Array.from({length: 18}, (_, i) => (
          <path key={i} d="M 0 0 L 900 -40 L 900 40 Z" fill="#fff7c2" transform={`rotate(${i * 20})`} />
        ))}
      </g>
      <circle cx={360} cy={520} r={140} fill="#fffbe0" opacity={0.6} />
      {[[80, 180], [600, 140], [240, 90], [520, 300], [130, 420]].map(([x, y], i) => (
        <path key={i} d={`M ${x} ${y - 10} L ${x + 3} ${y - 3} L ${x + 10} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 10} L ${x - 3} ${y + 3} L ${x - 10} ${y} L ${x - 3} ${y - 3} Z`} fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(frame / 8 + i)} />
      ))}
      <Cloud x={120 + drift} y={300} s={1.2} />
      <Cloud x={600 - drift} y={650} s={1} />
      {/* बादलों की ज़मीन */}
      <g fill="#ffffff">
        {Array.from({length: 9}, (_, i) => (
          <circle key={i} cx={i * 95 - 20} cy={1010 + (i % 2) * 20} r={90} />
        ))}
        <rect y={1040} width={W} height={240} />
      </g>
      <g fill="#f3e8ff">
        {Array.from({length: 8}, (_, i) => (
          <circle key={i} cx={i * 105 + 30} cy={1190} r={70} />
        ))}
      </g>
    </g>
  );
};

// ---------- वन ----------
const Forest: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="forestSky" top="#8fd3ff" bottom="#e5f7d4" />
      <circle cx={140} cy={260} r={60} fill="#fffbd1" />
      <path d="M 0 760 Q 180 620 360 720 Q 540 610 720 740 L 720 1280 L 0 1280 Z" fill="#7cc576" />
      {[40, 200, 520, 680].map((x, i) => (
        <Tree key={x} x={x} y={860} s={1.3} color={i % 2 ? '#2e7d32' : '#388e3c'} />
      ))}
      <path d="M 0 900 Q 360 840 720 910 L 720 1280 L 0 1280 Z" fill="#5fae55" />
      {[-20, 130, 600, 740].map((x) => (
        <Tree key={x} x={x} y={1010} s={1.6} color="#1b5e20" />
      ))}
      <rect y={1000} width={W} height={280} fill="#4e9a44" />
      {/* नदी */}
      <path d="M 260 1000 Q 300 1120 200 1280 L 480 1280 Q 420 1120 440 1000 Z" fill="#4fc3f7" opacity={0.8} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${310 + i * 30} ${1050 + ((frame * 2 + i * 60) % 200)} q 10 6 20 0`} stroke="#e1f5fe" strokeWidth={3} fill="none" />
      ))}
      {[90, 620].map((x) => (
        <g key={x}>
          <circle cx={x} cy={1160} r={40} fill="#2e7d32" />
          <circle cx={x + 40} cy={1170} r={32} fill="#388e3c" />
        </g>
      ))}
    </g>
  );
};

// ---------- कैलाश पर्वत ----------
const Kailash: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="kailashSky" top="#1a2a6c" bottom="#8ec5fc" />
      {Array.from({length: 22}, (_, i) => (
        <circle key={i} cx={(i * 137) % 720} cy={(i * 71) % 420 + 20} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.4 * Math.sin(frame / 10 + i)} />
      ))}
      <mask id="kailashMoon">
        <circle cx={560} cy={170} r={50} fill="#fff" />
        <circle cx={585} cy={155} r={44} fill="#000" />
      </mask>
      <circle cx={560} cy={170} r={50} fill="#fff8e1" mask="url(#kailashMoon)" />
      <path d="M -60 900 L 140 560 L 330 900 Z" fill="#5c6bc0" />
      <path d="M 400 900 L 620 520 L 820 900 Z" fill="#5c6bc0" />
      {/* मुख्य पर्वत */}
      <path d="M 60 1000 L 360 340 L 660 1000 Z" fill="#7986cb" />
      <path d="M 360 340 L 455 550 Q 410 530 380 570 Q 350 520 310 560 Q 290 530 268 545 Z" fill="#ffffff" />
      <path d="M 360 340 L 410 450 L 360 1000 Z" fill="#9fa8da" opacity={0.5} />
      <rect y={1000} width={W} height={280} fill="#e8eaf6" />
      <path d="M 0 1000 Q 180 960 360 1000 Q 540 960 720 1000 L 720 1040 L 0 1040 Z" fill="#ffffff" />
    </g>
  );
};

// ---------- क्षीर सागर ----------
const Ocean: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="oceanSky" top="#b3e5fc" bottom="#fff8e1" />
      <circle cx={360} cy={420} r={160} fill="#fffde7" opacity={0.7} />
      <Cloud x={130} y={250} s={0.9} />
      <Cloud x={590} y={330} s={0.7} />
      {Array.from({length: 6}, (_, row) => {
        const y = 760 + row * 90;
        const shift = Math.sin(frame / 15 + row) * 20;
        const color = ['#e1f5fe', '#d7f0fb', '#fffaf0', '#cdeaf7', '#fff3e0', '#c3e4f3'][row];
        return (
          <path
            key={row}
            d={`M -40 ${y} ${Array.from({length: 10}, (_, i) => `Q ${-40 + i * 90 + 45 + shift} ${y - 26} ${-40 + (i + 1) * 90 + shift} ${y}`).join(' ')} L 760 1280 L -40 1280 Z`}
            fill={color}
          />
        );
      })}
      {[[110, 1180], [620, 1150], [480, 1250]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x}, ${y + Math.sin(frame / 12 + i) * 5})`}>
          {[-50, -25, 0, 25, 50].map((a) => (
            <ellipse key={a} cx={0} cy={-14} rx={9} ry={20} fill="#f48fb1" stroke="#c2185b" strokeWidth={2} transform={`rotate(${a})`} />
          ))}
          <ellipse cx={0} cy={4} rx={30} ry={8} fill="#66bb6a" />
        </g>
      ))}
    </g>
  );
};

// ---------- राजमहल ----------
const Palace: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill="#7b1f2a" />
      <rect width={W} height={H} fill="url(#palaceFade)" />
      <defs>
        <linearGradient id="palaceFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3e0d14" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#3e0d14" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* मेहराब */}
      {[0, 1, 2].map((i) => {
        const cx = 120 + i * 240;
        return (
          <g key={i}>
            <path d={`M ${cx - 90} 1000 L ${cx - 90} 520 Q ${cx} 360 ${cx + 90} 520 L ${cx + 90} 1000 Z`} fill="#4a0f18" />
            <path d={`M ${cx - 90} 520 Q ${cx} 360 ${cx + 90} 520`} stroke="#f6c344" strokeWidth={8} fill="none" />
          </g>
        );
      })}
      {[0, 240, 480, 720].map((x) => (
        <g key={x}>
          <rect x={x - 26} y={360} width={52} height={640} fill="#f0d9a8" />
          <rect x={x - 34} y={350} width={68} height={22} fill="#f6c344" />
          <rect x={x - 34} y={980} width={68} height={22} fill="#f6c344" />
        </g>
      ))}
      <rect width={W} height={360} fill="#5a1520" />
      <path d="M 0 340 L 720 340" stroke="#f6c344" strokeWidth={10} />
      {/* झूमर */}
      {[240, 480].map((x, i) => (
        <g key={x} transform={`translate(${x}, 0) rotate(${Math.sin(frame / 20 + i) * 2})`}>
          <line x1={0} y1={0} x2={0} y2={200} stroke="#f6c344" strokeWidth={3} />
          <path d="M -50 200 Q 0 260 50 200 Z" fill="#f6c344" />
          {[-36, -12, 12, 36].map((d) => (
            <circle key={d} cx={d} cy={206} r={7} fill="#fff59d" />
          ))}
          <circle cx={0} cy={220} r={70} fill="#fff59d" opacity={0.15} />
        </g>
      ))}
      <rect y={1000} width={W} height={280} fill="#d9b77a" />
      <path d="M 240 1000 L 480 1000 L 560 1280 L 160 1280 Z" fill="#b71c1c" />
      <path d="M 252 1000 L 468 1000 L 540 1280 L 180 1280 Z" fill="none" stroke="#f6c344" strokeWidth={4} />
    </g>
  );
};

// ---------- युद्धभूमि ----------
const Battlefield: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="warSky" top="#7a1e12" bottom="#f4a259" />
      <circle cx={360} cy={620} r={170} fill="#ffcc80" opacity={0.6} />
      <path d="M 0 860 L 90 800 L 200 850 L 320 780 L 450 850 L 560 790 L 720 860 L 720 1280 L 0 1280 Z" fill="#5d2a1a" />
      {/* झंडे */}
      {[[100, 820], [610, 810]].map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={x} y2={y - 220} stroke="#3e2723" strokeWidth={6} />
          <path d={`M ${x} ${y - 220} Q ${x + 50} ${y - 230 + Math.sin(frame / 5 + i) * 10} ${x + 90} ${y - 210} L ${x} ${y - 170} Z`} fill={i ? '#4a148c' : '#ff6f00'} />
        </g>
      ))}
      <rect y={1000} width={W} height={280} fill="#8d5a3b" />
      <path d="M 0 1000 Q 360 970 720 1000 L 720 1020 L 0 1020 Z" fill="#6d4128" />
      {/* ज़मीन में धँसे तीर */}
      {[[60, 1120, -20], [170, 1220, 15], [560, 1140, -10], [660, 1230, 25]].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x}, ${y}) rotate(${a})`}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#4e342e" strokeWidth={4} />
          <path d="M -7 -70 L 0 -84 L 7 -70 Z" fill="#c62828" />
        </g>
      ))}
      {/* उड़ती धूल */}
      {Array.from({length: 14}, (_, i) => (
        <circle key={i} cx={((i * 113 + frame * (1 + (i % 3))) % 800) - 40} cy={900 + (i * 37) % 300} r={14 + (i % 4) * 6} fill="#f4c095" opacity={0.18} />
      ))}
    </g>
  );
};

// ---------- रात / नगर ----------
const Night: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="nightSky" top="#0b1033" bottom="#3b2c6b" />
      {Array.from({length: 40}, (_, i) => (
        <circle key={i} cx={(i * 151) % 720} cy={(i * 89) % 700} r={1.5 + (i % 3)} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(frame / 12 + i))} />
      ))}
      <circle cx={560} cy={220} r={70} fill="#fff8e1" />
      <circle cx={560} cy={220} r={110} fill="#fff8e1" opacity={0.12} />
      {/* नगर की छाया */}
      <path d="M 0 900 L 0 760 L 60 760 L 60 700 L 110 700 L 110 780 L 170 780 L 170 640 Q 210 580 250 640 L 250 790 L 320 790 L 320 720 L 380 720 L 380 600 Q 420 540 460 600 L 460 780 L 540 780 L 540 690 L 600 690 L 600 760 L 720 760 L 720 900 Z" fill="#1c1440" />
      {[[80, 730], [200, 700], [410, 650], [560, 720], [350, 760]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={12} height={16} fill="#ffca28" opacity={0.6 + 0.4 * Math.sin(frame / 9 + i)} />
      ))}
      <rect y={900} width={W} height={380} fill="#2a1f4d" />
      <rect y={1000} width={W} height={280} fill="#231a40" />
    </g>
  );
};

// ---------- पाताल लोक ----------
const Patal: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = (i: number) => 0.55 + 0.45 * Math.sin(frame / 10 + i);
  const crystals: [number, number, number, string][] = [
    [40, 900, 1.2, '#b388ff'],
    [110, 940, 0.8, '#80deea'],
    [630, 880, 1.3, '#b388ff'],
    [690, 950, 0.9, '#80deea'],
  ];
  return (
    <g>
      <Sky id="patalSky" top="#12030a" bottom="#5a1020" />
      <defs>
        <radialGradient id="patalGlow">
          <stop offset="0%" stopColor="#ff8f00" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ff6d00" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={360} cy={900} rx={460} ry={420} fill="url(#patalGlow)" opacity={0.85 + 0.15 * Math.sin(frame / 12)} />
      {/* पीछे की चट्टानें */}
      <path d="M 0 1000 L 0 640 L 70 560 L 140 650 L 220 520 L 300 640 L 380 560 L 460 660 L 540 540 L 620 630 L 720 560 L 720 1000 Z" fill="#2a0a1f" />
      <path d="M 0 1000 L 0 780 L 90 720 L 180 800 L 290 730 L 400 810 L 520 720 L 620 790 L 720 740 L 720 1000 Z" fill="#3a0f22" />
      {/* छत और लटकती चट्टानें */}
      <path d="M 0 0 L 720 0 L 720 170 L 690 260 L 660 180 L 610 300 L 570 190 L 520 240 L 470 170 L 420 330 L 380 190 L 330 250 L 290 170 L 240 290 L 200 180 L 150 260 L 110 170 L 60 310 L 30 190 L 0 230 Z" fill="#0d0207" />
      {/* चमकते क्रिस्टल */}
      {crystals.map(([x, y, s, c], i) => (
        <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
          <circle cy={-40} r={60} fill={c} opacity={0.15 * pulse(i)} />
          <path d="M -24 0 L -14 -70 L 0 -96 L 10 -64 L 0 0 Z" fill={c} opacity={0.9} />
          <path d="M 0 0 L 12 -52 L 26 -74 L 32 -30 L 22 0 Z" fill={c} opacity={0.7} />
          <path d="M -14 -70 L 0 -96 L 0 0 L -8 0 Z" fill="#ffffff" opacity={0.25} />
        </g>
      ))}
      {/* लावा की नदी */}
      <defs>
        <linearGradient id="lava" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd54f" />
          <stop offset="50%" stopColor="#ff6d00" />
          <stop offset="100%" stopColor="#bf360c" />
        </linearGradient>
      </defs>
      <path d={`M 0 940 ${Array.from({length: 9}, (_, i) => `Q ${i * 90 + 45} ${930 + Math.sin(frame / 9 + i) * 8} ${(i + 1) * 90} 940`).join(' ')} L 720 1004 L 0 1004 Z`} fill="url(#lava)" />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M ${((i * 140 + frame * 2) % 860) - 70} ${958 + (i % 3) * 12} q 20 -6 40 0`} stroke="#fff3c4" strokeWidth={3} fill="none" opacity={0.7} />
      ))}
      {/* ज़मीन और दरारें */}
      <rect y={1000} width={W} height={280} fill="#1c0b0b" />
      <path d="M 0 1000 Q 360 980 720 1000 L 720 1016 L 0 1016 Z" fill="#2b1111" />
      {[
        'M 40 1060 L 120 1090 L 160 1150 L 240 1170',
        'M 700 1080 L 610 1110 L 580 1180 L 500 1220',
        'M 300 1240 L 360 1200 L 430 1230',
      ].map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#ff6d00" strokeWidth={10} fill="none" opacity={0.25 * pulse(i + 3)} strokeLinecap="round" />
          <path d={d} stroke="#ffab40" strokeWidth={3} fill="none" opacity={pulse(i + 3)} strokeLinecap="round" />
        </g>
      ))}
      {/* उड़ती चिंगारियाँ */}
      {Array.from({length: 22}, (_, i) => {
        const x = (i * 83 + Math.sin(frame / 15 + i) * 25) % 720;
        const y = 1000 - ((i * 61 + frame * (1.2 + (i % 4) * 0.5)) % 900);
        return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill={i % 2 ? '#ffab40' : '#ffd54f'} opacity={0.5 + 0.5 * Math.sin(frame / 5 + i)} />;
      })}
    </g>
  );
};

// ---------- पुरानी गुफा (पहले वीडियो वाली) ----------
const OldCave: React.FC = () => (
  <g>
    <CaveBackdrop chamber="M -20 1000 C -20 560, 120 380, 360 370 C 600 360, 760 560, 760 1000 Z" />
    <Water y={1000} depth={240} />
  </g>
);

// ---------- गंगा घाट ----------
const RiverGhat: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="ghatSky" top="#ff9e80" bottom="#ffe0b2" />
      <circle cx={520} cy={520} r={90} fill="#fff3c4" opacity={0.9} />
      {/* दूर का किनारा */}
      <path d="M 0 640 Q 200 610 360 630 Q 540 650 720 620 L 720 660 L 0 660 Z" fill="#c9a27e" />
      {/* गंगा */}
      <rect y={650} width={W} height={260} fill="#f6b38a" />
      <rect y={650} width={W} height={260} fill="url(#ghatWater)" />
      <defs>
        <linearGradient id="ghatWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffccbc" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#4fa3c7" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <rect x={500} y={660} width={40} height={240} fill="#fff3c4" opacity={0.25} />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M ${((i * 140 + frame * 1.2) % 860) - 70} ${700 + i * 32} q 20 -5 40 0`} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.6} />
      ))}
      {/* नाव */}
      <g transform={`translate(${160 + Math.sin(frame / 40) * 20}, ${760 + Math.sin(frame / 15) * 3})`}>
        <path d="M -70 0 Q 0 30 70 0 L 56 -10 L -56 -10 Z" fill="#6d4c41" />
        <line x1={0} y1={-10} x2={0} y2={-70} stroke="#5d4037" strokeWidth={4} />
        <path d="M 2 -68 L 44 -18 L 2 -18 Z" fill="#ffcc80" />
      </g>
      {/* तैरते दीये */}
      {[[420, 820], [560, 860], [300, 880], [640, 790]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x + Math.sin(frame / 25 + i) * 8}, ${y})`}>
          <circle cy={-6} r={16} fill="#ffb300" opacity={0.25} />
          <path d="M -12 0 Q 0 10 12 0 Z" fill="#a0522d" />
          <path d="M 0 -16 Q 5 -6 0 -2 Q -5 -6 0 -16 Z" fill="#ffca28" />
        </g>
      ))}
      {/* घाट की सीढ़ियाँ */}
      {Array.from({length: 7}, (_, i) => (
        <rect key={i} y={900 + i * 18} width={W} height={18} fill={i % 2 ? '#c8a27a' : '#d9b48c'} />
      ))}
      <rect y={1026} width={W} height={260} fill="#d9b48c" />
      {/* छतरी और छोटे मंदिर */}
      {[110, 610].map((x, i) => (
        <g key={x} transform={`translate(${x}, 900)`}>
          <rect x={-46} y={-120} width={92} height={120} fill="#e8a26a" />
          <path d="M -60 -120 Q 0 -230 60 -120 Z" fill="#c75b2a" />
          <path d="M 0 -230 L 0 -270" stroke="#5d4037" strokeWidth={3} />
          <path d={`M 0 -270 L ${30} ${-262 + Math.sin(frame / 6 + i) * 4} L 0 -250 Z`} fill="#ff6f00" />
          <path d="M -24 0 L -24 -70 Q 0 -96 24 -70 L 24 0 Z" fill="#7a2e12" />
        </g>
      ))}
    </g>
  );
};

// ---------- गुरुकुल / आश्रम ----------
const Gurukul: React.FC = () => {
  const frame = useCurrentFrame();
  const hut = (x: number, s: number) => (
    <g transform={`translate(${x}, 1000) scale(${s})`}>
      <rect x={-80} y={-130} width={160} height={130} fill="#c79a63" />
      <path d="M -110 -120 L 0 -230 L 110 -120 Z" fill="#a1772f" />
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={-100 + i * 28} y1={-126} x2={0} y2={-226} stroke="#7d5a22" strokeWidth={2} opacity={0.6} />
      ))}
      <rect x={-26} y={-84} width={52} height={84} fill="#5d3a1a" />
    </g>
  );
  return (
    <g>
      <Sky id="gurukulSky" top="#9be7ff" bottom="#f1f8e9" />
      <circle cx={600} cy={240} r={56} fill="#fffde7" />
      <path d="M 0 720 Q 200 640 400 700 Q 560 650 720 700 L 720 1000 L 0 1000 Z" fill="#a5d6a7" />
      {/* बरगद का पेड़ */}
      <g transform="translate(360, 860)">
        <rect x={-34} y={-260} width={68} height={260} fill="#6d4c41" />
        {[-120, -60, 60, 120].map((x) => (
          <line key={x} x1={x} y1={-230} x2={x + (x > 0 ? -10 : 10)} y2={0} stroke="#795548" strokeWidth={5} />
        ))}
        <ellipse cx={0} cy={-300} rx={240} ry={120} fill="#388e3c" />
        <ellipse cx={-120} cy={-250} rx={120} ry={80} fill="#43a047" />
        <ellipse cx={130} cy={-250} rx={120} ry={80} fill="#2e7d32" />
      </g>
      {hut(110, 0.9)}
      {hut(620, 0.8)}
      {/* बाड़ */}
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={i * 62} y={950} width={8} height={56} fill="#8d6e63" />
      ))}
      <rect y={966} width={W} height={6} fill="#8d6e63" />
      <rect y={1000} width={W} height={280} fill="#c8b07a" />
      <path d="M 0 1000 Q 360 1030 720 1000 L 720 1020 L 0 1020 Z" fill="#b39b66" />
      {/* छोटा हवन */}
      <g transform="translate(600, 1200)">
        <rect x={-34} y={-22} width={68} height={22} fill="#b5651d" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${-16 + i * 16} -22 Q ${-10 + i * 16} ${-50 - Math.sin(frame / 3 + i) * 8} ${-4 + i * 16} -22 Z`} fill={i === 1 ? '#ffca28' : '#ff7043'} />
        ))}
      </g>
    </g>
  );
};

// ---------- ब्रह्मांड (विराट रूप) ----------
const Cosmos: React.FC = () => {
  const frame = useCurrentFrame();
  const galaxy = (x: number, y: number, s: number, c: string, dir: number) => (
    <g transform={`translate(${x}, ${y}) rotate(${frame * 0.3 * dir}) scale(${s})`}>
      {Array.from({length: 3}, (_, arm) =>
        Array.from({length: 18}, (_, i) => {
          const a = arm * 2.09 + i * 0.32;
          const r = i * 7;
          return <circle key={`${arm}-${i}`} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.6} r={4 - i * 0.15} fill={c} opacity={1 - i / 20} />;
        }),
      )}
      <circle r={14} fill="#ffffff" opacity={0.9} />
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id="cosmosBg" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#3a1c71" />
          <stop offset="60%" stopColor="#120a3a" />
          <stop offset="100%" stopColor="#05030f" />
        </radialGradient>
        <radialGradient id="nebula">
          <stop offset="0%" stopColor="#ff4081" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ff4081" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nebula2">
          <stop offset="0%" stopColor="#40c4ff" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#40c4ff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="platform">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#ffb300" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cosmosBg)" />
      <ellipse cx={180} cy={300} rx={260} ry={180} fill="url(#nebula)" />
      <ellipse cx={560} cy={700} rx={260} ry={200} fill="url(#nebula2)" />
      {Array.from({length: 70}, (_, i) => (
        <circle key={i} cx={(i * 157) % 720} cy={(i * 97) % 1280} r={0.8 + (i % 3)} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(frame / 14 + i))} />
      ))}
      {galaxy(560, 240, 1.2, '#ce93d8', 1)}
      {galaxy(140, 760, 0.8, '#80deea', -1)}
      <circle cx={120} cy={480} r={36} fill="#ffb74d" />
      <ellipse cx={120} cy={480} rx={62} ry={12} fill="none" stroke="#ffe0b2" strokeWidth={4} />
      <circle cx={630} cy={560} r={20} fill="#4fc3f7" />
      {/* दिव्य मंच */}
      <ellipse cx={360} cy={1040} rx={330} ry={70} fill="url(#platform)" opacity={0.85 + 0.15 * Math.sin(frame / 12)} />
      <ellipse cx={360} cy={1040} rx={240} ry={40} fill="none" stroke="#ffe082" strokeWidth={3} opacity={0.6} />
    </g>
  );
};

// ---------- यज्ञ स्थल ----------
const YagyaSthal: React.FC = () => {
  const frame = useCurrentFrame();
  const flame = (i: number) => Math.sin(frame / 3 + i) * 10;
  return (
    <g>
      <Sky id="yagyaSky" top="#ffb74d" bottom="#fff3e0" />
      {/* मंडप */}
      <rect y={300} width={W} height={40} fill="#c62828" />
      {Array.from({length: 13}, (_, i) => (
        <path key={i} d={`M ${i * 60} 340 Q ${i * 60 + 30} 380 ${i * 60 + 60} 340`} fill="#ff9800" />
      ))}
      {/* आम के पत्तों का तोरण */}
      {Array.from({length: 18}, (_, i) => (
        <ellipse key={i} cx={20 + i * 40} cy={360} rx={9} ry={24} fill={i % 2 ? '#2e7d32' : '#43a047'} transform={`rotate(${Math.sin(frame / 20 + i) * 6} ${20 + i * 40} 340)`} />
      ))}
      {[40, 680].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={300} width={44} height={700} fill="#d7a35c" />
          {Array.from({length: 6}, (_, i) => (
            <rect key={i} x={x - 26} y={380 + i * 110} width={52} height={14} fill="#b5651d" />
          ))}
        </g>
      ))}
      <path d="M 62 300 Q 360 470 658 300" fill="none" stroke="#ffeb3b" strokeWidth={10} opacity={0.8} />
      {/* कलश */}
      {[150, 570].map((x) => (
        <g key={x} transform={`translate(${x}, 960)`}>
          <path d="M -30 -40 Q -40 10 0 14 Q 40 10 30 -40 Z" fill="#f6c344" stroke="#c8901c" strokeWidth={3} />
          <circle cy={-56} r={18} fill="#8d6e63" />
          {[-14, 0, 14].map((d) => (
            <ellipse key={d} cx={d} cy={-50} rx={6} ry={16} fill="#43a047" />
          ))}
        </g>
      ))}
      <rect y={1000} width={W} height={280} fill="#e8c48a" />
      {/* रंगोली */}
      <g transform="translate(360, 1180)">
        {[60, 44, 28].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke={['#e53935', '#ffb300', '#43a047'][i]} strokeWidth={8} />
        ))}
      </g>
      {/* हवन कुंड (बाईं ओर आगे) */}
      <g transform="translate(130, 1110)">
        <circle cy={-60} r={90} fill="#ff6d00" opacity={0.18 + 0.06 * Math.sin(frame / 5)} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${-36 + i * 24} -10 Q ${-26 + i * 24} ${-80 - flame(i)} ${-12 + i * 24} -10 Z`} fill={i % 2 ? '#ffca28' : '#ff7043'} />
        ))}
        <path d="M -60 0 L 60 0 L 46 50 L -46 50 Z" fill="#b5651d" />
        <path d="M -60 0 L 60 0" stroke="#8d3b1f" strokeWidth={6} />
      </g>
    </g>
  );
};

// ---------- नरक / यमलोक ----------
const Narak: React.FC = () => {
  const frame = useCurrentFrame();
  const flame = (i: number) => Math.sin(frame / 3 + i) * 12;
  return (
    <g>
      <Sky id="narakSky" top="#0d0000" bottom="#6d0f0f" />
      <ellipse cx={360} cy={900} rx={460} ry={360} fill="#ff3d00" opacity={0.18 + 0.05 * Math.sin(frame / 9)} />
      {/* यम द्वार */}
      {[120, 600].map((x) => (
        <g key={x}>
          <rect x={x - 40} y={360} width={80} height={640} fill="#1a0505" />
          <rect x={x - 52} y={340} width={104} height={30} fill="#3e0b0b" />
          {[460, 600, 740].map((y) => (
            <g key={y} transform={`translate(${x}, ${y})`}>
              <circle r={14} fill="#e0d6c8" />
              <circle cx={-5} cy={-2} r={3} fill="#000" />
              <circle cx={5} cy={-2} r={3} fill="#000" />
            </g>
          ))}
        </g>
      ))}
      <path d="M 80 360 Q 360 220 640 360" stroke="#3e0b0b" strokeWidth={34} fill="none" />
      {/* लटकती ज़ंजीरें */}
      {[240, 360, 480].map((x, i) => (
        <g key={x} transform={`rotate(${Math.sin(frame / 20 + i) * 3} ${x} 300)`}>
          {Array.from({length: 9}, (_, k) => (
            <ellipse key={k} cx={x} cy={300 + k * 22} rx={7} ry={11} fill="none" stroke="#5d4037" strokeWidth={4} />
          ))}
        </g>
      ))}
      {/* आग के कुंड */}
      <rect y={1000} width={W} height={280} fill="#1a0505" />
      {[[110, 1080], [360, 1150], [610, 1080]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x}, ${y})`}>
          <ellipse rx={90} ry={22} fill="#ff6d00" />
          {[-50, -20, 10, 40].map((d, k) => (
            <path key={k} d={`M ${d - 16} 0 Q ${d} ${-90 - flame(i * 4 + k)} ${d + 16} 0 Z`} fill={k % 2 ? '#ffca28' : '#ff3d00'} />
          ))}
        </g>
      ))}
    </g>
  );
};

// ---------- गाँव ----------
const Gaon: React.FC = () => {
  const frame = useCurrentFrame();
  const hut = (x: number, y: number, s: number) => (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <rect x={-70} y={-110} width={140} height={110} fill="#c98b5a" />
      <path d="M -95 -100 L 0 -190 L 95 -100 Z" fill="#a1772f" />
      <rect x={-20} y={-70} width={40} height={70} fill="#5d3a1a" />
      <rect x={34} y={-80} width={22} height={22} fill="#5d3a1a" />
    </g>
  );
  return (
    <g>
      <Sky id="gaonSky" top="#7ec8f2" bottom="#fff5d6" />
      <circle cx={570} cy={230} r={60} fill="#fff59d" />
      <Cloud x={160 + (frame / 30) * 5} y={220} s={0.9} />
      {/* खेत */}
      {[700, 760, 820, 880, 940].map((y, i) => (
        <path key={y} d={`M 0 ${y} Q 360 ${y - 30} 720 ${y} L 720 ${y + 60} L 0 ${y + 60} Z`} fill={['#9ccc65', '#d4e157', '#8bc34a', '#fbc02d', '#7cb342'][i]} />
      ))}
      <Tree x={620} y={860} s={1.5} color="#2e7d32" />
      {hut(150, 900, 1)}
      {hut(420, 880, 0.75)}
      {/* कुआँ */}
      <g transform="translate(560, 990)">
        <ellipse cx={0} cy={0} rx={56} ry={16} fill="#8d6e63" />
        <rect x={-56} y={-50} width={112} height={50} fill="#a1887f" />
        <ellipse cx={0} cy={-50} rx={56} ry={16} fill="#5d4037" />
        <line x1={-46} y1={-50} x2={-46} y2={-130} stroke="#6d4c41" strokeWidth={8} />
        <line x1={46} y1={-50} x2={46} y2={-130} stroke="#6d4c41" strokeWidth={8} />
        <line x1={-50} y1={-126} x2={50} y2={-126} stroke="#6d4c41" strokeWidth={8} />
      </g>
      <rect y={1000} width={W} height={280} fill="#c8a06a" />
      <path d="M 260 1000 L 460 1000 L 600 1280 L 120 1280 Z" fill="#b5895a" />
    </g>
  );
};

// ---------- राजमहल (बाहर से) ----------
const Mahal: React.FC = () => {
  const frame = useCurrentFrame();
  const dome = (x: number, y: number, r: number) => (
    <g>
      <path d={`M ${x - r} ${y} Q ${x - r} ${y - r * 1.4} ${x} ${y - r * 1.8} Q ${x + r} ${y - r * 1.4} ${x + r} ${y} Z`} fill="#fff3e0" stroke="#e0c08a" strokeWidth={3} />
      <line x1={x} y1={y - r * 1.8} x2={x} y2={y - r * 2.3} stroke={GOLDC} strokeWidth={4} />
      <circle cx={x} cy={y - r * 2.3} r={6} fill={GOLDC} />
    </g>
  );
  return (
    <g>
      <Sky id="mahalSky" top="#5fb0ef" bottom="#ffe0b2" />
      <Cloud x={130} y={200} s={0.8} />
      {dome(360, 480, 110)}
      {dome(160, 560, 60)}
      {dome(560, 560, 60)}
      <rect x={60} y={560} width={600} height={440} fill="#fff8ec" stroke="#e0c08a" strokeWidth={3} />
      {[120, 240, 360, 480, 600].map((x) => (
        <path key={x} d={`M ${x - 36} 1000 L ${x - 36} 760 Q ${x} 700 ${x + 36} 760 L ${x + 36} 1000 Z`} fill="#e8c89a" />
      ))}
      {[640, 700].map((y) => (
        <rect key={y} x={60} y={y} width={600} height={12} fill={GOLDC} />
      ))}
      {[160, 360, 560].map((x, i) => (
        <path key={x} d={`M ${x} ${i === 1 ? 210 : 420} L ${x + 50} ${(i === 1 ? 222 : 432) + Math.sin(frame / 6 + i) * 6} L ${x} ${i === 1 ? 240 : 450} Z`} fill="#ff6f00" />
      ))}
      <rect y={1000} width={W} height={280} fill="#efe3cf" />
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={i * 100} y1={1000} x2={i * 140 - 140} y2={1280} stroke="#d8c7aa" strokeWidth={2} />
      ))}
    </g>
  );
};

// ---------- अयोध्या नगरी ----------
const Ayodhya: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="ayodhyaSky" top="#ff8a50" bottom="#ffe9b0" />
      <circle cx={360} cy={420} r={110} fill="#fff3c4" />
      {/* सरयू */}
      <rect y={760} width={W} height={60} fill="#80cbc4" />
      {Array.from({length: 14}, (_, i) => {
        const x = i * 54;
        const h = 120 + ((i * 37) % 90);
        return (
          <g key={i}>
            <rect x={x} y={760 - h} width={50} height={h} fill={i % 3 ? '#f3c78b' : '#e9a76a'} />
            <path d={`M ${x - 4} ${760 - h} L ${x + 25} ${730 - h} L ${x + 54} ${760 - h} Z`} fill="#c75b2a" />
            {i % 4 === 1 && <path d={`M ${x + 25} ${730 - h} L ${x + 25} ${690 - h} L ${x + 50} ${700 - h + Math.sin(frame / 6 + i) * 4} L ${x + 25} ${710 - h} Z`} fill="#ff6f00" stroke="#5d4037" strokeWidth={1} />}
          </g>
        );
      })}
      {/* राजमहल का द्वार */}
      <rect x={180} y={600} width={360} height={400} fill="#fff3e0" stroke="#e0c08a" strokeWidth={3} />
      <path d="M 300 1000 L 300 800 Q 360 730 420 800 L 420 1000 Z" fill="#8d3b1f" />
      <path d="M 170 600 L 360 500 L 550 600 Z" fill="#c75b2a" />
      {[220, 500].map((x) => (
        <rect key={x} x={x - 14} y={640} width={28} height={360} fill="#f6c344" />
      ))}
      <rect y={1000} width={W} height={280} fill="#f0d7a8" />
      {[60, 180, 540, 660].map((x, i) => (
        <g key={x} transform={`translate(${x}, 1240)`}>
          <circle cy={-14} r={20} fill="#ffb300" opacity={0.25} />
          <path d={`M 0 -26 Q ${5 + Math.sin(frame / 3 + i)} -14 0 -6 Q -5 -14 0 -26 Z`} fill="#ffca28" />
          <path d="M -14 -6 Q 0 8 14 -6 Z" fill="#a0522d" />
        </g>
      ))}
    </g>
  );
};

// ---------- स्वर्ण लंका ----------
const Lanka: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="lankaSky" top="#1a1040" bottom="#b5465b" />
      <circle cx={140} cy={200} r={50} fill="#fff8e1" />
      {/* द्वीप पर सोने का नगर */}
      <path d="M 0 820 Q 360 700 720 820 L 720 900 L 0 900 Z" fill="#3e2723" />
      {Array.from({length: 11}, (_, i) => {
        const x = 30 + i * 62;
        const h = 160 + ((i * 53) % 170);
        return (
          <g key={i}>
            <rect x={x} y={800 - h} width={48} height={h} fill={i % 2 ? '#f6c344' : '#e0a82e'} stroke="#a8740f" strokeWidth={2} />
            <path d={`M ${x - 6} ${800 - h} Q ${x + 24} ${740 - h} ${x + 54} ${800 - h} Z`} fill="#ffd54f" stroke="#a8740f" strokeWidth={2} />
            {[0.3, 0.6].map((f) => (
              <rect key={f} x={x + 16} y={800 - h + h * f} width={14} height={18} fill="#fff176" opacity={0.6 + 0.4 * Math.sin(frame / 8 + i)} />
            ))}
          </g>
        );
      })}
      {/* समुद्र */}
      <rect y={880} width={W} height={130} fill="#1a237e" />
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M ${((i * 120 + frame * 1.5) % 860) - 70} ${910 + (i % 3) * 30} q 30 -8 60 0`} stroke="#f6c344" strokeWidth={3} fill="none" opacity={0.5} />
      ))}
      <rect y={1000} width={W} height={280} fill="#4e342e" />
      <path d="M 0 1000 Q 360 980 720 1000 L 720 1020 L 0 1020 Z" fill="#3e2723" />
    </g>
  );
};

// ---------- द्वारका ----------
const Dwarka: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="dwarkaSky" top="#4fc3f7" bottom="#e1f5fe" />
      <Cloud x={500 - (frame / 30) * 4} y={240} s={0.9} />
      {/* समुद्र */}
      <rect y={620} width={W} height={400} fill="#0288d1" />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M ${((i * 110 + frame) % 860) - 70} ${660 + i * 40} q 30 -10 60 0`} stroke="#e1f5fe" strokeWidth={3} fill="none" opacity={0.7} />
      ))}
      {/* सफ़ेद महल */}
      {[[120, 1], [300, 1.3], [520, 1.1]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x}, 840) scale(${s})`}>
          <rect x={-60} y={-160} width={120} height={160} fill="#fafafa" stroke="#cfd8dc" strokeWidth={2} />
          <path d="M -60 -160 Q 0 -260 60 -160 Z" fill="#fff8e1" stroke={GOLDC} strokeWidth={3} />
          <line x1={0} y1={-245} x2={0} y2={-280} stroke={GOLDC} strokeWidth={3} />
          <path d={`M 0 -280 L 30 ${-272 + Math.sin(frame / 6 + i) * 4} L 0 -262 Z`} fill="#ffeb3b" />
          <path d="M -20 0 L -20 -60 Q 0 -86 20 -60 L 20 0 Z" fill="#90caf9" />
        </g>
      ))}
      <rect y={1000} width={W} height={280} fill="#ffe0b2" />
      <path d="M 0 1000 Q 360 970 720 1000 L 720 1016 L 0 1016 Z" fill="#ffcc80" />
    </g>
  );
};

// ---------- वृंदावन ----------
const Vrindavan: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="vrindavanSky" top="#b39ddb" bottom="#ffe0f0" />
      <circle cx={560} cy={260} r={70} fill="#fff9c4" />
      <path d="M 0 700 Q 360 640 720 700 L 720 1000 L 0 1000 Z" fill="#81c784" />
      {/* यमुना */}
      <path d="M 0 780 Q 360 740 720 800 L 720 870 Q 360 820 0 860 Z" fill="#5c6bc0" />
      {Array.from({length: 5}, (_, i) => (
        <path key={i} d={`M ${((i * 160 + frame * 1.2) % 860) - 70} ${810 + (i % 2) * 20} q 20 -6 40 0`} stroke="#e8eaf6" strokeWidth={3} fill="none" />
      ))}
      {/* कदंब के पेड़ */}
      {[[90, 980, 1.5], [620, 990, 1.4]].map(([x, y, s], i) => (
        <g key={i}>
          <Tree x={x} y={y} s={s} color="#2e7d32" />
          {Array.from({length: 8}, (_, k) => (
            <circle key={k} cx={x - 60 * s + ((k * 37) % 120) * s} cy={y - 190 * s + ((k * 23) % 80) * s} r={6} fill="#ffeb3b" />
          ))}
        </g>
      ))}
      {/* गायें */}
      {[[300, 960], [440, 975]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x}, ${y}) scale(${i ? -0.8 : 0.9}, 0.9)`}>
          <ellipse cx={0} cy={0} rx={46} ry={24} fill="#fafafa" stroke="#bdbdbd" strokeWidth={2} />
          <ellipse cx={-18} cy={-4} rx={12} ry={8} fill="#8d6e63" />
          <ellipse cx={48} cy={-16} rx={16} ry={14} fill="#fafafa" stroke="#bdbdbd" strokeWidth={2} />
          {[-30, -10, 14, 32].map((d) => (
            <rect key={d} x={d - 4} y={18} width={8} height={22} fill="#fafafa" stroke="#bdbdbd" strokeWidth={1} />
          ))}
          <path d="M 40 -28 l -6 -10 M 56 -28 l 6 -10" stroke="#a1887f" strokeWidth={3} />
        </g>
      ))}
      <rect y={1000} width={W} height={280} fill="#9ccc65" />
      {Array.from({length: 18}, (_, i) => (
        <circle key={i} cx={(i * 97) % 720} cy={1030 + ((i * 53) % 230)} r={6} fill={['#f48fb1', '#fff176', '#ce93d8'][i % 3]} />
      ))}
    </g>
  );
};

// ---------- हिमालय (दिन) ----------
const Himalaya: React.FC = () => (
  <g>
    <Sky id="himalayaSky" top="#64b5f6" bottom="#e3f2fd" />
    <path d="M -40 760 L 140 420 L 300 760 Z" fill="#90a4ae" />
    <path d="M 140 420 L 190 520 L 150 500 L 120 530 L 100 500 Z" fill="#fff" />
    <path d="M 220 820 L 430 300 L 640 820 Z" fill="#78909c" />
    <path d="M 430 300 L 500 470 L 450 440 L 420 480 L 380 440 L 360 460 Z" fill="#fff" />
    <path d="M 480 820 L 640 470 L 800 820 Z" fill="#90a4ae" />
    <path d="M 640 470 L 690 580 L 650 560 L 610 580 Z" fill="#fff" />
    <rect y={780} width={W} height={220} fill="#cfd8dc" />
    {[40, 130, 600, 690].map((x, i) => (
      <g key={x} transform={`translate(${x}, ${960 - (i % 2) * 20})`}>
        <rect x={-6} y={-20} width={12} height={24} fill="#5d4037" />
        <path d="M 0 -130 L 40 -20 L -40 -20 Z" fill="#1b5e20" />
        <path d="M 0 -150 L 30 -70 L -30 -70 Z" fill="#2e7d32" />
      </g>
    ))}
    <rect y={1000} width={W} height={280} fill="#f5f9fc" />
    <path d="M 0 1000 Q 180 970 360 1000 Q 540 970 720 1000 L 720 1030 L 0 1030 Z" fill="#ffffff" />
  </g>
);

// ---------- इंद्र सभा / देव दरबार ----------
const IndraSabha: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="sabhaSky" top="#8e7cc3" bottom="#ffe6f2" />
      {/* सिंहासन */}
      <g transform="translate(360, 760)">
        <path d="M -120 0 L -120 -260 Q 0 -360 120 -260 L 120 0 Z" fill={GOLDC} stroke="#a8740f" strokeWidth={4} />
        <path d="M -90 0 L -90 -220 Q 0 -300 90 -220 L 90 0 Z" fill="#c62828" />
        <circle cy={-250} r={24} fill="#fff59d" stroke="#a8740f" strokeWidth={3} />
      </g>
      {/* सुनहरे खंभे */}
      {[60, 200, 520, 660].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={280} width={44} height={720} fill="#f6d36b" stroke="#c8901c" strokeWidth={2} />
          {[320, 640, 960].map((y) => (
            <rect key={y} x={x - 30} y={y} width={60} height={16} fill="#c8901c" />
          ))}
        </g>
      ))}
      <path d="M 0 280 L 720 280" stroke="#c8901c" strokeWidth={14} />
      {/* पर्दे */}
      {[0, 1].map((d) => (
        <path key={d} d={d ? 'M 720 280 Q 640 500 700 760 L 720 760 Z' : 'M 0 280 Q 80 500 20 760 L 0 760 Z'} fill="#ad1457" opacity={0.85} />
      ))}
      {/* बादलों का फ़र्श */}
      <g fill="#ffffff">
        {Array.from({length: 9}, (_, i) => (
          <circle key={i} cx={i * 95 - 20} cy={1010 + (i % 2) * 18} r={88 + Math.sin(frame / 25 + i) * 4} />
        ))}
        <rect y={1040} width={W} height={240} />
      </g>
    </g>
  );
};

// ---------- आकाश (उड़ान के दृश्य) ----------
const Aakash: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame / 30) * 20;
  return (
    <g>
      <Sky id="aakashSky" top="#1e88e5" bottom="#bbdefb" />
      <circle cx={600} cy={180} r={60} fill="#fff59d" opacity={0.9} />
      {[[100, 300, 1.2], [500, 520, 1], [200, 760, 1.4], [600, 900, 1.1]].map(([x, y, s], i) => (
        <Cloud key={i} x={((x - drift * (i % 2 ? 1 : 0.6)) % 900 + 900) % 900 - 90} y={y} s={s} />
      ))}
      {[0, 1, 2].map((i) => {
        const x = ((frame * 2 + i * 60) % 900) - 90;
        return <path key={i} d={`M ${x} ${400 + i * 20} q 10 -10 20 0 q 10 -10 20 0`} stroke="#263238" strokeWidth={3} fill="none" />;
      })}
      <g fill="#ffffff">
        {Array.from({length: 9}, (_, i) => (
          <circle key={i} cx={i * 95 - 20} cy={1060 + (i % 2) * 20} r={90} />
        ))}
        <rect y={1090} width={W} height={200} />
      </g>
    </g>
  );
};

// ---------- समुद्र (सेतु / समुद्र तट) ----------
const Samudra: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="samudraSky" top="#4fc3f7" bottom="#fff3e0" />
      <circle cx={360} cy={560} r={70} fill="#ffe082" opacity={0.9} />
      <rect y={600} width={W} height={400} fill="#0277bd" />
      {Array.from({length: 5}, (_, row) => (
        <path
          key={row}
          d={`M -40 ${640 + row * 70} ${Array.from({length: 10}, (_, i) => `Q ${-40 + i * 90 + 45 + Math.sin(frame / 12 + row) * 15} ${640 + row * 70 - 16} ${-40 + (i + 1) * 90} ${640 + row * 70}`).join(' ')}`}
          stroke="#b3e5fc"
          strokeWidth={4}
          fill="none"
          opacity={0.7}
        />
      ))}
      {/* तैरते पत्थरों का सेतु */}
      {Array.from({length: 7}, (_, i) => (
        <ellipse key={i} cx={360 + Math.sin(i) * 20} cy={980 - i * 52} rx={70 - i * 7} ry={18 - i * 1.5} fill="#8d6e63" stroke="#5d4037" strokeWidth={2} />
      ))}
      <rect y={1000} width={W} height={280} fill="#ffe0b2" />
      <path d="M 0 1000 Q 180 1030 360 1000 Q 540 970 720 1000 L 720 1020 Q 360 1050 0 1020 Z" fill="#ffffff" opacity={0.7} />
      {[[80, 1200], [640, 1180]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={60} ry={26} fill="#a1887f" />
      ))}
    </g>
  );
};

// ================= घर / मंदिर / दुकान / ऑफ़िस (अंदर के दृश्य) =================
const Wall: React.FC<{id: string; top: string; bottom: string; floor: string; floorLine?: string}> = ({id, top, bottom, floor, floorLine = '#00000018'}) => (
  <>
    <Sky id={id} top={top} bottom={bottom} />
    <rect y={1000} width={W} height={280} fill={floor} />
    <rect y={990} width={W} height={14} fill="#00000022" />
    {Array.from({length: 7}, (_, i) => (
      <line key={i} x1={i * 120} y1={1004} x2={i * 160 - 120} y2={1280} stroke={floorLine} strokeWidth={2} />
    ))}
    <line x1={0} y1={1120} x2={W} y2={1120} stroke={floorLine} strokeWidth={2} />
  </>
);

const Swastik: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#d32f2f'}) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round">
    <path d="M 0 -24 L 0 24 M -24 0 L 24 0 M 0 -24 L 18 -24 M 24 0 L 24 18 M 0 24 L -18 24 M -24 0 L -24 -18" />
    {[[-12, -12], [12, -12], [-12, 12], [12, 12]].map(([a, b], i) => (
      <circle key={i} cx={a} cy={b} r={3} fill={color} stroke="none" />
    ))}
  </g>
);

const WindowFrame: React.FC<{x: number; y: number; w?: number; h?: number; sky?: string}> = ({x, y, w = 150, h = 200, sky = '#bfe6ff'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={sky} stroke="#8d6e63" strokeWidth={10} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#8d6e63" strokeWidth={6} />
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#8d6e63" strokeWidth={6} />
    <path d={`M ${x - 16} ${y - 10} Q ${x + 30} ${y + h / 2} ${x - 10} ${y + h + 10} L ${x - 30} ${y + h + 10} L ${x - 30} ${y - 10} Z`} fill="#e57373" opacity={0.85} />
    <path d={`M ${x + w + 16} ${y - 10} Q ${x + w - 30} ${y + h / 2} ${x + w + 10} ${y + h + 10} L ${x + w + 30} ${y + h + 10} L ${x + w + 30} ${y - 10} Z`} fill="#e57373" opacity={0.85} />
  </g>
);

const SmallDiya: React.FC<{x: number; y: number; frame: number; seed?: number}> = ({x, y, frame, seed = 0}) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle cy={-14} r={22} fill="#ffb300" opacity={0.22 + 0.08 * Math.sin(frame / 4 + seed)} />
    <path d={`M 0 -28 Q ${6 + Math.sin(frame / 3 + seed) * 2} -14 0 -6 Q -6 -14 0 -28 Z`} fill="#ffca28" />
    <path d="M -16 -6 Q 0 10 16 -6 Z" fill="#a0522d" />
  </g>
);

// ---------- घर की बैठक ----------
const GharBaithak: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="baithakWall" top="#fde7c8" bottom="#f6d0a0" floor="#c49a6c" />
      <WindowFrame x={460} y={360} />
      {/* दीवार घड़ी */}
      <g transform="translate(180, 340)">
        <circle r={46} fill="#fff" stroke="#6d4c41" strokeWidth={8} />
        <line x1={0} y1={0} x2={0} y2={-30} stroke={INKC} strokeWidth={4} transform={`rotate(${frame * 0.5})`} />
        <line x1={0} y1={0} x2={22} y2={0} stroke={INKC} strokeWidth={5} />
      </g>
      {/* फ़ोटो फ़्रेम */}
      <rect x={110} y={450} width={140} height={110} fill="#fff8e1" stroke={GOLDC} strokeWidth={8} />
      <Swastik x={180} y={505} s={1} />
      {/* सोफ़ा */}
      <g transform="translate(360, 990)">
        <rect x={-260} y={-150} width={520} height={90} rx={24} fill="#8e3b46" />
        <rect x={-280} y={-90} width={560} height={90} rx={20} fill="#a4495a" />
        <rect x={-300} y={-130} width={60} height={130} rx={20} fill="#7a2f3a" />
        <rect x={240} y={-130} width={60} height={130} rx={20} fill="#7a2f3a" />
      </g>
      {/* गमला */}
      <g transform="translate(640, 990)">
        <path d="M -30 -60 L 30 -60 L 22 0 L -22 0 Z" fill="#d84315" />
        <ellipse cy={-90} rx={40} ry={40} fill="#43a047" />
      </g>
    </g>
  );
};

// ---------- घर का पूजा घर ----------
const PujaGhar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="pujaWall" top="#fff3e0" bottom="#ffe0b2" floor="#d7b98e" />
      {/* लकड़ी का छोटा मंदिर */}
      <g transform="translate(360, 760)">
        <path d="M -170 -300 L 0 -420 L 170 -300 Z" fill="#8d5524" />
        <rect x={-160} y={-300} width={320} height={300} fill="#a0662f" />
        <rect x={-130} y={-270} width={260} height={240} fill="#5d2e0f" />
        <circle cy={-160} r={80} fill="#ffcc80" opacity={0.35 + 0.1 * Math.sin(frame / 10)} />
        <text x={0} y={-130} textAnchor="middle" fontSize={110} fill={GOLDC} fontFamily="'Noto Sans Devanagari', serif" fontWeight={900}>ॐ</text>
        {[-110, 110].map((x) => (
          <g key={x} transform={`translate(${x}, -260) rotate(${Math.sin(frame / 12 + x) * 6})`}>
            <line x1={0} y1={0} x2={0} y2={40} stroke="#c8901c" strokeWidth={3} />
            <path d="M -14 60 Q 0 30 14 60 Z" fill={GOLDC} />
          </g>
        ))}
        <rect x={-180} y={0} width={360} height={30} fill="#8d5524" />
      </g>
      <Swastik x={150} y={500} s={1.2} />
      <Swastik x={570} y={500} s={1.2} />
      {/* आसन, कलश, दीये */}
      <g transform="translate(360, 900)">
        <rect x={-120} y={0} width={240} height={30} rx={6} fill="#c62828" />
        <path d="M -24 0 Q -30 -40 0 -46 Q 30 -40 24 0 Z" fill={GOLDC} stroke="#c8901c" strokeWidth={2} />
        {[-10, 0, 10].map((d) => (
          <ellipse key={d} cx={d} cy={-56} rx={5} ry={12} fill="#43a047" />
        ))}
      </g>
      <SmallDiya x={220} y={930} frame={frame} />
      <SmallDiya x={500} y={930} frame={frame} seed={2} />
      <path d="M 0 1000 Q 360 1060 720 1000" stroke="#e57373" strokeWidth={0} fill="none" />
      {/* रंगोली */}
      <g transform="translate(360, 1170)">
        {[70, 50, 30].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke={['#e53935', '#ffb300', '#43a047'][i]} strokeWidth={9} />
        ))}
      </g>
    </g>
  );
};

// ---------- रसोई ----------
const Rasoi: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="rasoiWall" top="#e8f5e9" bottom="#c8e6c9" floor="#bdbdbd" floorLine="#00000022" />
      {/* टाइल्स */}
      {Array.from({length: 6}, (_, r) =>
        Array.from({length: 8}, (_, c) => <rect key={`${r}-${c}`} x={c * 90} y={620 + r * 40} width={88} height={38} fill="#ffffff" opacity={0.35} />),
      )}
      {/* अलमारी और बर्तन */}
      <rect x={60} y={300} width={600} height={180} fill="#a1662f" />
      {[60, 260, 460].map((x) => (
        <rect key={x} x={x + 10} y={310} width={180} height={160} fill="#b5773e" stroke="#8d5524" strokeWidth={4} />
      ))}
      <rect x={60} y={500} width={600} height={14} fill="#8d5524" />
      {[110, 170, 240, 470, 540, 610].map((x, i) => (
        <g key={x} transform={`translate(${x}, 500)`}>
          {i % 2 ? <ellipse cy={-20} rx={24} ry={20} fill="#b0bec5" /> : <rect x={-18} y={-50} width={36} height={50} rx={6} fill="#cfd8dc" />}
        </g>
      ))}
      {/* स्लैब और चूल्हा */}
      <rect x={40} y={860} width={640} height={30} fill="#5d4037" />
      <rect x={40} y={890} width={640} height={110} fill="#8d6e63" />
      <g transform="translate(250, 860)">
        <rect x={-80} y={-26} width={160} height={26} rx={4} fill="#424242" />
        {[-40, 40].map((x) => (
          <g key={x}>
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${x - 12 + k * 12} -26 Q ${x - 8 + k * 12} ${-44 - Math.sin(frame / 3 + k) * 5} ${x - 4 + k * 12} -26 Z`} fill="#42a5f5" opacity={0.8} />
            ))}
          </g>
        ))}
        <path d="M -70 -60 L 10 -60 L 0 -30 L -60 -30 Z" fill="#78909c" />
      </g>
      <g transform="translate(520, 860)">
        <path d="M -30 0 Q -40 -60 0 -66 Q 40 -60 30 0 Z" fill="#c8901c" />
        <rect x={-16} y={-80} width={32} height={14} rx={4} fill="#a1662f" />
      </g>
    </g>
  );
};

// ---------- शयन कक्ष ----------
const ShayanKaksh: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="shayanWall" top="#e8eaf6" bottom="#c5cae9" floor="#a1887f" />
      <WindowFrame x={480} y={330} w={140} h={190} sky="#1a237e" />
      <circle cx={520} cy={380} r={18} fill="#fff8e1" />
      {/* पलंग */}
      <g transform="translate(300, 1000)">
        <rect x={-260} y={-300} width={30} height={300} fill="#6d4c41" />
        <rect x={-260} y={-300} width={190} height={130} rx={18} fill="#8d6e63" />
        <rect x={-240} y={-150} width={500} height={70} rx={14} fill="#e1bee7" />
        <rect x={-240} y={-90} width={500} height={60} fill="#6d4c41" />
        <rect x={-220} y={-190} width={110} height={50} rx={20} fill="#fafafa" />
        <rect x={230} y={-110} width={30} height={110} fill="#6d4c41" />
      </g>
      {/* आईना / ड्रेसिंग */}
      <g transform="translate(620, 990)">
        <rect x={-50} y={-130} width={100} height={130} fill="#8d6e63" />
        <ellipse cx={0} cy={-200} rx={42} ry={60} fill="#b3e5fc" stroke="#6d4c41" strokeWidth={8} />
        <path d="M -18 -230 L 10 -190" stroke="#ffffff" strokeWidth={5} opacity={0.7} />
      </g>
      <g transform="translate(110, 640)" opacity={0.6 + 0.2 * Math.sin(frame / 15)}>
        <path d="M -30 0 L 30 0 L 20 -50 L -20 -50 Z" fill="#fff59d" />
        <rect x={-4} y={0} width={8} height={30} fill="#6d4c41" />
      </g>
    </g>
  );
};

// ---------- घर का मुख्य द्वार ----------
const GharDwar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="dwarSky" top="#ffe0b2" bottom="#ffcc80" />
      <rect x={60} y={240} width={600} height={760} fill="#f5e1c8" />
      {/* दरवाज़ा */}
      <rect x={210} y={420} width={300} height={580} fill="#6d3b1a" stroke="#4e2a12" strokeWidth={10} />
      <line x1={360} y1={420} x2={360} y2={1000} stroke="#4e2a12" strokeWidth={6} />
      {[300, 420].map((x) => (
        <g key={x}>
          {[520, 700, 880].map((y) => (
            <rect key={y} x={x - 50} y={y - 50} width={100} height={110} fill="none" stroke="#8d5524" strokeWidth={4} />
          ))}
        </g>
      ))}
      <circle cx={340} cy={720} r={8} fill={GOLDC} />
      <circle cx={380} cy={720} r={8} fill={GOLDC} />
      {/* तोरण */}
      <path d="M 200 410 Q 360 450 520 410" stroke="#2e7d32" strokeWidth={5} fill="none" />
      {Array.from({length: 11}, (_, i) => (
        <ellipse key={i} cx={210 + i * 30} cy={428 + Math.sin((i / 10) * Math.PI) * 18} rx={7} ry={20} fill={i % 2 ? '#43a047' : '#ff8f00'} transform={`rotate(${Math.sin(frame / 15 + i) * 6} ${210 + i * 30} 420)`} />
      ))}
      <Swastik x={150} y={520} />
      <Swastik x={570} y={520} />
      <SmallDiya x={150} y={990} frame={frame} />
      <SmallDiya x={570} y={990} frame={frame} seed={3} />
      {/* देहरी और रंगोली */}
      <rect y={1000} width={W} height={280} fill="#d7b98e" />
      <rect x={190} y={1000} width={340} height={20} fill="#a1662f" />
      <g transform="translate(360, 1150)">
        {Array.from({length: 8}, (_, i) => (
          <ellipse key={i} cx={0} cy={-36} rx={14} ry={34} fill={['#e53935', '#ffb300', '#43a047', '#ab47bc'][i % 4]} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={16} fill="#fff59d" />
      </g>
    </g>
  );
};

// ---------- आँगन और तुलसी चौरा ----------
const Angan: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Sky id="anganSky" top="#81d4fa" bottom="#fff8e1" />
      <rect x={0} y={420} width={W} height={580} fill="#efd9b4" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={30 + i * 240} y={460} width={180} height={540} fill="#e3c393" />
          <path d={`M ${50 + i * 240} 1000 L ${50 + i * 240} 640 Q ${120 + i * 240} 560 ${190 + i * 240} 640 L ${190 + i * 240} 1000 Z`} fill="#8d5524" opacity={0.85} />
        </g>
      ))}
      <rect y={400} width={W} height={30} fill="#a1662f" />
      <rect y={1000} width={W} height={280} fill="#d9b98a" />
      {/* तुलसी चौरा */}
      <g transform="translate(360, 1130)">
        <rect x={-70} y={-150} width={140} height={150} fill="#e57373" stroke="#c62828" strokeWidth={4} />
        <rect x={-84} y={-170} width={168} height={24} fill="#ef9a9a" />
        <Swastik x={0} y={-80} s={1} color="#fff59d" />
        {Array.from({length: 9}, (_, i) => (
          <ellipse key={i} cx={-40 + i * 10} cy={-200 - (i % 3) * 18} rx={9} ry={20} fill="#2e7d32" transform={`rotate(${(i - 4) * 10 + Math.sin(frame / 20 + i) * 4} ${-40 + i * 10} -170)`} />
        ))}
        <SmallDiya x={0} y={-150} frame={frame} />
      </g>
    </g>
  );
};

// ---------- दुकान ----------
const Dukan: React.FC = () => {
  const frame = useCurrentFrame();
  const colors = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043'];
  return (
    <g>
      <Wall id="dukanWall" top="#fff3e0" bottom="#ffe0b2" floor="#bcaaa4" />
      {/* शटर के ऊपर बोर्ड */}
      <rect x={60} y={180} width={600} height={80} fill="#c62828" stroke={GOLDC} strokeWidth={6} />
      <text x={360} y={238} textAnchor="middle" fontSize={44} fill="#fff8e1" fontFamily="'Noto Sans Devanagari', sans-serif" fontWeight={900}>शुभ लाभ</text>
      {/* अलमारियाँ */}
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={60} y={300 + r * 130} width={600} height={12} fill="#8d5524" />
          {Array.from({length: 9}, (_, c) => (
            <rect key={c} x={74 + c * 66} y={300 + r * 130 - 70 - ((c + r) % 3) * 10} width={50} height={70 + ((c + r) % 3) * 10} rx={6} fill={colors[(c + r) % colors.length]} />
          ))}
        </g>
      ))}
      {/* काउंटर */}
      <rect x={40} y={830} width={640} height={30} fill="#5d4037" />
      <rect x={60} y={860} width={600} height={140} fill="#8d6e63" />
      {/* तराज़ू */}
      <g transform="translate(200, 830)">
        <line x1={0} y1={0} x2={0} y2={-90} stroke="#78909c" strokeWidth={6} />
        <g transform={`rotate(${Math.sin(frame / 15) * 4} 0 -90)`}>
          <line x1={-60} y1={-90} x2={60} y2={-90} stroke="#78909c" strokeWidth={5} />
          {[-60, 60].map((x) => (
            <path key={x} d={`M ${x - 24} -40 Q ${x} -26 ${x + 24} -40 Z`} fill="#b0bec5" />
          ))}
        </g>
      </g>
      {/* गल्ला / तिजोरी */}
      <g transform="translate(520, 830)">
        <rect x={-60} y={-80} width={120} height={80} rx={6} fill="#455a64" />
        <circle r={14} cy={-40} fill="#b0bec5" stroke="#263238" strokeWidth={3} />
        <Swastik x={0} y={-108} s={0.6} />
      </g>
    </g>
  );
};

// ---------- ऑफ़िस / व्यापार ----------
const Karyalay: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="officeWall" top="#eceff1" bottom="#cfd8dc" floor="#90a4ae" />
      <WindowFrame x={70} y={300} w={180} h={220} sky="#90caf9" />
      {/* ग्राफ़ वाला बोर्ड */}
      <g transform="translate(470, 300)">
        <rect x={0} y={0} width={190} height={150} fill="#ffffff" stroke="#546e7a" strokeWidth={6} />
        {[30, 70, 50, 100, 120].map((h, i) => (
          <rect key={i} x={20 + i * 34} y={130 - h * (0.8 + 0.2 * Math.sin(frame / 20 + i))} width={22} height={h * (0.8 + 0.2 * Math.sin(frame / 20 + i))} fill={i === 4 ? '#43a047' : '#42a5f5'} />
        ))}
      </g>
      {/* घड़ी */}
      <g transform="translate(360, 340)">
        <circle r={40} fill="#fff" stroke="#37474f" strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-26} stroke={INKC} strokeWidth={4} transform={`rotate(${frame * 0.5})`} />
      </g>
      {/* मेज़ */}
      <rect x={60} y={820} width={600} height={30} fill="#5d4037" />
      <rect x={90} y={850} width={30} height={150} fill="#5d4037" />
      <rect x={600} y={850} width={30} height={150} fill="#5d4037" />
      {/* लैपटॉप, फ़ाइलें, बही खाता */}
      <g transform="translate(420, 820)">
        <rect x={-80} y={-110} width={160} height={100} rx={6} fill="#263238" />
        <rect x={-70} y={-100} width={140} height={80} fill="#4fc3f7" />
        <rect x={-100} y={-12} width={200} height={12} rx={4} fill="#37474f" />
      </g>
      <g transform="translate(180, 820)">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-50} y={-20 - i * 18} width={100} height={18} fill={['#ef5350', '#ffca28', '#66bb6a'][i]} />
        ))}
        <rect x={-46} y={-96} width={92} height={40} fill="#b71c1c" />
        <text x={0} y={-68} textAnchor="middle" fontSize={20} fill="#fff8e1" fontFamily="'Noto Sans Devanagari', sans-serif" fontWeight={700}>बही खाता</text>
      </g>
    </g>
  );
};

// ---------- बाज़ार ----------
const Bazaar: React.FC = () => {
  const frame = useCurrentFrame();
  const stall = (x: number, color: string, goods: string[]) => (
    <g transform={`translate(${x}, 0)`}>
      <path d={`M -100 560 L 100 560 L 120 620 L -120 620 Z`} fill={color} />
      {[-90, -50, -10, 30, 70].map((d, i) => (
        <path key={d} d={`M ${d} 620 q 10 16 20 0`} fill={i % 2 ? '#ffffff' : color} />
      ))}
      <rect x={-6} y={620} width={12} height={380} fill="#6d4c41" />
      <rect x={-110} y={860} width={220} height={60} fill="#8d6e63" />
      {goods.map((g, i) => (
        <circle key={i} cx={-80 + i * 32} cy={846} r={15} fill={g} />
      ))}
    </g>
  );
  return (
    <g>
      <Sky id="bazaarSky" top="#81d4fa" bottom="#fff3e0" />
      <rect y={420} width={W} height={580} fill="#e8c9a0" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 180 + 10} y={420 - (i % 2) * 60} width={160} height={580} fill={['#ffcc80', '#ffab91', '#ffe082', '#bcaaa4'][i]} />
      ))}
      {stall(140, '#e53935', ['#ff7043', '#ffca28', '#66bb6a', '#ef5350', '#ffa726', '#8bc34a'])}
      {stall(500, '#1e88e5', ['#ab47bc', '#ec407a', '#ffee58', '#26c6da', '#ff7043', '#9ccc65'])}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${((frame * 1.2 + i * 260) % 900) - 90} 300 q 10 -8 20 0`} stroke="#37474f" strokeWidth={3} fill="none" />
      ))}
      <rect y={1000} width={W} height={280} fill="#c8a06a" />
    </g>
  );
};

// ---------- मंदिर के अंदर ----------
const MandirAndar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      <Wall id="mandirInWall" top="#5d2a10" bottom="#9c4a1a" floor="#e8d5b0" floorLine="#c9b38a" />
      {/* गर्भगृह का द्वार (भीतर दिव्य रोशनी) */}
      <g transform="translate(360, 1000)">
        <path d="M -150 0 L -150 -420 Q 0 -560 150 -420 L 150 0 Z" fill="#3e1a08" />
        <path d="M -110 0 L -110 -390 Q 0 -500 110 -390 L 110 0 Z" fill="#ffcc80" opacity={0.55 + 0.1 * Math.sin(frame / 12)} />
        <circle cy={-260} r={90} fill="#fff8e1" opacity={0.7} />
        <text x={0} y={-226} textAnchor="middle" fontSize={110} fill="#c8901c" fontFamily="'Noto Sans Devanagari', serif" fontWeight={900}>ॐ</text>
        <path d="M -150 -420 Q 0 -560 150 -420" stroke={GOLDC} strokeWidth={10} fill="none" />
      </g>
      {/* खंभे */}
      {[70, 650].map((x) => (
        <g key={x}>
          <rect x={x - 34} y={250} width={68} height={750} fill="#c47a3a" />
          {[300, 560, 820].map((y) => (
            <rect key={y} x={x - 42} y={y} width={84} height={18} fill="#8d4a1a" />
          ))}
        </g>
      ))}
      {/* लटकती घंटियाँ */}
      {[200, 520].map((x, i) => (
        <g key={x} transform={`rotate(${Math.sin(frame / 10 + i) * 8} ${x} 250)`}>
          <line x1={x} y1={250} x2={x} y2={420} stroke="#c8901c" strokeWidth={4} />
          <path d={`M ${x - 30} 470 Q ${x} 400 ${x + 30} 470 Z`} fill={GOLDC} stroke="#c8901c" strokeWidth={3} />
          <circle cx={x} cy={474} r={6} fill="#c8901c" />
        </g>
      ))}
      {Array.from({length: 6}, (_, i) => (
        <SmallDiya key={i} x={120 + i * 96} y={1060} frame={frame} seed={i} />
      ))}
    </g>
  );
};

export const BACKGROUNDS: Record<BuiltinBackgroundId, {component: React.FC; name: string; particles: Particles}> = {
  temple: {component: Temple, name: 'मंदिर', particles: 'incense_smoke'},
  swarg: {component: Heaven, name: 'स्वर्ग / देवलोक', particles: 'divine_rays'},
  forest: {component: Forest, name: 'वन', particles: 'falling_leaves'},
  kailash: {component: Kailash, name: 'कैलाश पर्वत', particles: 'snow'},
  ksheer_sagar: {component: Ocean, name: 'क्षीर सागर', particles: 'golden_dust'},
  palace: {component: Palace, name: 'राजमहल', particles: 'golden_dust'},
  battlefield: {component: Battlefield, name: 'युद्धभूमि', particles: 'sparks'},
  night_city: {component: Night, name: 'रात / नगर', particles: 'none'},
  old_cave: {component: OldCave, name: 'पुरानी गुफा', particles: 'none'},
  patal: {component: Patal, name: 'पाताल लोक', particles: 'none'},
  river_ghat: {component: RiverGhat, name: 'गंगा घाट', particles: 'golden_dust'},
  gurukul: {component: Gurukul, name: 'गुरुकुल / आश्रम', particles: 'falling_leaves'},
  cosmos: {component: Cosmos, name: 'ब्रह्मांड', particles: 'golden_dust'},
  yagya_sthal: {component: YagyaSthal, name: 'यज्ञ स्थल', particles: 'incense_smoke'},
  narak: {component: Narak, name: 'नरक / यमलोक', particles: 'sparks'},
  gaon: {component: Gaon, name: 'गाँव', particles: 'none'},
  mahal: {component: Mahal, name: 'राजमहल (बाहर से)', particles: 'golden_dust'},
  ayodhya: {component: Ayodhya, name: 'अयोध्या नगरी', particles: 'golden_dust'},
  lanka: {component: Lanka, name: 'स्वर्ण लंका', particles: 'none'},
  dwarka: {component: Dwarka, name: 'द्वारका', particles: 'none'},
  vrindavan: {component: Vrindavan, name: 'वृंदावन / यमुना तट', particles: 'falling_leaves'},
  himalaya: {component: Himalaya, name: 'हिमालय (दिन)', particles: 'snow'},
  indra_sabha: {component: IndraSabha, name: 'इंद्र सभा / देव दरबार', particles: 'divine_rays'},
  aakash: {component: Aakash, name: 'आकाश (उड़ान)', particles: 'none'},
  samudra: {component: Samudra, name: 'समुद्र / राम सेतु', particles: 'none'},
  ghar_baithak: {component: GharBaithak, name: 'घर — बैठक', particles: 'none'},
  puja_ghar: {component: PujaGhar, name: 'घर का पूजा घर', particles: 'incense_smoke'},
  rasoi: {component: Rasoi, name: 'रसोई', particles: 'none'},
  shayan_kaksh: {component: ShayanKaksh, name: 'शयन कक्ष', particles: 'none'},
  ghar_dwar: {component: GharDwar, name: 'घर का मुख्य द्वार', particles: 'none'},
  angan: {component: Angan, name: 'आँगन / तुलसी चौरा', particles: 'none'},
  dukan: {component: Dukan, name: 'दुकान', particles: 'none'},
  karyalay: {component: Karyalay, name: 'ऑफ़िस / व्यापार', particles: 'none'},
  bazaar: {component: Bazaar, name: 'बाज़ार', particles: 'none'},
  mandir_andar: {component: MandirAndar, name: 'मंदिर के अंदर', particles: 'incense_smoke'},
};

// ---------- v3: फ़ोटो वाले बैकग्राउंड (public/art/backgrounds) ----------
type GenBg = {src: string; name?: string; particles?: Particles};
export const IMAGE_BACKGROUNDS = ((generated as {backgrounds?: Record<string, GenBg>}).backgrounds ?? {}) as Record<string, GenBg>;

export const backgroundInfo = (id: BackgroundId): {name: string; particles: Particles} | undefined =>
  BACKGROUNDS[id as BuiltinBackgroundId] ?? HORROR_BACKGROUNDS[id as HorrorBackgroundId] ?? (IMAGE_BACKGROUNDS[id] ? {name: IMAGE_BACKGROUNDS[id].name ?? id, particles: IMAGE_BACKGROUNDS[id].particles ?? 'none'} : undefined);

export const Background: React.FC<{id: BackgroundId}> = ({id}) => {
  const builtin = BACKGROUNDS[id as BuiltinBackgroundId] ?? HORROR_BACKGROUNDS[id as HorrorBackgroundId];
  if (builtin) {
    const Bg = builtin.component;
    return <Bg />;
  }
  const img = IMAGE_BACKGROUNDS[id];
  if (img) return <image href={staticFile(img.src)} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" />;
  return <Temple />;
};
