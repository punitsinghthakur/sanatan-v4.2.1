import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterView, useCharLookup} from '../library/characters';
import {Stage} from '../library/stage';
import {Dim, DosDontsCard, MistakeCard, NamePlate, PopText, ShlokaCard, SpeechBubble} from '../library/overlays';
import {FONT, HEADING_FONT, PALETTE} from '../theme';
import type {ResolvedScene} from '../types';

// ============================================================
//  9 सीन टेम्पलेट। हर टेम्पलेट को पूरा ResolvedScene मिलता है।
//  नया टेम्पलेट: यहाँ कंपोनेंट बनाएँ → SceneView के switch में जोड़ें
//  → types.ts के Scene और catalog.json में जोड़ें।
// ============================================================

type S<T extends ResolvedScene['type']> = Extract<ResolvedScene, {type: T}>;

const FEET = 1100; // पात्र के पैर कहाँ हों

// होंठ: आवाज़ की तीव्रता (envelope) से, वरना बोलने का अंदाज़न टॉगल
const talkAt = (frame: number, envelope: number[] | undefined, speaking: boolean, voiceFrames: number) => {
  if (!speaking || frame < 0 || frame >= voiceFrames) return 0;
  if (envelope) return envelope[frame] ?? 0;
  const flap = Math.abs(Math.sin(frame * 0.85)) * (Math.sin(frame * 0.23) > -0.5 ? 1 : 0.15);
  return flap;
};

const useRise = (delay = 0, damping = 13) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.8}});
};

// ---------- 1. title ----------
const TitleScene: React.FC<{s: S<'title'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const rise = useRise(4);
  const burst = interpolate(frame, [0, 4, 18], [0, 0.9, 0], {extrapolateRight: 'clamp'});
  const shine = interpolate(frame, [18, 50], [-30, 130], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles}>
        {c && (
          <g transform={`translate(0, ${(1 - rise) * 520})`}>
            <CharacterView character={c} x={360} y={FEET} scale={look.fit(c.id, 1.05, 320)} talk={talkAt(frame, s.envelope, !!c.speaking, s.voiceFrames)} />
          </g>
        )}
      </Stage>
      {!c && <Dim amount={0.18} />}
      <div style={{position: 'absolute', top: c ? 140 : 420, left: 0, right: 0}}>
        <PopText lines={s.title} top={0} size={c ? 88 : 100} start={8} />
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: s.title.length * 112, overflow: 'hidden', mixBlendMode: 'overlay', pointerEvents: 'none'}}>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: 70, background: 'rgba(255,255,255,0.8)', transform: 'skewX(-20deg)'}} />
        </div>
        {s.subtitle && (
          <div style={{position: 'absolute', top: s.title.length * 112 + 8, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,0.6)', opacity: interpolate(frame, [22, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            {s.subtitle}
          </div>
        )}
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #fffbe6, rgba(255,213,79,0.6) 50%, transparent 75%)', opacity: burst}} />
    </AbsoluteFill>
  );
};

// ---------- 2. single_character ----------
const SingleCharacterScene: React.FC<{s: S<'single_character'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const rise = useRise(2);
  const c = s.character;
  const name = s.nameplate ?? look.name(c);
  // Opt-in story motion: keep the default static staging untouched.
  const progress = Math.min(1, Math.max(0, (frame - 24) / Math.max(1, s.frames - 25)));
  const arc = Math.sin(Math.PI * progress);
  const moving = s.motion === 'leap' || s.motion === 'flight';
  const x = moving ? 210 + 270 * progress : 360;
  const y = s.motion === 'leap' ? FEET - 300 * arc - 100 * progress : s.motion === 'flight' ? FEET - 165 - 100 * arc : FEET;
  const tilt = moving ? -8 * arc : 0;
  // Whole-character size change (not a claim of articulated shape/mouth animation).
  const sizeProgress = Math.min(1, Math.max(0, (progress - .16) / .55));
  const easeSize = sizeProgress * sizeProgress * (3 - 2 * sizeProgress);
  const factor = s.motion === 'grow' ? .40 + .60 * easeSize : s.motion === 'shrink' ? 1 - .78 * easeSize : 1;
  const poseY = s.motion === 'shrink' ? y - 170 * easeSize : y;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles}>
        <g opacity={Math.min(1, rise * 1.5)} transform={`translate(360, ${FEET}) scale(${0.85 + 0.15 * rise}) translate(-360, ${-FEET})`}>
          <g transform={`rotate(${tilt}, ${x}, ${y - 170})`}>
            <CharacterView character={c} x={x} y={poseY} scale={look.fit(c.id, moving ? .82 : 1.12, moving ? 230 : 330) * factor} talk={talkAt(frame, s.envelope, !!c.speaking, s.voiceFrames)} speaking={!!c.speaking} />
          </g>
        </g>
      </Stage>
      {name && <NamePlate text={name} top={140} start={8} />}
      {s.caption && s.caption.length > 0 && <PopText lines={s.caption} top={name ? 250 : 150} size={58} start={16} font={HEADING_FONT} />}
    </AbsoluteFill>
  );
};

// ---------- 3. dialogue (जो बोल रहा है वो उभरा, दूसरा धुँधला) ----------
const DialogueScene: React.FC<{s: S<'dialogue'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const enter = useRise(0);
  const lines = s.resolvedLines ?? [];
  let idx = 0;
  lines.forEach((l, i) => {
    if (frame >= l.startFrame) idx = i;
  });
  const line = lines[idx];
  const prev = lines[idx - 1];
  // धुँधलापन धीरे-धीरे बदले
  const blend = line ? interpolate(frame - line.startFrame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const target = (side: 'left' | 'right', l?: typeof line) => (l ? (l.speaker === side ? 0 : 1) : 0);
  const dimOf = (side: 'left' | 'right') => (prev ? target(side, prev) * (1 - blend) + target(side, line) * blend : target(side, line) * blend);
  const talkOf = (side: 'left' | 'right') =>
    line && line.speaker === side ? talkAt(frame - line.startFrame, line.envelope, true, line.endFrame - line.startFrame) : 0;
  const moodOf = (side: 'left' | 'right') => (line && line.speaker === side && line.mood ? line.mood : undefined);
  const L = {...s.left, mood: moodOf('left') ?? s.left.mood};
  const R = {...s.right, mood: moodOf('right') ?? s.right.mood};
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'static'} particles={s.particles}>
        <g transform={`translate(${(enter - 1) * 400}, 0)`}>
          <CharacterView character={L} x={190} y={FEET} scale={look.fit(L.id, 0.8, 165)} talk={talkOf('left')} dim={dimOf('left')} speaking={line?.speaker === 'left' && frame < (line?.endFrame ?? 0)} />
        </g>
        <g transform={`translate(${(1 - enter) * 400}, 0)`}>
          <CharacterView character={R} x={530} y={FEET} scale={look.fit(R.id, 0.8, 165)} flip talk={talkOf('right')} dim={dimOf('right')} speaking={line?.speaker === 'right' && frame < (line?.endFrame ?? 0)} />
        </g>
      </Stage>
      {line && <SpeechBubble key={idx} words={line.words} text={line.text} top={240} tailX={line.speaker === 'left' ? 150 : 490} start={line.startFrame} />}
      <div style={{position: 'absolute', top: 150, left: 40, right: 40, display: 'flex', justifyContent: 'space-between', fontFamily: HEADING_FONT, fontSize: 32, color: PALETTE.gold}}>
        {(['left', 'right'] as const).map((side) => (
          <span key={side} style={{opacity: 1 - 0.45 * dimOf(side), background: 'rgba(40,10,0,0.7)', padding: '0 18px 4px', borderRadius: 20, border: `2px solid ${PALETTE.gold}`}}>
            {look.name(side === 'left' ? s.left : s.right)}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4. vs_battle ----------
const VsBattleScene: React.FC<{s: S<'vs_battle'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 12}});
  const CLASH = 16;
  const shakeAmt = interpolate(frame - CLASH, [0, 10], [14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (frame >= CLASH ? 1 : 0);
  const shake = `translate(${Math.sin(frame * 2.7) * shakeAmt}px, ${Math.cos(frame * 3.1) * shakeAmt}px)`;
  const glow = interpolate(frame - CLASH, [0, 5, 20], [0, 1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const vs = spring({frame: frame - CLASH, fps, config: {damping: 7}});
  const label = (text: string, side: 'left' | 'right') => (
    <div style={{position: 'absolute', top: 160, [side]: 30, width: 300, textAlign: 'center', fontFamily: HEADING_FONT, fontSize: 44, color: '#fff', textShadow: `0 0 14px ${side === 'left' ? '#2979ff' : '#ff1744'}, 0 4px 0 rgba(0,0,0,0.5)`, opacity: enter}}>
      {text}
    </div>
  );
  return (
    <AbsoluteFill style={{transform: shake}}>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles}>
        <g transform={`translate(${(enter - 1) * 420}, 0)`}>
          <CharacterView character={s.left} x={185} y={FEET} scale={look.fit(s.left.id, 0.82, 170)} />
        </g>
        <g transform={`translate(${(1 - enter) * 420}, 0)`}>
          <CharacterView character={s.right} x={535} y={FEET} scale={look.fit(s.right.id, 0.82, 170)} flip />
        </g>
      </Stage>
      {/* दो रंगों में बँटी स्क्रीन */}
      <AbsoluteFill style={{background: 'linear-gradient(105deg, rgba(41,121,255,0.28) 0%, rgba(41,121,255,0.05) 49%, rgba(255,23,68,0.05) 51%, rgba(255,23,68,0.3) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(105deg, transparent 48.6%, rgba(255,245,200,${0.5 + glow * 0.5}) 50%, transparent 51.4%)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,220,120,0.9), rgba(255,120,0,0.35) 25%, transparent 50%)', opacity: glow}} />
      {label(s.leftLabel ?? look.name(s.left), 'left')}
      {label(s.rightLabel ?? look.name(s.right), 'right')}
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', transform: `scale(${vs}) rotate(-8deg)`}}>
        <span style={{fontFamily: HEADING_FONT, fontSize: 170, color: PALETTE.gold, WebkitTextStroke: '6px #5a1205', textShadow: '0 0 30px rgba(255,140,0,0.9), 0 10px 0 rgba(0,0,0,0.4)'}}>VS</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5. dos_donts ----------
const DosDontsScene: React.FC<{s: S<'dos_donts'>}> = ({s}) => (
  <AbsoluteFill>
    <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles} />
    <Dim amount={0.3} />
    <DosDontsCard title={s.title} dos={s.dos} donts={s.donts} top={150} />
  </AbsoluteFill>
);

// ---------- 6. shloka_card ----------
const ShlokaScene: React.FC<{s: S<'shloka_card'>}> = ({s}) => (
  <AbsoluteFill>
    <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles} />
    <Dim amount={0.35} />
    <ShlokaCard shloka={s.shloka} meaning={s.meaning} source={s.source} top={170} />
  </AbsoluteFill>
);

// ---------- 7. hook (पहले 3 सेकंड: तेज़ ज़ूम, फ़्लैश, बड़ा सवाल) ----------
const HookScene: React.FC<{s: S<'hook'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = interpolate(frame, [0, 10], [1.6, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const flash = interpolate(frame, [0, 2, 9], [0.8, 0.8, 0], {extrapolateRight: 'clamp'});
  const c = s.character;
  const hl = s.highlight;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles} extraTransform={`scale(${zoom})`}>
        {c && <CharacterView character={c} x={360} y={FEET + 40} scale={look.fit(c.id, 1.05, 330)} talk={talkAt(frame, s.envelope, !!c.speaking, s.voiceFrames)} />}
      </Stage>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.55), transparent 55%)'}} />
      <div style={{position: 'absolute', top: 150, left: 34, right: 34, textAlign: 'center'}}>
        {s.text.map((line, li) => {
          const sp = spring({frame: frame - 4 - li * 5, fps, config: {damping: 9, mass: 0.5}});
          return (
            <div key={li} style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.3, color: '#fff', textShadow: '0 6px 0 rgba(0,0,0,0.45)', WebkitTextStroke: '6px rgba(30,8,0,0.85)', paintOrder: 'stroke fill', transform: `scale(${sp})`}}>
              {line.split(' ').map((w, wi) => {
                const isHl = hl && w.replace(/[?!।,]/g, '').includes(hl);
                return (
                  <span key={wi} style={{display: 'inline-block', margin: '0 8px', color: isHl ? PALETTE.saffron : undefined, transform: isHl ? `rotate(${Math.sin(frame / 2.5) * 3}deg) scale(1.12)` : undefined, WebkitTextStroke: isHl ? '2px #5a1205' : undefined}}>
                    {w}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

// ---------- 8. moral_takeaway ----------
const MoralScene: React.FC<{s: S<'moral_takeaway'>}> = ({s}) => {
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame, fps, config: {damping: 15}});
  const flame = 1 + Math.sin(frame / 3) * 0.1;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles} />
      <Dim amount={0.4} />
      <div style={{position: 'absolute', top: 260, left: 40, right: 40, transform: `translateY(${(1 - card) * 80}px)`, opacity: card}}>
        <div style={{background: 'rgba(255,250,240,0.96)', borderRadius: 28, padding: '28px 30px 34px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.3)', borderTop: `10px solid ${PALETTE.saffron}`}}>
          <svg width={60} height={70} viewBox="-30 -50 60 70">
            <circle cy={-22} r={22} fill="#ffb300" opacity={0.25} />
            <path d={`M 0 -44 Q ${10 * flame} -22 0 -12 Q ${-10 * flame} -22 0 -44 Z`} fill="#ffa000" />
            <path d="M -26 -10 Q 0 18 26 -10 Z" fill="#a0522d" />
          </svg>
          <div style={{fontFamily: HEADING_FONT, fontSize: 52, color: PALETTE.saffron, marginBottom: 10}}>{s.heading ?? 'आज की सीख'}</div>
          {s.lines.map((l, i) => {
            const o = interpolate(frame, [14 + i * 10, 26 + i * 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div key={i} style={{fontFamily: HEADING_FONT, fontSize: 44, color: '#3a1a05', lineHeight: 1.45, opacity: o}}>
                {l}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9. outro_cta ----------
const OutroScene: React.FC<{s: S<'outro_cta'>}> = ({s}) => {
  const channel = React.useContext(ChannelCtx);
  const channelName = (s.channelName ?? channel.name ?? '').trim();
  const channelHandle = (s.handle ?? channel.handle ?? '').trim();
  const look = useCharLookup();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logo = spring({frame, fps, config: {damping: 10}});
  const name = spring({frame: frame - 8, fps, config: {damping: 12}});
  const btn = spring({frame: frame - 20, fps, config: {damping: 10}});
  const tap = frame > 40 && frame < 52;
  const pulse = 1 + Math.sin(frame / 6) * 0.04;
  const cta = s.cta ?? 'कमेंट में जय श्री राम लिखें';
  const typed = cta.slice(0, Math.max(0, Math.floor((frame - 30) * 1.2)));
  const heart = spring({frame: frame - 46, fps, config: {damping: 6}});
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles}>
        {c && <CharacterView character={c} x={360} y={FEET + 20} scale={look.fit(c.id, 0.75, 220)} />}
      </Stage>
      <Dim amount={0.35} />
      <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: 170, height: 170, borderRadius: 85, background: 'radial-gradient(#fff3c4, #f6c344 60%, #c8901c)', border: '6px solid #fff8e1', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${logo}) rotate(${(1 - logo) * -90}deg)`, boxShadow: '0 0 40px rgba(255,193,7,0.7)'}}>
          <span style={{fontFamily: HEADING_FONT, fontSize: 110, color: '#7a2e05', lineHeight: 1, marginTop: 10}}>ॐ</span>
        </div>
        {channelName && <div style={{fontFamily: HEADING_FONT, fontSize: 96, color: PALETTE.gold, textShadow: '0 6px 0 rgba(0,0,0,0.45)', marginTop: 10, transform: `scale(${name})`}}>{channelName}</div>}
        {channelHandle && <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#fff', opacity: name}}>{channelHandle}</div>}
        <div style={{display: 'flex', gap: 18, marginTop: 26, transform: `scale(${btn})`}}>
          <div style={{background: tap ? '#b71c1c' : PALETTE.red, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 34, padding: '12px 30px 16px', borderRadius: 40, transform: `scale(${tap ? 0.92 : pulse})`, boxShadow: '0 6px 0 rgba(0,0,0,0.3)'}}>
            {frame > 52 ? '✓ Following' : '+ Follow'}
          </div>
          <div style={{width: 72, height: 72, borderRadius: 36, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, transform: `scale(${0.8 + heart * 0.2})`, color: heart > 0.5 ? '#e53935' : '#999'}}>
            {heart > 0.5 ? '♥' : '♡'}
          </div>
        </div>
        {frame > 28 && (
          <div style={{marginTop: 30, maxWidth: 540, background: '#fff', borderRadius: 26, padding: '14px 24px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: PALETTE.ink, boxShadow: '0 6px 0 rgba(0,0,0,0.3)', display: 'flex', gap: 12, alignItems: 'center'}}>
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill={PALETTE.saffron} />
            </svg>
            <span>
              {typed}
              {typed.length < cta.length && <span style={{opacity: frame % 16 < 8 ? 1 : 0}}>|</span>}
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 10. mistake_card ("गलती #1") ----------
const MistakeScene: React.FC<{s: S<'mistake_card'>}> = ({s}) => {
  const look = useCharLookup();
  const rise = useRise(10);
  const frame = useCurrentFrame();
  const c = s.character;
  return (
    <AbsoluteFill>
      <Stage background={s.background} camera={s.camera ?? 'slowZoomIn'} particles={s.particles}>
        {c && (
          <g transform={`translate(0, ${(1 - rise) * 400})`}>
            <CharacterView character={c} x={590} y={1150} scale={look.fit(c.id, 0.55, 120)} talk={talkAt(frame, s.envelope, !!c.speaking, s.voiceFrames)} />
          </g>
        )}
      </Stage>
      <Dim amount={0.3} />
      <MistakeCard number={s.number} label={s.label} title={s.title} detail={s.detail} icon={s.icon} verdict={s.verdict} />
    </AbsoluteFill>
  );
};

export const ChannelCtx = React.createContext<{name?: string; handle?: string}>({});

export const SceneView: React.FC<{scene: ResolvedScene}> = ({scene}) => {
  switch (scene.type) {
    case 'title':
      return <TitleScene s={scene} />;
    case 'single_character':
      return <SingleCharacterScene s={scene} />;
    case 'dialogue':
      return <DialogueScene s={scene} />;
    case 'vs_battle':
      return <VsBattleScene s={scene} />;
    case 'dos_donts':
      return <DosDontsScene s={scene} />;
    case 'shloka_card':
      return <ShlokaScene s={scene} />;
    case 'hook':
      return <HookScene s={scene} />;
    case 'moral_takeaway':
      return <MoralScene s={scene} />;
    case 'outro_cta':
      return <OutroScene s={scene} />;
    case 'mistake_card':
      return <MistakeScene s={scene} />;
    default:
      return null;
  }
};
