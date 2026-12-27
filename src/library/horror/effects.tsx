import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {TransitionPresentationComponentProps} from '@remotion/transitions';

// ============================================================
//  हॉरर: कण (fog, rain, lightning, ash), transitions और पूरे वीडियो का रंग
// ============================================================

const W = 720;
const H = 1280;
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type HorrorParticles = 'fog' | 'rain' | 'lightning' | 'ash';
export const isHorrorParticles = (k: string): k is HorrorParticles => ['fog', 'rain', 'lightning', 'ash'].includes(k);

// पात्रों के आगे बनते हैं (Stage इन्हें children के बाद रखता है)
export const HorrorParticleLayer: React.FC<{kind: HorrorParticles}> = ({kind}) => {
  const frame = useCurrentFrame();
  if (kind === 'fog')
    return (
      <g>
        <defs>
          <radialGradient id="fogPuff">
            <stop offset="0%" stopColor="#b9ccd2" stopOpacity={0.42} />
            <stop offset="100%" stopColor="#b9ccd2" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({length: 12}, (_, i) => {
          const span = W + 700;
          const dir = i % 2 ? 1 : -1;
          const x = (((((i / 12) * span + rnd(i, 1) * 110 + dir * frame * (0.7 + rnd(i, 2))) % span) + span) % span) - 350;
          return <ellipse key={i} cx={x} cy={930 + rnd(i, 3) * 300 + Math.sin(frame / 40 + i) * 14} rx={250 + rnd(i, 4) * 130} ry={70 + rnd(i, 5) * 60} fill="url(#fogPuff)" />;
        })}
      </g>
    );
  if (kind === 'ash')
    return (
      <g>
        {Array.from({length: 44}, (_, i) => {
          const y = H - ((rnd(i, 2) * H + frame * (0.8 + rnd(i, 1) * 1.3)) % (H + 30));
          const x = rnd(i, 3) * W + Math.sin(frame / 24 + i) * 26;
          const ember = i % 4 === 0;
          return <circle key={i} cx={x} cy={y} r={1.6 + rnd(i, 4) * 2.4} fill={ember ? '#ff7a2a' : '#a7a9ac'} opacity={ember ? 0.5 + 0.5 * Math.sin(frame / 5 + i) ** 2 : 0.5} />;
        })}
      </g>
    );
  // rain और lightning, दोनों में बारिश; lightning में बीच-बीच में चमक
  const f = frame % 80;
  const flash = kind === 'lightning' ? interpolate(f, [18, 20, 23, 25, 36], [0, 0.6, 0.08, 0.42, 0], clamp) : 0;
  return (
    <g>
      {flash > 0.01 && <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#cfe0ff" opacity={flash} />}
      {flash > 0.3 && <path d="M 470 -20 L 430 150 L 476 160 L 400 340 L 440 350 L 372 520" stroke="#f4f8ff" strokeWidth={7} fill="none" strokeLinejoin="round" />}
      {Array.from({length: 70}, (_, i) => {
        const y = ((rnd(i, 2) * H + frame * (26 + rnd(i, 1) * 14)) % (H + 80)) - 60;
        const x = ((rnd(i, 3) * (W + 200) - y * 0.12 + W) % (W + 100)) - 20;
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 48} stroke="#a9c1d6" strokeWidth={1.8} opacity={0.38} />;
      })}
    </g>
  );
};

// ---------- transitions ----------
// ध्यान: children में सीन की आवाज़ भी है, इसलिए उसे कभी दो बार नहीं बनाना
type P = TransitionPresentationComponentProps<Record<string, never>>;

export const Glitch: React.FC<P> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  const step = Math.floor(p * 14);
  const live = p > 0.02 && p < 0.98;
  const k = live ? Math.sin(p * Math.PI) : 0;
  const show = entering ? (p >= 0.5 || (step % 4 === 2 && live) ? 1 : 0) : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: show, transform: `translateX(${(rnd(step, 1) - 0.5) * 90 * k}px) skewX(${(rnd(step, 2) - 0.5) * 8 * k}deg)`}}>{children}</AbsoluteFill>
      {entering && live && (
        <>
          <AbsoluteFill style={{background: 'rgba(255,0,60,0.35)', mixBlendMode: 'screen', transform: `translateX(${-60 * k + rnd(step, 3) * 40}px)`, clipPath: `inset(${rnd(step, 4) * 60}% 0 ${rnd(step, 5) * 30}% 0)`}} />
          <AbsoluteFill style={{background: 'rgba(0,230,255,0.3)', mixBlendMode: 'screen', transform: `translateX(${60 * k - rnd(step, 6) * 40}px)`, clipPath: `inset(${rnd(step, 7) * 40}% 0 ${rnd(step, 8) * 55}% 0)`}} />
          {Array.from({length: 7}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: `${rnd(step + i, 9) * 50 - 10}%`, top: `${rnd(step * 3 + i, 10) * 100}%`, width: `${20 + rnd(step + i, 11) * 70}%`, height: 5 + rnd(step + i, 12) * 34, background: ['#05070c', '#c9f4ff', '#ff2448'][i % 3], opacity: 0.75 * k}} />
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

// बत्ती जाने जैसा: बुझी, एक बार टिमटिमाई, फिर नया सीन
export const BlackoutFlicker: React.FC<P> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  const dark = interpolate(p, [0, 0.12, 0.2, 0.3, 0.42, 0.7, 0.76, 0.84, 1], [0, 1, 0.3, 1, 1, 1, 0.35, 0.8, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: entering && p < 0.5 ? 0 : 1}}>{children}</AbsoluteFill>
      {entering && <AbsoluteFill style={{background: '#000', opacity: dark}} />}
    </AbsoluteFill>
  );
};

export const FogFade: React.FC<P> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: entering ? interpolate(p, [0.3, 0.7], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>
      {entering && (
        <AbsoluteFill
          style={{
            opacity: interpolate(p, [0, 0.5, 1], [0, 0.95, 0]),
            background: 'radial-gradient(ellipse at 25% 65%, rgba(96,116,124,0.95), transparent 60%), radial-gradient(ellipse at 78% 38%, rgba(70,88,98,0.95), transparent 60%), rgba(28,40,48,0.75)',
            transform: `scale(1.3) translateX(${(p - 0.5) * 120}px)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ---------- पूरे वीडियो पर: अँधेरे किनारे + फ़िल्म जैसा दाना ----------
// दाना जान-बूझकर हल्का, मोटा और हर 6 फ़्रेम में बदलने वाला है। बारीक दाना हर 2 फ़्रेम में
// बदले तो MP4 लगभग 10 गुना बड़ी और रेंडर धीमा हो जाता है
export const HorrorGrade: React.FC = () => {
  const frame = useCurrentFrame();
  const g = Math.floor(frame / 6);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 46%, transparent 45%, rgba(0,3,8,0.78) 100%)', opacity: 0.93 + 0.07 * Math.sin(frame / 11)}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('textures/grain.png')})`, backgroundSize: '640px 640px', opacity: 0.4, backgroundPosition: `${Math.floor(rnd(g, 1) * 640)}px ${Math.floor(rnd(g, 2) * 640)}px`}} />
    </AbsoluteFill>
  );
};
