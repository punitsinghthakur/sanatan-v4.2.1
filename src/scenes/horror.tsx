import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterView, useCharLookup} from '../library/characters';
import {Dim} from '../library/overlays';
import {Stage} from '../library/stage';
import {FONT, HEADING_FONT} from '../theme';
import {ChannelCtx} from '../themeContext';
import type {ResolvedScene} from '../types';

// ============================================================
//  हॉरर चैनल के सीन: hook और outro का हॉरर रूप, और नए
//  narration, text_card, jump_scare, cliffhanger
// ============================================================

type S<T extends ResolvedScene['type']> = Extract<ResolvedScene, {type: T}>;
const FEET = 1100;
const RED = '#e0202b';
const BONE = '#ece6d6';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const talkOf = (frame: number, s: ResolvedScene, speaking?: boolean) =>
  !speaking || frame >= s.voiceFrames ? 0 : s.envelope ? s.envelope[frame] ?? 0 : Math.abs(Math.sin(frame * 0.85));

// RGB फटा हुआ टेक्स्ट
const glitchShadow = (frame: number, strong: boolean) => {
  const d = strong ? 9 : frame % 41 < 4 ? 6 : 1.5;
  return `${-d}px 0 0 rgba(255,0,50,0.85), ${d}px 0 0 rgba(0,220,255,0.6), 0 6px 18px rgba(0,0,0,0.9)`;
};

export const HorrorHook: React.FC<{s: S<'hook'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 12], [1.5, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const dark = interpolate(frame, [0, 3, 5, 7, 12], [1, 0.2, 0.9, 0.1, 0], clamp);
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowPushIn'} particles={s.particles} extraTransform={`scale(${zoom})`}>
        {c && <CharacterView character={c} x={360} y={FEET + 20} scale={look.fit(c.id, 0.95, 300)} talk={talkOf(frame, s, c.speaking)} />}
      </Stage>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.75), transparent 58%)'}} />
      <div style={{position: 'absolute', top: 160, left: 34, right: 34, textAlign: 'center'}}>
        {s.text.map((line, li) => {
          const t = frame - 5 - li * 7;
          return (
            <div key={li} style={{fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.32, color: BONE, textShadow: glitchShadow(frame + li * 9, t < 6), opacity: t < 0 ? 0 : 1, transform: `translateX(${t < 6 ? Math.sin(t * 5) * 14 : 0}px)`}}>
              {line.split(' ').map((w, wi) => {
                const hl = !!s.highlight && w.replace(/[?!।,]/g, '').includes(s.highlight);
                return (
                  <span key={wi} style={{display: 'inline-block', margin: '0 8px', color: hl ? RED : undefined, transform: hl ? `translate(${Math.sin(frame * 2.1) * 2}px, ${Math.cos(frame * 2.7) * 2}px) scale(1.1)` : undefined}}>
                    {w}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <Dim amount={dark} />
    </AbsoluteFill>
  );
};

// सिर्फ़ माहौल + आवाज़ + सबटाइटल। पात्र वैकल्पिक; चेहरा सबटाइटल से ऊपर रहे
export const NarrationScene: React.FC<{s: S<'narration'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const c = s.character;
  return (
    <Stage background={s.background} camera={s.camera ?? 'slowPushIn'} particles={s.particles}>
      {c && (
        <g opacity={interpolate(frame, [4, 24], [0, 1], clamp)}>
          <CharacterView character={c} x={360} y={1190} scale={look.fit(c.id, 1.15, 330)} talk={talkOf(frame, s, c.speaking)} />
        </g>
      )}
    </Stage>
  );
};

// तारीख़ / जगह / "काल्पनिक कहानी" — टाइपराइटर
export const TextCardScene: React.FC<{s: S<'text_card'>}> = ({s}) => {
  const frame = useCurrentFrame();
  const total = s.lines.join('').length;
  const shown = Math.floor(interpolate(frame, [6, 7 + Math.min(total * 1.3, s.frames * 0.5)], [0, total], clamp));
  let used = 0;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'static'} particles={s.particles} />
      <Dim amount={0.72} />
      <div style={{position: 'absolute', top: 430, left: 60, right: 60, textAlign: 'center', fontFamily: HEADING_FONT, fontSize: 56, lineHeight: 1.5, color: BONE, textShadow: '0 0 18px rgba(0,0,0,0.9)'}}>
        {s.lines.map((l, i) => {
          // मात्रा अक्षर से अलग न हो, इसलिए पूरे अक्षर (grapheme) में काटना
          const graphemes = [...new Intl.Segmenter('hi', {granularity: 'grapheme'}).segment(l)];
          const n = shown - used;
          used += l.length;
          const text = graphemes.filter((g) => g.index + g.segment.length <= n).map((g) => g.segment).join('');
          const last = n > 0 && (n < l.length || i === s.lines.length - 1);
          return (
            <div key={i} style={{minHeight: 84, color: i === 0 ? undefined : '#a9b7ba', fontSize: i === 0 ? 60 : 44}}>
              {text}
              {last && <span style={{color: RED, opacity: frame % 16 < 9 ? 1 : 0}}>▍</span>}
            </div>
          );
        })}
        <div style={{margin: '18px auto 0', height: 3, width: interpolate(frame, [0, 40], [0, 260], clamp), background: RED}} />
      </div>
    </AbsoluteFill>
  );
};

// अचानक डरावना चेहरा। चमक एक ही बार — बार-बार की तेज़ चमक से मिर्गी वालों को ख़तरा होता है
export const JumpScareScene: React.FC<{s: S<'jump_scare'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const c = {...s.character, mood: s.character.mood ?? ('evil' as const)};
  const zoom = interpolate(frame, [0, 4, 36], [0.7, 2.7, 3.2], clamp);
  const shake = interpolate(frame, [2, 30], [20, 3], clamp);
  const fit = look.fit(c.id, 1.05, 200);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${Math.sin(frame * 2.9) * shake}px, ${Math.cos(frame * 3.7) * shake}px)`}}>
        <Stage background={s.background} camera="static" particles="none" />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(120,0,8,0.5), rgba(0,0,0,0.93) 70%)'}} />
        <svg width={720} height={1280} style={{position: 'absolute', inset: 0}}>
          {/* सिर (0,-335) स्क्रीन के बीच आए */}
          <CharacterView character={c} x={360} y={590 + 335 * fit * zoom} scale={fit * zoom} talk={frame < 4 ? 0 : 0.9} speaking />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(frame, [0, 1, 6], [0.85, 0.85, 0], clamp)}} />
    </AbsoluteFill>
  );
};

export const CliffhangerScene: React.FC<{s: S<'cliffhanger'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const badge = spring({frame: frame - 22, fps, config: {damping: 11}});
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'dutchTilt'} particles={s.particles}>
        {c && <CharacterView character={c} x={360} y={FEET} scale={look.fit(c.id, 0.85, 260)} />}
      </Stage>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.82) 20%, rgba(0,0,0,0.15) 62%)'}} />
      <div style={{position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center'}}>
        {s.lines.map((l, i) => (
          <div key={i} style={{fontFamily: HEADING_FONT, fontSize: 72, lineHeight: 1.3, color: BONE, textShadow: glitchShadow(frame + i * 13, false), opacity: interpolate(frame, [4 + i * 9, 14 + i * 9], [0, 1], clamp)}}>{l}</div>
        ))}
        <div style={{display: 'inline-block', marginTop: 28, background: RED, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 36, padding: '10px 32px 14px', borderRadius: 10, transform: `scale(${badge})`}}>
          {s.cta ?? 'अगले भाग के लिए फ़ॉलो करें'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HorrorOutro: React.FC<{s: S<'outro_cta'>}> = ({s}) => {
  const channel = React.useContext(ChannelCtx);
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = (d: number) => spring({frame: frame - d, fps, config: {damping: 12}});
  const lid = interpolate(frame % 90, [0, 4, 8], [0.1, 0.1, 1], clamp);
  const gaze = Math.sin(frame / 18) * 15;
  const cta = s.cta ?? 'कमेंट में बताइए, आपके साथ ऐसा हुआ है?';
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowPushIn'} particles={s.particles}>
        {c && <CharacterView character={c} x={360} y={FEET + 20} scale={look.fit(c.id, 0.72, 210)} />}
      </Stage>
      <Dim amount={0.5} />
      <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {/* लोगो: अँधेरे में खुलती आँख */}
        <svg width={210} height={140} viewBox="-105 -70 210 140" style={{transform: `scale(${pop(0)})`, filter: 'drop-shadow(0 0 22px rgba(224,32,43,0.8))'}}>
          <path d={`M -96 0 Q 0 ${-88 * lid} 96 0 Q 0 ${88 * lid} -96 0 Z`} fill={BONE} stroke="#120305" strokeWidth={6} />
          <g transform={`translate(${gaze}, 0) scale(1, ${lid})`}>
            <circle r={32} fill={RED} />
            <ellipse rx={8} ry={27} fill="#0a0203" />
            <circle cx={-10} cy={-12} r={5} fill="#fff" opacity={0.8} />
          </g>
        </svg>
        <div style={{fontFamily: HEADING_FONT, fontSize: Math.min(92, 1050 / Math.max(8, (s.channelName ?? channel.name ?? '').length)), color: BONE, textShadow: glitchShadow(frame, false), marginTop: 14, transform: `scale(${pop(8)})`, whiteSpace: 'nowrap'}}>{s.channelName ?? channel.name}</div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#a9b7ba', opacity: pop(8)}}>{s.handle ?? channel.handle}</div>
        <div style={{marginTop: 24, background: RED, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 36, padding: '12px 38px 16px', borderRadius: 40, transform: `scale(${pop(20) * (1 + Math.sin(frame / 6) * 0.03)})`}}>{frame > 60 ? '✓ Following' : '+ Follow'}</div>
        <div style={{marginTop: 28, maxWidth: 540, background: 'rgba(8,12,16,0.88)', border: `2px solid ${RED}`, borderRadius: 18, padding: '14px 26px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 33, lineHeight: 1.4, color: BONE, textAlign: 'center', opacity: interpolate(frame, [30, 42], [0, 1], clamp)}}>{cta}</div>
      </div>
    </AbsoluteFill>
  );
};
