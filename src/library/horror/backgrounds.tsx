import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {HorrorBackgroundId, Particles} from '../../types';

// ============================================================
//  हॉरर चैनल के बैकग्राउंड (720 × 1280)। ज़मीन ~1000 से नीचे।
//  नया बैकग्राउंड: यहाँ बनाएँ → HORROR_BACKGROUNDS → types.ts का HorrorBackgroundId
//  → channels/horror/catalog.json
// ============================================================

const W = 720;
const H = 1280;

const NightSky: React.FC<{id: string; top?: string; bottom?: string; moon?: [number, number, number]}> = ({id, top = '#050914', bottom = '#1d3240', moon}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="80%" stopColor={bottom} />
      </linearGradient>
      <radialGradient id={`${id}M`}>
        <stop offset="0%" stopColor="#d7e6d8" stopOpacity={0.5} />
        <stop offset="100%" stopColor="#d7e6d8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
    {Array.from({length: 26}, (_, i) => (
      <circle key={i} cx={(i * 197) % W} cy={(i * 83) % 420} r={i % 5 === 0 ? 2 : 1.2} fill="#c9d8e6" opacity={0.35} />
    ))}
    {moon && (
      <g transform={`translate(${moon[0]}, ${moon[1]})`}>
        <circle r={moon[2] * 2.9} fill={`url(#${id}M)`} />
        <circle r={moon[2]} fill="#dfe6cf" />
        <circle cx={-moon[2] * 0.3} cy={-moon[2] * 0.2} r={moon[2] * 0.2} fill="#c2cbb2" />
        <circle cx={moon[2] * 0.35} cy={moon[2] * 0.3} r={moon[2] * 0.26} fill="#c6cfb7" />
      </g>
    )}
  </>
);

// उड़ते चमगादड़
const Bats: React.FC<{y: number; n?: number; seed?: number}> = ({y, n = 4, seed = 0}) => {
  const frame = useCurrentFrame();
  return (
    <g fill="#04060b">
      {Array.from({length: n}, (_, i) => {
        const x = ((frame * (1.9 + i * 0.35) + i * 230 + seed) % (W + 160)) - 80;
        const flap = Math.sin(frame / 1.9 + i * 2) * 12;
        return <path key={i} d={`M 0 4 Q -10 ${-8 - flap} -30 ${-flap} Q -20 ${2 - flap * 0.3} -14 8 L 0 12 L 14 8 Q 20 ${2 - flap * 0.3} 30 ${-flap} Q 10 ${-8 - flap} 0 4 Z`} transform={`translate(${x}, ${y + i * 38 + Math.sin(frame / 14 + i) * 24}) scale(${0.65 + (i % 3) * 0.2})`} />;
      })}
    </g>
  );
};

// सूखा पेड़ (हवा में हल्का हिलता)
const DeadTree: React.FC<{x: number; y: number; s?: number; flip?: boolean; color?: string}> = ({x, y, s = 1, flip, color = '#070a10'}) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 32 + x) * 1.1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -s : s}, ${s}) rotate(${a})`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -26 0 Q -12 -60 -16 -200 L -10 -330 L 6 -330 L 14 -200 Q 14 -60 32 0 Z" fill={color} strokeWidth={4} />
      <path d="M -4 -300 Q -20 -390 -90 -450 M -46 -412 L -110 -398 M -70 -434 L -78 -500" strokeWidth={13} />
      <path d="M 0 -310 Q 20 -420 70 -500 M 34 -430 L 108 -440 M 56 -474 L 44 -548" strokeWidth={14} />
      <path d="M 8 -230 Q 60 -280 128 -290 M 80 -280 L 120 -334 M -10 -200 Q -60 -250 -112 -250" strokeWidth={10} />
    </g>
  );
};

// ---------- भूतिया हवेली ----------
const HauntedHaveli: React.FC = () => {
  const frame = useCurrentFrame();
  const lit = (seed: number) => {
    const n = Math.sin(frame / 3 + seed) * Math.sin(frame / 7.3 + seed * 2);
    return n > 0.75 ? 0.15 : 0.85 + n * 0.15;
  };
  // एक खिड़की में कभी-कभी परछाईं दिखे
  const peek = Math.max(0, Math.sin(frame / 38 - 1));
  const Window: React.FC<{x: number; y: number; on?: number; ghost?: boolean}> = ({x, y, on, ghost}) => (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M -30 60 L -30 -14 Q 0 -58 30 -14 L 30 60 Z" fill="#05070c" stroke="#33404f" strokeWidth={6} />
      {on !== undefined && <path d="M -25 56 L -25 -12 Q 0 -48 25 -12 L 25 56 Z" fill="#d99a35" opacity={on} />}
      {ghost && (
        <g opacity={peek}>
          <circle cx={0} cy={6} r={12} fill="#080608" />
          <path d="M -20 56 Q -18 20 0 18 Q 18 20 20 56 Z" fill="#080608" />
        </g>
      )}
      <path d="M 0 -36 L 0 60 M -28 14 L 28 14" stroke="#33404f" strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <NightSky id="hvSky" top="#060a17" bottom="#2a4350" moon={[545, 290, 62]} />
      <Bats y={300} />
      <DeadTree x={52} y={1010} s={1.25} color="#0a1119" />
      <g transform="translate(360, 0)">
        {/* मीनारें और छत */}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * 225}, 0)`}>
            <rect x={-62} y={560} width={124} height={450} fill="#182430" />
            <path d="M -72 562 Q -66 470 0 430 Q 66 470 72 562 Z" fill="#101924" />
            <line x1={0} y1={432} x2={0} y2={388} stroke="#101924" strokeWidth={7} />
            <rect x={-72} y={556} width={144} height={16} fill="#26343f" />
          </g>
        ))}
        <rect x={-170} y={610} width={340} height={400} fill="#1e2c38" />
        <path d="M -186 612 L -120 540 L -40 540 Q 0 470 40 540 L 120 540 L 186 612 Z" fill="#121c27" />
        <rect x={-182} y={606} width={364} height={16} fill="#2c3b47" />
        <rect x={-182} y={790} width={364} height={14} fill="#2c3b47" />
        <Window x={-225} y={680} />
        <Window x={225} y={680} on={lit(4)} />
        <Window x={-100} y={700} on={lit(1)} ghost />
        <Window x={0} y={700} />
        <Window x={100} y={700} />
        <Window x={-225} y={880} />
        <Window x={225} y={880} />
        {/* दरवाज़ा */}
        <path d="M -62 1010 L -62 880 Q 0 800 62 880 L 62 1010 Z" fill="#06070b" stroke="#3a4753" strokeWidth={8} />
        <path d="M -56 1010 L -56 884 L -14 870 L -14 1010 Z" fill="#2c1f19" />
        {/* दरारें */}
        <path d="M 140 640 l -14 34 l 12 26 l -18 40 M -150 830 l 16 30 l -10 34 l 14 30" stroke="#0a1018" strokeWidth={4} fill="none" />
      </g>
      <path d="M 0 1000 Q 180 976 360 996 T 720 992 L 720 1280 L 0 1280 Z" fill="#0f1a1e" />
      <path d="M 300 1000 L 420 1000 L 560 1280 L 160 1280 Z" fill="#1c292d" />
      {Array.from({length: 18}, (_, i) => (
        <path key={i} d={`M ${i * 43} ${1100 + ((i * 37) % 90)} l -6 -34 M ${i * 43 + 5} ${1100 + ((i * 37) % 90)} l 4 -40`} stroke="#0a1215" strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};

// ---------- श्मशान ----------
const Shamshan: React.FC = () => {
  const frame = useCurrentFrame();
  const Pyre: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <circle cy={-60} r={190 + Math.sin(frame / 4) * 10} fill="url(#pyreGlow)" />
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 90 + 40 * Math.abs(Math.sin(frame / 5 + i * 1.7));
        const lx = -52 + i * 26;
        return <path key={i} d={`M ${lx - 18} -20 Q ${lx - 14 + Math.sin(frame / 4 + i) * 8} ${-20 - h * 0.6} ${lx + Math.sin(frame / 6 + i) * 10} ${-20 - h} Q ${lx + 18} ${-20 - h * 0.5} ${lx + 18} -20 Z`} fill={i % 2 ? '#ffb02e' : '#e8551c'} opacity={0.9} />;
      })}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={-80 + i * 6} y={-30 + i * 13} width={160 - i * 12} height={13} rx={6} fill="#2e1c12" stroke="#120a06" strokeWidth={2} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <NightSky id="smSky" top="#070713" bottom="#33343c" moon={[165, 270, 52]} />
      <defs>
        <radialGradient id="pyreGlow">
          <stop offset="0%" stopColor="#ff8a2a" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#ff8a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Bats y={380} n={3} seed={120} />
      {/* दूर नदी और टीले */}
      <path d="M 0 830 Q 160 770 330 820 T 720 800 L 720 1280 L 0 1280 Z" fill="#141a22" />
      <rect y={860} width={W} height={56} fill="#26333f" />
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={((i * 97 + frame * 0.5) % 780) - 40} y={872 + (i % 3) * 14} width={46} height={3} rx={1.5} fill="#5d7383" opacity={0.5} />
      ))}
      <DeadTree x={630} y={960} s={1.35} flip color="#090c12" />
      <path d="M 0 912 Q 200 890 420 910 T 720 904 L 720 1280 L 0 1280 Z" fill="#17181b" />
      <Pyre x={196} y={962} s={0.85} />
      <Pyre x={455} y={930} s={0.42} />
      {/* मटके और बाँस */}
      {[[72, 1070], [612, 1050], [660, 1078]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x}, ${y})`}>
          <ellipse cy={0} rx={27} ry={24} fill="#4b2a1d" />
          <ellipse cy={-22} rx={15} ry={6} fill="#1c0e09" />
          {i === 1 && <path d="M -10 -18 L 2 0 L -6 18" stroke="#1c0e09" strokeWidth={3} fill="none" />}
        </g>
      ))}
      <path d="M 520 1010 L 580 760 M 545 1012 L 520 780" stroke="#241c14" strokeWidth={9} strokeLinecap="round" />
      <path d={`M 578 768 q ${26 + Math.sin(frame / 7) * 8} 10 ${50 + Math.sin(frame / 7) * 10} 2 l -6 44 q -26 8 -54 -6 Z`} fill="#5e1717" />
      {Array.from({length: 12}, (_, i) => (
        <ellipse key={i} cx={(i * 151) % W} cy={1130 + ((i * 53) % 130)} rx={16 + (i % 4) * 8} ry={5} fill="#0e0f11" />
      ))}
    </g>
  );
};

// ---------- अकेली सड़क और पीपल का पेड़ ----------
const LonelyRoad: React.FC = () => {
  const frame = useCurrentFrame();
  const lamp = frame % 97 < 5 || (frame % 97 > 9 && frame % 97 < 12) ? 0.1 : 0.85 + 0.1 * Math.sin(frame / 4);
  return (
    <g>
      <NightSky id="rdSky" top="#04070f" bottom="#22363c" moon={[330, 240, 40]} />
      <path d="M 0 760 Q 120 700 260 740 T 520 730 T 720 746 L 720 900 L 0 900 Z" fill="#0c151b" />
      <rect y={800} width={W} height={480} fill="#111b19" />
      <path d="M 330 800 L 390 800 L 700 1280 L 20 1280 Z" fill="#242a30" />
      {[0, 1, 2, 3, 4].map((i) => {
        const t0 = (i / 5) ** 1.7;
        const t1 = ((i + 0.5) / 5) ** 1.7;
        const y0 = 806 + 474 * t0;
        const y1 = 806 + 474 * t1;
        return <path key={i} d={`M ${360 - 1 - t0 * 9} ${y0} L ${360 + 1 + t0 * 9} ${y0} L ${360 + 1 + t1 * 9} ${y1} L ${360 - 1 - t1 * 9} ${y1} Z`} fill="#8b9084" opacity={0.6} />;
      })}
      {/* पीपल */}
      <g transform={`translate(120, 960) rotate(${Math.sin(frame / 36) * 0.7})`}>
        <path d="M -56 30 Q -30 -60 -36 -250 L -90 -380 L -58 -392 L -8 -290 L 6 -420 L 34 -418 L 30 -270 L 98 -350 L 120 -330 L 42 -210 Q 36 -40 72 30 Z" fill="#120f0e" />
        {[[-120, -430, 92], [-20, -500, 116], [98, -430, 98], [-160, -350, 62], [160, -360, 66], [30, -380, 84]].map(([x, y, r], i) => (
          <circle key={i} cx={x + Math.sin(frame / 22 + i) * 4} cy={y} r={r} fill={i % 2 ? '#0e1d18' : '#12251e'} />
        ))}
        {[-26, 12, 44].map((x, i) => (
          <path key={i} d={`M ${x} -250 Q ${x + Math.sin(frame / 20 + i) * 8} -170 ${x + Math.sin(frame / 20 + i) * 12} -96`} stroke="#1d1613" strokeWidth={5} fill="none" />
        ))}
        {/* धागे */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M -36 ${-150 + i * 22} Q 0 ${-140 + i * 22} 38 ${-150 + i * 22}`} stroke="#7d2020" strokeWidth={4} fill="none" />
        ))}
      </g>
      {/* टिमटिमाता खंभा */}
      <g transform="translate(610, 960)">
        <rect x={-7} y={-470} width={14} height={480} fill="#1a2025" />
        <path d="M 0 -466 Q -10 -500 -86 -494" stroke="#1a2025" strokeWidth={10} fill="none" />
        <path d="M -112 -478 L -60 -478 L 60 20 L -260 20 Z" fill="#ffdf8f" opacity={lamp * 0.13} />
        <ellipse cx={-90} cy={22} rx={165} ry={26} fill="#ffdf8f" opacity={lamp * 0.12} />
        <path d="M -114 -484 L -100 -502 L -72 -502 L -58 -484 Z" fill="#222a30" />
        <ellipse cx={-86} cy={-480} rx={24} ry={9} fill="#ffe9ad" opacity={lamp} />
      </g>
    </g>
  );
};

// ---------- पुराना कमरा, झूलता बल्ब ----------
const OldRoom: React.FC = () => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 22) * 7;
  const f = frame % 88;
  const on = f < 3 || (f > 7 && f < 10) || (f > 13 && f < 15) ? 0.12 : 0.9 + 0.08 * Math.sin(frame / 3);
  const door = 14 + Math.sin(frame / 45) * 7;
  return (
    <g>
      <defs>
        <radialGradient id="bulbGlow">
          <stop offset="0%" stopColor="#ffd98a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffd98a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#1b2422" />
      <rect y={1000} width={W} height={280} fill="#16120f" />
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M ${360 + (i - 3) * 90} 1000 L ${360 + (i - 3) * 210} 1280`} stroke="#0b0907" strokeWidth={4} />
      ))}
      <rect y={990} width={W} height={16} fill="#0e1312" />
      {/* उखड़ा प्लास्टर, सीलन */}
      <path d="M 40 300 q 60 -40 110 10 q 40 60 -20 100 q -80 30 -100 -30 Z M 520 700 q 50 -30 90 10 q 30 60 -30 80 q -60 10 -60 -90 Z" fill="#2b3531" />
      <path d="M 180 0 Q 170 120 190 210 Q 200 260 186 330 M 470 0 Q 480 80 462 150" stroke="#101614" strokeWidth={13} fill="none" opacity={0.7} />
      <path d="M 330 520 l 22 60 l -16 44 l 26 70" stroke="#0c1110" strokeWidth={4} fill="none" />
      {/* अधखुला दरवाज़ा */}
      <g transform="translate(560, 0)">
        <rect x={-96} y={560} width={192} height={440} fill="#2b1d15" />
        <rect x={-80} y={576} width={160} height={424} fill="#020304" />
        <path d={`M 80 576 L ${-80 + door * 3.4} ${584 + door} L ${-80 + door * 3.4} ${996 + door * 0.8} L 80 1000 Z`} fill="#3a271b" stroke="#1a100a" strokeWidth={4} />
        <circle cx={-56 + door * 3.4} cy={800} r={7} fill="#8a7440" />
      </g>
      {/* टेढ़ी तस्वीर */}
      <g transform="translate(180, 560) rotate(-7)">
        <rect x={-66} y={-84} width={132} height={168} fill="#3c2b1c" />
        <rect x={-54} y={-72} width={108} height={144} fill="#57584a" />
        <circle cx={0} cy={-18} r={24} fill="#22241e" />
        <path d="M -42 72 Q -36 14 0 14 Q 36 14 42 72 Z" fill="#22241e" />
        <path d="M -54 -40 L 10 -72 M -54 10 L 54 -56" stroke="#8d9080" strokeWidth={1.5} opacity={0.6} />
      </g>
      {/* चारपाई */}
      <g transform="translate(180, 960)">
        <rect x={-140} y={-24} width={280} height={18} rx={6} fill="#3f2b1d" />
        {[-132, 116].map((x) => <rect key={x} x={x} y={-44} width={16} height={104} rx={5} fill="#33221a" />)}
        <path d="M -130 -26 Q -60 -52 20 -30 Q 80 -40 124 -26 Z" fill="#59605a" />
      </g>
      {/* बल्ब */}
      <g transform={`translate(360, 0) rotate(${swing})`}>
        <line x1={0} y1={0} x2={0} y2={300} stroke="#0a0c0c" strokeWidth={4} />
        <circle cy={330} r={430} fill="url(#bulbGlow)" opacity={on} />
        <rect x={-9} y={294} width={18} height={18} fill="#3b3b36" />
        <circle cy={328} r={19} fill="#ffe7a8" opacity={0.25 + on * 0.75} />
      </g>
      <rect width={W} height={H} fill="#000" opacity={(1 - on) * 0.6} />
      {/* जाले */}
      <path d="M 0 0 L 150 0 M 0 0 L 120 90 M 0 0 L 0 150 M 60 0 Q 56 40 46 34 Q 30 60 0 62 M 116 0 Q 108 76 90 68 Q 60 110 0 118" stroke="#77827d" strokeWidth={1.6} fill="none" opacity={0.6} />
    </g>
  );
};

export const HORROR_BACKGROUNDS: Record<HorrorBackgroundId, {component: React.FC; name: string; particles: Particles}> = {
  haunted_haveli: {component: HauntedHaveli, name: 'भूतिया हवेली', particles: 'fog'},
  shamshan: {component: Shamshan, name: 'श्मशान', particles: 'ash'},
  lonely_road: {component: LonelyRoad, name: 'अकेली सड़क', particles: 'fog'},
  old_room: {component: OldRoom, name: 'पुराना कमरा', particles: 'none'},
};
