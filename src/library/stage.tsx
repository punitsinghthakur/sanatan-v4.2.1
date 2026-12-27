import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BackgroundId, Camera, Particles} from '../types';
import {BACKGROUNDS, Background, backgroundInfo} from './backgrounds';
import {HorrorParticleLayer, isHorrorParticles} from './horror/effects';
import {HORROR_BACKGROUNDS} from './horror/backgrounds';
import {useIsHorror} from '../themeContext';

// ============================================================
//  मंच = बैकग्राउंड + कण (particles) + पात्र, एक कैमरे के अंदर।
//  सब 720×1280 इकाइयों के SVG में बनता है।
// ============================================================

const W = 720;
const H = 1280;

// कैमरा (Ken Burns): धीमा ज़ूम या पैन
export const useCameraTransform = (camera: Camera = 'slowZoomIn') => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  switch (camera) {
    case 'static':
      return 'none';
    case 'slowZoomOut':
      return `scale(${1.12 - 0.12 * t})`;
    case 'panLeft':
      return `scale(1.1) translateX(${30 - 60 * t}px)`;
    case 'panRight':
      return `scale(1.1) translateX(${-30 + 60 * t}px)`;
    case 'slowPushIn':
      return `scale(${1 + 0.24 * t})`;
    case 'shake':
      return `scale(1.08) translate(${Math.sin(frame * 1.9) * 5}px, ${Math.cos(frame * 2.3) * 5}px)`;
    case 'dutchTilt':
      return `scale(${1.2 + 0.06 * t}) rotate(${-4 - 2 * t}deg)`;
    case 'slowZoomIn':
    default:
      return `scale(${1 + 0.1 * t})`;
  }
};

// वातावरण के कण
export const ParticleLayer: React.FC<{kind: Particles}> = ({kind}) => {
  const frame = useCurrentFrame();
  const rnd = (i: number, k: number) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  switch (kind) {
    case 'snow':
      return (
        <g>
          {Array.from({length: 46}, (_, i) => {
            const speed = 1.2 + rnd(i, 1) * 1.8;
            const y = ((rnd(i, 2) * H + frame * speed) % (H + 40)) - 20;
            const x = (rnd(i, 3) * W + Math.sin(frame / 25 + i) * 22 + W) % W;
            return <circle key={i} cx={x} cy={y} r={2 + rnd(i, 4) * 4} fill="#ffffff" opacity={0.85} />;
          })}
        </g>
      );
    case 'golden_dust':
      return (
        <g>
          {Array.from({length: 42}, (_, i) => {
            const y = H - ((rnd(i, 2) * H + frame * (0.4 + rnd(i, 1) * 0.6)) % H);
            const x = rnd(i, 3) * W + Math.sin(frame / 30 + i) * 14;
            return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i, 4) * 2.5} fill="#ffe082" opacity={0.3 + 0.6 * Math.abs(Math.sin(frame / 12 + i))} />;
          })}
        </g>
      );
    case 'sparks':
      return (
        <g>
          {Array.from({length: 32}, (_, i) => {
            const speed = 3 + rnd(i, 1) * 4;
            const y = H - ((rnd(i, 2) * H + frame * speed) % H);
            const x = rnd(i, 3) * W + Math.sin(frame / 8 + i) * 10;
            const o = 0.4 + 0.6 * Math.abs(Math.sin(frame / 3 + i));
            return (
              <g key={i} opacity={o}>
                <line x1={x} y1={y} x2={x - 2} y2={y + 12} stroke="#ff9100" strokeWidth={2} />
                <circle cx={x} cy={y} r={2.5} fill="#ffd54f" />
              </g>
            );
          })}
        </g>
      );
    case 'falling_leaves':
      return (
        <g>
          {Array.from({length: 14}, (_, i) => {
            const speed = 1.4 + rnd(i, 1) * 1.4;
            const y = ((rnd(i, 2) * H + frame * speed) % (H + 60)) - 30;
            const x = (rnd(i, 3) * W + Math.sin(frame / 20 + i) * 40 + W) % W;
            const c = ['#ef6c00', '#fbc02d', '#7cb342', '#d84315'][i % 4];
            return (
              <g key={i} transform={`translate(${x}, ${y}) rotate(${frame * (2 + rnd(i, 5) * 3) + i * 40})`}>
                <ellipse rx={7} ry={14} fill={c} />
                <line x1={0} y1={-12} x2={0} y2={12} stroke="#00000033" strokeWidth={1.5} />
              </g>
            );
          })}
        </g>
      );
    case 'incense_smoke':
      return (
        <g>
          <defs>
            <radialGradient id="smokePuff">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
            </radialGradient>
          </defs>
          {Array.from({length: 12}, (_, i) => {
            const t = (frame / 140 + rnd(i, 1)) % 1;
            const baseX = i % 2 ? 80 + rnd(i, 2) * 120 : 520 + rnd(i, 2) * 120;
            const x = baseX + Math.sin(t * 6 + i) * 50;
            const y = 1150 - t * 900;
            return <circle key={i} cx={x} cy={y} r={50 + t * 120} fill="url(#smokePuff)" opacity={0.6 * Math.sin(t * Math.PI)} />;
          })}
        </g>
      );
    case 'divine_rays':
      return (
        <g>
          <defs>
            <linearGradient id="rayGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff8e1" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#fff8e1" stopOpacity={0} />
            </linearGradient>
          </defs>
          {Array.from({length: 7}, (_, i) => {
            const a = -30 + i * 10 + Math.sin(frame / 40 + i) * 3;
            const o = 0.35 + 0.35 * Math.sin(frame / 25 + i * 1.3);
            return <polygon key={i} points="-14,0 14,0 120,1300 -120,1300" fill="url(#rayGrad)" opacity={o} transform={`translate(360, -60) rotate(${a})`} />;
          })}
        </g>
      );
    default:
      return null;
  }
};

export const Stage: React.FC<{background: BackgroundId; camera?: Camera; particles?: Particles; children?: React.ReactNode; extraTransform?: string}> = ({
  background,
  camera,
  particles,
  children,
  extraTransform = '',
}) => {
  const cam = useCameraTransform(camera);
  const p = particles ?? backgroundInfo(background)?.particles ?? 'none';
  const horror = useIsHorror();
  // सनातन वाले बैकग्राउंड हॉरर में आएँ तो रात जैसे दिखें (फ़ोटो को नहीं छेड़ते)
  const night = horror && background in BACKGROUNDS && !(background in HORROR_BACKGROUNDS);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <g style={{transform: `${cam === 'none' ? '' : cam} ${extraTransform}`, transformOrigin: '360px 700px'}}>
        <Background id={background} />
        {night && <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#2c4460" style={{mixBlendMode: 'multiply'}} />}
        <ParticleLayer kind={p} />
        {children}
        {isHorrorParticles(p) && <HorrorParticleLayer kind={p} />}
      </g>
    </svg>
  );
};
