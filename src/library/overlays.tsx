import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, HEADING_FONT, PALETTE, SAFE, VIDEO} from '../theme';
import type {ListItem, WordTiming} from '../types';
import {IconSvg} from './icons';
import {useIsHorror} from '../themeContext';

const shadow = '0 5px 0 rgba(0,0,0,0.35), 0 0 18px rgba(0,0,0,0.25)';

// ---------- उछलता शीर्षक ----------
export const PopText: React.FC<{lines: string[]; top: number; start?: number; size?: number; colors?: string[]; font?: string; left?: number; right?: number}> = ({
  lines,
  top,
  start = 6,
  size = 80,
  colors,
  font = HEADING_FONT,
  left = 36,
  right = 36,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const horror = useIsHorror();
  const palette = colors ?? (horror ? ['#e0202b', '#ece6d6'] : [PALETTE.gold, PALETTE.white]);
  return (
    <div style={{position: 'absolute', top, left, right, textAlign: 'center', fontFamily: font, fontWeight: font === FONT ? 900 : 400, fontSize: size, lineHeight: 1.25}}>
      {lines.map((line, i) => {
        const s = spring({frame: frame - start - i * 6, fps, config: {damping: 10, mass: 0.6}});
        return (
          <div key={i} style={{color: palette[Math.min(i, palette.length - 1)], transform: `scale(${s})`, opacity: Math.min(1, s), textShadow: shadow, WebkitTextStroke: horror ? '6px rgba(3,5,9,0.9)' : '6px rgba(50,15,0,0.85)', paintOrder: 'stroke fill'}}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

// ---------- कराओके सबटाइटल (शब्द-दर-शब्द) ----------
const clean = (w: string) => w.replace(/[।॥,.!?'"“”‘’:;—-]/g, '');

export const buildTimings = (text: string, words: WordTiming[] | undefined, voiceSeconds: number): WordTiming[] => {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (words && words.length > 0) {
    // Edge TTS के शब्द-समय को टेक्स्ट के शब्दों से जोड़ना (विराम चिह्न टेक्स्ट से रखें)
    if (words.length === tokens.length) return tokens.map((t, i) => ({...words[i], text: t}));
    return words;
  }
  const total = tokens.reduce((a, t) => a + clean(t).length + 2, 0);
  let acc = 0;
  return tokens.map((t) => {
    const w = ((clean(t).length + 2) / total) * voiceSeconds;
    const item = {text: t, start: acc, end: acc + w};
    acc += w;
    return item;
  });
};

export const KineticSubtitle: React.FC<{text: string; words?: WordTiming[]; voiceFrames: number; keywords: string[]; offsetFrames?: number}> = ({
  text,
  words,
  voiceFrames,
  keywords,
  offsetFrames = 0,
}) => {
  const frame = useCurrentFrame() - offsetFrames;
  const horror = useIsHorror();
  const {fps} = useVideoConfig();
  const timings = buildTimings(text, words, Math.max(1, voiceFrames) / fps);
  if (timings.length === 0) return null;

  // 5 शब्द या विराम चिह्न पर टुकड़े
  const chunks: number[][] = [];
  let cur: number[] = [];
  timings.forEach((w, i) => {
    cur.push(i);
    if (cur.length >= 5 || /[।॥,!?]$/.test(w.text)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);

  const t = frame / fps;
  let currentWord = -1;
  timings.forEach((w, i) => {
    if (t >= w.start) currentWord = i;
  });
  const chunk = chunks.find((c) => c.includes(Math.max(0, currentWord))) ?? chunks[0];
  const isKey = (w: string) => keywords.some((k) => clean(w).startsWith(k) || clean(w) === k);
  const fadeIn = interpolate(frame, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <div style={{position: 'absolute', bottom: SAFE.subtitleBottom, left: 36, right: VIDEO.designWidth - SAFE.rightColumn.x + 6, display: 'flex', justifyContent: 'center', opacity: fadeIn}}>
      <div
        style={{
          background: 'rgba(10, 8, 20, 0.7)',
          borderRadius: 18,
          padding: '10px 20px 14px',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 36,
          lineHeight: 1.5,
          textAlign: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0 10px',
        }}
      >
        {chunk.map((i) => {
          const w = timings[i];
          const spoken = i <= currentWord;
          const active = i === currentWord && t < w.end + 0.25;
          const key = isKey(w.text);
          const pop = active ? interpolate(t - w.start, [0, 0.08, 0.2], [1, key ? 1.22 : 1.1, key ? 1.15 : 1.05], {extrapolateRight: 'clamp'}) : 1;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: horror && key && spoken ? `translate(${Math.sin(frame * 2.3 + i) * 1.8}px, ${Math.cos(frame * 2.9 + i) * 1.8}px) scale(${pop})` : `scale(${pop})`,
                color: key ? (horror ? (spoken ? '#ff3b42' : '#ff3b4299') : spoken ? PALETTE.gold : '#f6c34499') : spoken ? PALETTE.white : 'rgba(255,255,255,0.5)',
                textShadow: key && spoken ? (horror ? '0 0 14px rgba(255,20,30,0.75)' : '0 0 14px rgba(255,170,0,0.7)') : undefined,
                borderBottom: active ? `4px solid ${horror ? '#e0202b' : PALETTE.saffron}` : '4px solid transparent',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Instagram safe zone (debug) ----------
export const SafeZoneDebug: React.FC = () => {
  const box = (style: React.CSSProperties, label: string) => (
    <div style={{position: 'absolute', background: 'rgba(255,0,0,0.28)', border: '2px dashed #ff1744', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...style}}>
      {label}
    </div>
  );
  const {rightColumn: rc} = SAFE;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {box({top: 0, left: 0, right: 0, height: SAFE.top}, 'ऊपर: status bar / Reels हेडर')}
      {box({bottom: 0, left: 0, right: 0, height: SAFE.bottom}, 'नीचे: caption / username / audio')}
      {box({top: rc.top, left: rc.x, right: 0, height: rc.bottom - rc.top}, 'आइकन')}
      <div style={{position: 'absolute', bottom: SAFE.subtitleBottom, left: 36, right: 720 - rc.x + 6, height: 2, background: '#00e676'}} />
    </div>
  );
};

// ---------- नाम की पट्टी (खुलती हुई रिबन) ----------
export const NamePlate: React.FC<{text: string; top: number; start?: number}> = ({text, top, start = 8}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - start, fps, config: {damping: 15}});
  const shine = interpolate(frame - start, [10, 40], [-40, 140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (useIsHorror())
    return (
      <div style={{position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scaleX(${s})`, background: 'rgba(6,9,13,0.88)', color: '#ece6d6', fontFamily: HEADING_FONT, fontSize: 52, padding: '2px 40px 8px', borderLeft: '8px solid #e0202b', borderRight: '8px solid #e0202b'}}>{text}</div>
      </div>
    );
  return (
    <div style={{position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', transform: `scaleX(${s})`}}>
        <div style={{position: 'absolute', left: -34, top: 18, borderTop: '30px solid #a86e12', borderBottom: '30px solid #a86e12', borderLeft: '20px solid transparent', width: 30}} />
        <div style={{position: 'absolute', right: -34, top: 18, borderTop: '30px solid #a86e12', borderBottom: '30px solid #a86e12', borderRight: '20px solid transparent', width: 30}} />
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(${PALETTE.gold}, ${PALETTE.goldDark})`,
            color: '#4a1a05',
            fontFamily: HEADING_FONT,
            fontSize: 54,
            padding: '2px 46px 8px',
            borderRadius: 10,
            border: '4px solid #fff3c4',
            boxShadow: '0 8px 0 rgba(0,0,0,0.3)',
          }}
        >
          {text}
          <div style={{position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: 40, background: 'rgba(255,255,255,0.55)', transform: 'skewX(-20deg)'}} />
        </div>
      </div>
    </div>
  );
};

// ---------- बोलने का बबल ----------
export const SpeechBubble: React.FC<{text: string; words?: WordTiming[]; top: number; tailX: number; start?: number}> = ({text, words, top, tailX, start = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - start, fps, config: {damping: 12}});
  const horror = useIsHorror();
  const paper = horror ? '#ddd6c4' : PALETTE.white;
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, transform: `scale(${0.6 + 0.4 * s})`, opacity: s, transformOrigin: `${tailX}px 100%`}}>
      <div style={{position: 'relative', background: paper, borderRadius: 30, padding: '18px 26px 22px', fontFamily: FONT, fontWeight: 700, fontSize: 38, lineHeight: 1.45, color: PALETTE.ink, textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
        {words?.length === text.trim().split(/\s+/).length ? text.trim().split(/\s+/).map((token,i) => {
          const t = (frame-start)/fps;
          const active = t >= words[i].start && t < words[i].end;
          return <span key={i} style={{color:active ? (horror ? '#c0101a' : '#ad3700') : undefined}}>{token} </span>;
        }) : text}
        <div style={{position: 'absolute', left: tailX - 18, bottom: -30, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `32px solid ${paper}`}} />
      </div>
    </div>
  );
};

// ---------- सही / ग़लत कार्ड ----------
export const DosDontsCard: React.FC<{title?: string; dos: ListItem[]; donts: ListItem[]; top: number}> = ({title, dos, donts, top}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const row = (item: ListItem, ok: boolean, i: number) => {
    const text = typeof item === 'string' ? item : item.text;
    const icon = typeof item === 'string' ? undefined : item.icon;
    const s = spring({frame: frame - 14 - i * 9, fps, config: {damping: 14}});
    return (
      <div key={`${ok}${i}`} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '8px 14px', marginBottom: 10, borderRadius: 14, background: ok ? 'rgba(46,158,91,0.18)' : 'rgba(214,51,47,0.18)', transform: `translateX(${(1 - s) * (ok ? -500 : 500)}px)`, opacity: s}}>
        <div style={{flex: '0 0 44px', height: 44, borderRadius: 22, background: ok ? PALETTE.green : PALETTE.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900}}>{ok ? '✓' : '✗'}</div>
        {icon && <IconSvg id={icon} size={52} style={{flex: '0 0 52px'}} />}
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#2b1606', lineHeight: 1.35}}>{text}</div>
      </div>
    );
  };
  const s = spring({frame, fps, config: {damping: 16}});
  return (
    <div style={{position: 'absolute', top, left: 36, right: 36, transform: `translateY(${(1 - s) * 60}px)`, opacity: s}}>
      {title && <div style={{textAlign: 'center', fontFamily: HEADING_FONT, fontSize: 60, color: PALETTE.gold, textShadow: shadow, marginBottom: 14}}>{title}</div>}
      <div style={{background: '#fff8ec', borderRadius: 24, padding: '18px 18px 10px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', border: `4px solid ${PALETTE.gold}`}}>
        <div style={{fontFamily: HEADING_FONT, fontSize: 40, color: PALETTE.green, marginBottom: 6}}>✓ सही</div>
        {dos.map((d, i) => row(d, true, i))}
        <div style={{height: 2, background: '#e0c89a', margin: '10px 0 12px'}} />
        <div style={{fontFamily: HEADING_FONT, fontSize: 40, color: PALETTE.red, marginBottom: 6}}>✗ ग़लत</div>
        {donts.map((d, i) => row(d, false, dos.length + i))}
      </div>
    </div>
  );
};

// ---------- श्लोक कार्ड (सजावटी किनारे) ----------
const Corner: React.FC<{style: React.CSSProperties; rot: number}> = ({style, rot}) => (
  <svg width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', ...style, transform: `rotate(${rot}deg)`}}>
    <path d="M 4 66 L 4 20 Q 4 4 20 4 L 66 4" stroke={PALETTE.gold} strokeWidth={4} fill="none" />
    <circle cx={22} cy={22} r={9} fill={PALETTE.gold} />
    <path d="M 22 8 Q 30 22 22 36 Q 14 22 22 8 Z" fill="#fff3c4" opacity={0.8} />
    <circle cx={44} cy={12} r={4} fill={PALETTE.gold} />
    <circle cx={12} cy={44} r={4} fill={PALETTE.gold} />
  </svg>
);

export const ShlokaCard: React.FC<{shloka: string[]; meaning?: string; source?: string; top: number}> = ({shloka, meaning, source, top}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16}});
  const meaningO = interpolate(frame, [20 + shloka.length * 14, 36 + shloka.length * 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top, left: 34, right: 34, transform: `scale(${0.88 + 0.12 * s})`, opacity: s}}>
      <div style={{position: 'relative', background: 'linear-gradient(#4a0f06ee, #2a0703ee)', border: `4px solid ${PALETTE.gold}`, borderRadius: 18, padding: '26px 34px 30px', textAlign: 'center'}}>
        <div style={{position: 'absolute', inset: 10, border: '2px solid rgba(246,195,68,0.5)', borderRadius: 10}} />
        <Corner style={{top: -6, left: -6}} rot={0} />
        <Corner style={{top: -6, right: -6}} rot={90} />
        <Corner style={{bottom: -6, right: -6}} rot={180} />
        <Corner style={{bottom: -6, left: -6}} rot={270} />
        <div style={{fontFamily: HEADING_FONT, fontSize: 70, color: PALETTE.gold, lineHeight: 1}}>ॐ</div>
        {shloka.map((line, i) => {
          const o = interpolate(frame, [10 + i * 14, 22 + i * 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{fontFamily: HEADING_FONT, fontSize: 40, color: '#fff3d6', lineHeight: 1.5, opacity: o, transform: `translateY(${(1 - o) * 12}px)`}}>
              {line}
            </div>
          );
        })}
        {meaning && (
          <div style={{opacity: meaningO}}>
            <div style={{margin: '14px auto 12px', width: 160, height: 2, background: PALETTE.gold}} />
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#ffe9b8', lineHeight: 1.5}}>{meaning}</div>
          </div>
        )}
        {source && <div style={{marginTop: 14, fontFamily: FONT, fontWeight: 700, fontSize: 26, color: PALETTE.gold, opacity: meaningO || 1}}>— {source}</div>}
      </div>
    </div>
  );
};

export const Dim: React.FC<{amount: number}> = ({amount}) => <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${amount})`}} />;

// ---------- "गलती #1" कार्ड ----------
export const MistakeCard: React.FC<{number?: number; label?: string; title: string; detail?: string; icon?: string; verdict?: 'wrong' | 'right'}> = ({
  number,
  label,
  title,
  detail,
  icon,
  verdict = 'wrong',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const wrong = verdict === 'wrong';
  const color = wrong ? PALETTE.red : PALETTE.green;
  const badge = spring({frame, fps, config: {damping: 12}});
  const disc = spring({frame: frame - 6, fps, config: {damping: 9}});
  const stamp = spring({frame: frame - 18, fps, config: {damping: 7, mass: 0.6}});
  const text = spring({frame: frame - 12, fps, config: {damping: 14}});
  const wobble = Math.sin(frame / 6) * 3;
  const badgeText = label ?? `${wrong ? 'गलती' : 'सही'}${number ? ` #${number}` : ''}`;
  return (
    <>
      <div style={{position: 'absolute', top: 140, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - badge) * -120}px)`}}>
        <div style={{background: color, color: '#fff', fontFamily: HEADING_FONT, fontSize: 56, padding: '2px 40px 10px', borderRadius: 40, border: '5px solid #fff', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{badgeText}</div>
      </div>
      <div style={{position: 'absolute', top: 270, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 280, height: 280, borderRadius: 140, background: '#fffdf7', border: `8px solid ${color}`, boxShadow: '0 12px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${disc}) rotate(${wobble}deg)`}}>
          {icon ? <IconSvg id={icon} size={200} /> : <span style={{fontFamily: HEADING_FONT, fontSize: 160, color}}>{number ?? '!'}</span>}
          <div
            style={{
              position: 'absolute',
              right: -30,
              bottom: -20,
              width: 120,
              height: 120,
              borderRadius: 60,
              background: color,
              border: '6px solid #fff',
              color: '#fff',
              fontSize: 80,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${stamp}) rotate(${(1 - stamp) * 90 - 10}deg)`,
              boxShadow: '0 6px 0 rgba(0,0,0,0.3)',
            }}
          >
            {wrong ? '✗' : '✓'}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 600, left: 36, right: 36, textAlign: 'center', opacity: text, transform: `translateY(${(1 - text) * 40}px)`}}>
        <div style={{fontFamily: HEADING_FONT, fontSize: 56, lineHeight: 1.25, color: '#fff', textShadow: shadow, WebkitTextStroke: '6px rgba(40,10,0,0.85)', paintOrder: 'stroke fill'}}>{title}</div>
        {detail && (
          <div style={{display: 'inline-block', marginTop: 14, background: 'rgba(255,253,245,0.95)', borderRadius: 18, padding: '10px 22px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 32, lineHeight: 1.45, color: '#2b1606', boxShadow: '0 6px 0 rgba(0,0,0,0.25)', borderLeft: `8px solid ${color}`}}>
            {detail}
          </div>
        )}
      </div>
    </>
  );
};

// ---------- तैरता वॉटरमार्क (पूरे वीडियो में, DVD-लोगो की तरह किनारों से टकराकर घूमता) ----------
export const FloatingWatermark: React.FC<{text: string; opacity?: number; size?: number; speed?: number}> = ({text, opacity = 0.55, size = 24, speed = 1}) => {
  const frame = useCurrentFrame();
  const boxW = Math.min(560, text.length * size * 0.62 + 34);
  const boxH = size * 1.6 + 14;
  const margin = 18;
  // त्रिकोण तरंग: 0 → 1 → 0, अलग-अलग गति से x और y
  const tri = (t: number) => 1 - Math.abs((((t % 2) + 2) % 2) - 1);
  const x = margin + (720 - boxW - margin * 2) * tri((frame * speed) / 260);
  const y = margin + (1280 - boxH - margin * 2) * tri((frame * speed) / 410 + 0.35);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: boxW,
        height: boxH,
        opacity,
        borderRadius: 12,
        border: '2px solid rgba(255,255,255,0.85)',
        background: 'rgba(20,10,0,0.45)',
        color: '#fff',
        fontFamily: HEADING_FONT,
        fontSize: size,
        lineHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        textShadow: '0 2px 4px rgba(0,0,0,0.6)',
      }}
    >
      {text}
    </div>
  );
};
