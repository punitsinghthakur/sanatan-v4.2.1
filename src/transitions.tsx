import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import type {Transition} from './types';
import {BlackoutFlicker, FogFade, Glitch} from './library/horror/effects';

// ============================================================
//  सीन बदलने के तरीके: golden_flash, smoke_fade, light_wipe, cut
//  (cut में कोई transition नहीं, सीधा अगला सीन)
// ============================================================

type P = Record<string, never>;

// सुनहरी चमक: बीच में सुनहरा-सफ़ेद फ़्लैश, उसके पीछे सीन बदलता है
const GoldenFlash: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  const opacity = entering ? interpolate(p, [0.4, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const flash = interpolate(p, [0, 0.5, 1], [0, 1, 0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>
      {entering && (
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #fffbe6 0%, #ffd54f 45%, rgba(255,160,0,0.6) 100%)', opacity: flash}} />
      )}
    </AbsoluteFill>
  );
};

// धुएँ जैसा fade: पुराना सीन धुँधला होकर ग़ायब, बीच में धुआँ
const SmokeFade: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  // (CSS blur भारी होता है और कुछ मशीनों पर रेंडर बिगाड़ता है, इसलिए सिर्फ़ opacity + धुआँ)
  const opacity = entering ? interpolate(p, [0.25, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const smoke = interpolate(p, [0, 0.5, 1], [0, 0.85, 0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>
      {entering && (
        <AbsoluteFill
          style={{
            opacity: smoke,
            background:
              'radial-gradient(ellipse at 30% 60%, rgba(230,230,235,0.95), transparent 55%), radial-gradient(ellipse at 70% 40%, rgba(210,210,220,0.9), transparent 55%), radial-gradient(ellipse at 50% 85%, rgba(240,240,240,0.85), transparent 60%)',
            transform: `scale(${1 + p * 0.3}) translateY(${-p * 80}px)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// रोशनी की पट्टी के साथ बाएँ से दाएँ wipe
const LightWipe: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress: p}) => {
  const entering = presentationDirection === 'entering';
  if (!entering) return <AbsoluteFill>{children}</AbsoluteFill>;
  const edge = p * 120 - 10; // %
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `polygon(0 0, ${edge + 10}% 0, ${edge - 10}% 100%, 0 100%)`}}>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(100deg, transparent ${edge - 8}%, rgba(255,248,225,0.95) ${edge}%, transparent ${edge + 8}%)`,
          opacity: interpolate(p, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
        }}
      />
    </AbsoluteFill>
  );
};

const make = (component: React.FC<TransitionPresentationComponentProps<P>>): TransitionPresentation<P> => ({component, props: {} as P});

export const presentationFor = (t: Transition): TransitionPresentation<P> | null => {
  switch (t) {
    case 'golden_flash':
      return make(GoldenFlash);
    case 'smoke_fade':
      return make(SmokeFade);
    case 'light_wipe':
      return make(LightWipe);
    case 'glitch':
      return make(Glitch);
    case 'blackout_flicker':
      return make(BlackoutFlicker);
    case 'fog_fade':
      return make(FogFade);
    default:
      return null;
  }
};
