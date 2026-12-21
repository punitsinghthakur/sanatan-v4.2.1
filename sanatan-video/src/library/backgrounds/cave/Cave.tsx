import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from './theme';

// चट्टान की परतें + ऊपर ज़मीन/पेड़ (वैकल्पिक) + गुफा का खोखला हिस्सा
export const CaveBackdrop: React.FC<{chamber: string; surface?: boolean}> = ({chamber, surface}) => {
  const width = 720;
  const height = 1280;
  return (
    <>
      <rect width={width} height={height} fill={COLORS.rock} />
      <path d={`M 0 820 Q 360 770 ${width} 840 L ${width} ${height} L 0 ${height} Z`} fill={COLORS.rockLight} opacity={0.5} />
      <path d={`M 0 1000 Q 360 940 ${width} 1020 L ${width} ${height} L 0 ${height} Z`} fill={COLORS.rockDark} />
      {surface && (
        <>
          <rect width={width} height={150} fill={COLORS.nightSky} />
          {Array.from({length: 9}, (_, i) => (
            <g key={i}>
              <rect x={i * 90 + 38} y={95} width={10} height={50} fill="#163d28" />
              <circle cx={i * 90 + 43} cy={85} r={36} fill={COLORS.tree} />
            </g>
          ))}
          <rect y={145} width={width} height={10} fill="#2b5d2e" />
          <path d={`M 0 155 Q 360 200 ${width} 160 L ${width} 240 Q 360 280 0 240 Z`} fill={COLORS.rockLight} opacity={0.6} />
        </>
      )}
      <path d={chamber} fill={COLORS.cave} stroke="#000" strokeWidth={6} />
    </>
  );
};

// हिलता हुआ पानी
export const Water: React.FC<{y: number; x0?: number; x1?: number; depth?: number; opacity?: number}> = ({
  y,
  x0 = -20,
  x1 = 760,
  depth = 220,
  opacity = 0.82,
}) => {
  const frame = useCurrentFrame();
  const steps = 14;
  const pts = Array.from({length: steps + 1}, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / steps;
    return `L ${x} ${y + Math.sin(frame / 8 + i) * 4}`;
  }).join(' ');
  return (
    <g opacity={opacity}>
      <path d={`M ${x0} ${y} ${pts} L ${x1} ${y + depth} Q ${(x0 + x1) / 2} ${y + depth + 40} ${x0} ${y + depth} Z`} fill={COLORS.waterDeep} />
      <rect x={x0} y={y - 3} width={x1 - x0} height={8} fill={COLORS.water} />
    </g>
  );
};

// हेलमेट की रोशनी: चमक का घेरा + किरण
export const Beam: React.FC<{x: number; y: number; length: number; spread: number; open: number; angle?: number}> = ({
  x,
  y,
  length,
  spread,
  open,
  angle = 0,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
    <defs>
      <radialGradient id="lampGlow">
        <stop offset="0%" stopColor="#ff9a2a" stopOpacity={0.55} />
        <stop offset="100%" stopColor="#ff9a2a" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="beamFill" x1="0" x2="1">
        <stop offset="0%" stopColor="rgba(255,196,40,0.6)" />
        <stop offset="100%" stopColor="rgba(255,196,40,0.05)" />
      </linearGradient>
    </defs>
    <circle r={spread * 1.6} fill="url(#lampGlow)" />
    <polygon points={`0,0 ${length * open},${-spread * open} ${length * open},${spread * open}`} fill="url(#beamFill)" />
  </g>
);
