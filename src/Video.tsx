import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import type {ResolvedScene, ResolvedScript} from './types';
import {DEFAULT_KEYWORDS, DESIGN_SCALE, VIDEO} from './theme';
import {SceneView} from './scenes';
import {ChannelCtx, HORROR_KEYWORDS} from './themeContext';
import {HorrorGrade} from './library/horror/effects';
import {FloatingWatermark, KineticSubtitle, SafeZoneDebug} from './library/overlays';
import {presentationFor} from './transitions';
import {CustomCharsCtx} from './library/characters';
import './fonts';

// ============================================================
//  मुख्य वीडियो: script.json (resolve.ts से तैयार) → सीन + transitions + आवाज़ + BGM + SFX
// ============================================================

const norm = (t?: string) => (t ?? '').replace(/[\s।॥,.!?'"—-]/g, '');

// किस सीन में सबटाइटल दिखे (स्क्रीन पर पहले से वही लिखा हो तो नहीं)
const subtitleText = (s: ResolvedScene, global: boolean): string | null => {
  if (!s.narration || (s.subtitles ?? global) === false) return null;
  if (s.type === 'dialogue' && s.subtitles !== true) return null;
  const n = norm(s.narration);
  const onScreen =
    s.type === 'shloka_card' ? s.shloka.join('') : s.type === 'hook' ? s.text.join('') : s.type === 'title' ? s.title.join('') : s.type === 'moral_takeaway' ? s.lines.join('') : s.type === 'text_card' || s.type === 'cliffhanger' ? s.lines.join('') : s.type === 'mistake_card' ? s.title + (s.detail ?? '') : '';
  if (onScreen && norm(onScreen) === n && s.subtitles !== true) return null;
  return s.narration;
};

// BGM: आवाज़ चलते समय धीमा (ducking), बाकी समय सामान्य; शुरू/अंत में fade
const useBgmVolume = (script: ResolvedScript) => {
  const {durationInFrames} = useVideoConfig();
  const base = script.bgm?.volume ?? 0.5;
  const duck = script.bgm?.duckTo ?? 0.15;
  const ranges = script.resolved?.voiceRanges ?? [];
  const silences = script.resolved?.silences ?? [];
  return (f: number) => {
    if (silences.some(([a, b]) => f >= a && f < b)) return 0;
    let d = Infinity;
    for (const [a, b] of ranges) {
      if (f >= a && f <= b) {
        d = 0;
        break;
      }
      d = Math.min(d, Math.abs(f - a), Math.abs(f - b));
    }
    const k = interpolate(d, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
    const a = Math.min(20, durationInFrames / 3);
    const b = Math.max(a + 1, durationInFrames - 40);
    const c = Math.max(b + 1, durationInFrames);
    const fade = interpolate(f, [0, a, b, c], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (base * (1 - k) + duck * k) * fade;
  };
};

const SceneAudio: React.FC<{s: ResolvedScene}> = ({s}) => (
  <>
    {s.type !== 'dialogue' && s.voiceover && <Audio src={staticFile(s.voiceover)} startFrom={s.voiceLead ?? 0} />}
    {s.resolvedLines?.map(
      (l, i) =>
        l.voiceover && (
          <Sequence key={i} from={l.startFrame} layout="none">
            <Audio src={staticFile(l.voiceover)} startFrom={l.voiceLead ?? 0} />
          </Sequence>
        ),
    )}
    {s.sfx?.map((x, i) => (
      <Sequence key={`sfx${i}`} from={Math.round((x.at ?? 0) * VIDEO.fps)} layout="none">
        <Audio src={staticFile(`audio/sfx/${x.id}.mp3`)} volume={x.volume ?? 0.8} />
      </Sequence>
    ))}
  </>
);

export const Video: React.FC<ResolvedScript> = (script) => {
  const scenes = script.resolved?.scenes ?? [];
  const keywords = [...(script.theme === 'horror' ? HORROR_KEYWORDS : DEFAULT_KEYWORDS), ...(script.settings?.keywords ?? [])];
  const showSubs = script.settings?.subtitles !== false;
  const bgmVolume = useBgmVolume(script);

  return (
    <CustomCharsCtx.Provider value={script.characters ?? {}}>
    <ChannelCtx.Provider value={{...script.channel, theme: script.theme}}>
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {/* डिज़ाइन 720×1280 में, आउटपुट 1080×1920 */}
      <div style={{position: 'absolute', width: VIDEO.designWidth, height: VIDEO.designHeight, transform: `scale(${DESIGN_SCALE})`, transformOrigin: '0 0', overflow: 'hidden'}}>
        <TransitionSeries>
          {scenes.map((s, i) => {
            const pres = i > 0 ? presentationFor(s.transition ?? 'cut') : null;
            const sub = showSubs ? subtitleText(s, showSubs) : null;
            return (
              <React.Fragment key={i}>
                {pres && <TransitionSeries.Transition presentation={pres} timing={linearTiming({durationInFrames: VIDEO.transitionFrames})} />}
                <TransitionSeries.Sequence durationInFrames={s.frames}>
                  <SceneView scene={s} />
                  {sub && <KineticSubtitle text={sub} words={s.words} voiceFrames={s.voiceFrames || s.frames - 10} keywords={[...keywords, ...(s.keywords ?? [])]} />}
                  <SceneAudio s={s} />
                </TransitionSeries.Sequence>
              </React.Fragment>
            );
          })}
        </TransitionSeries>
        {script.theme === 'horror' && <HorrorGrade />}
        {script.watermark?.enabled && script.watermark.text && (
          <FloatingWatermark text={script.watermark.text} opacity={script.watermark.opacity} size={script.watermark.size} speed={script.watermark.speed} />
        )}
        {script.settings?.debugSafeZone && <SafeZoneDebug />}
      </div>
      {script.bgm?.src && <Audio src={staticFile(script.bgm.src)} volume={bgmVolume} loop />}
    </AbsoluteFill>
    </ChannelCtx.Provider>
    </CustomCharsCtx.Provider>
  );
};
