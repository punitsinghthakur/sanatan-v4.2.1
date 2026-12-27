import {staticFile} from 'remotion';
import {getAudioData, getAudioDurationInSeconds, visualizeAudio} from '@remotion/media-utils';
import type {ChannelConfig, ResolvedLine, ResolvedScene, ResolvedScript, Scene, Transition, VideoScript} from './types';
import {VIDEO} from './theme';
import channelConfig from '../channel.config.json';

// ============================================================
//  script.json → हर सीन की लंबाई, शुरुआत, आवाज़ की तीव्रता (होंठ हिलाने के लिए),
//  और BGM कब धीमा हो। Remotion इसे रेंडर से पहले एक बार चलाता है (calculateMetadata)।
// ============================================================

const fps = VIDEO.fps;
// बिना आवाज़ के सीन की कम से कम लंबाई
const MIN_SECONDS: Partial<Record<Scene['type'], number>> = {text_card: 3.5, jump_scare: 1.3, cliffhanger: 4, mistake_card: 3.5, hook: 2.5, title: 3, outro_cta: 4.5, shloka_card: 4, dos_donts: 4, vs_battle: 3};
// आवाज़ वाले सीन की कम से कम लंबाई (पढ़ने/एनिमेशन के लिए)
const MIN_WITH_VOICE: Partial<Record<Scene['type'], number>> = {shloka_card: 3, dos_donts: 3, outro_cta: 3.5, mistake_card: 2.5, text_card: 3, cliffhanger: 3.5};
const DEFAULT_TRANSITION: Partial<Record<Scene['type'], Transition>> = {title: 'golden_flash', outro_cta: 'golden_flash', shloka_card: 'smoke_fade', vs_battle: 'light_wipe', moral_takeaway: 'smoke_fade'};
const HORROR_TRANSITION: Partial<Record<Scene['type'], Transition>> = {text_card: 'blackout_flicker', cliffhanger: 'glitch', outro_cta: 'blackout_flicker'};
// jump_scare से पहले: कितनी देर कोई आवाज़ नहीं, और BGM कितनी देर बंद
const HUSH_SECONDS = 0.7;
const BGM_DROP_SECONDS = 1;

// आवाज़ न हो तो बोलने का अंदाज़ा (~2.4 शब्द/सेकंड)
export const estimateSeconds = (text?: string) => {
  const words = (text ?? '').split(/\s+/).filter(Boolean).length;
  return words === 0 ? 0 : words * 0.42 + 0.6;
};

// आवाज़ की फ़ाइल: आगे-पीछे की चुप्पी हटाकर असली बोलने का हिस्सा (lead = कितने फ़्रेम छोड़ने हैं)
const audioInfo = async (src: string): Promise<{lead: number; speech: number; envelope: number[]} | null> => {
  try {
    const url = staticFile(src);
    const seconds = await getAudioDurationInSeconds(url);
    const data = await getAudioData(url);
    const frames = Math.ceil(seconds * fps);
    const raw: number[] = [];
    for (let f = 0; f < frames; f++) {
      const bins = visualizeAudio({fps, frame: f, audioData: data, numberOfSamples: 32});
      raw.push(bins.slice(0, 12).reduce((a, b) => a + b, 0) / 12);
    }
    const max = Math.max(0.0001, ...raw);
    const envelope = raw.map((v, i) => {
      const prev = raw[i - 1] ?? v;
      const n = ((v + prev) / 2) / max;
      return Math.round((n < 0.12 ? 0 : Math.min(1, n * 1.3)) * 100) / 100;
    });
    const loud = (v: number) => v / max > 0.06;
    let first = raw.findIndex(loud);
    let last = raw.length - 1 - [...raw].reverse().findIndex(loud);
    if (first < 0) {
      first = 0;
      last = frames - 1;
    }
    const lead = Math.max(0, first - 2);
    const end = Math.min(frames, last + 4);
    return {lead, speech: Math.max(1, end - lead), envelope: envelope.slice(lead, end)};
  } catch (err) {
    console.warn(`ऑडियो नहीं पढ़ पाए: ${src}`, err);
    return null;
  }
};

// channel.config.json की डिफ़ॉल्ट सेटिंग + story की अपनी सेटिंग (story वाली जीतती है)
const withChannelDefaults = (script: VideoScript): ResolvedScript => {
  const cfg = script.channelConfig ?? (channelConfig as ChannelConfig);
  const rawOwn = (script as VideoScript & {watermark?: unknown}).watermark ?? script.settings?.watermark;
  const own = typeof rawOwn === 'string' ? {text: rawOwn} : (rawOwn as false | Partial<import('./types').Watermark> | undefined);
  const wm =
    own === false
      ? {enabled: false}
      : {...(cfg.watermark ?? {}), ...(own ?? {})};
  return {
    ...script,
    channel: cfg.channel,
    ...(cfg.theme ? {theme: cfg.theme} : {}),
    bgm: script.bgm ?? cfg.bgm,
    settings: {...(cfg.settings ?? {}), ...(script.settings ?? {})},
    watermark: {
      enabled: wm.enabled !== false,
      text: wm.text ?? cfg.channel?.name ?? 'सनातन सार',
      opacity: wm.opacity ?? 0.55,
      size: wm.size ?? 24,
      speed: wm.speed ?? 1,
    },
  };
};

export const resolveScript = async (input: VideoScript): Promise<{durationInFrames: number; props: ResolvedScript}> => {
  const script = withChannelDefaults(input);
  const T = VIDEO.transitionFrames;
  const scenes: ResolvedScene[] = [];
  const voiceRanges: [number, number][] = [];
  const silences: [number, number][] = [];
  const horror = script.theme === 'horror';
  let cursor = 0;

  // दो सीन के बीच कितनी चुप्पी (सेकंड) — settings.sceneGap से बदलें
  const gapF = Math.round((script.settings?.sceneGap ?? 0.15) * fps);
  const lineGap = script.settings?.lineGap ?? 0.2;
  const transitions: Transition[] = script.scenes.map((scene, i) =>
    i === 0 || scene.type === 'jump_scare' ? 'cut' : scene.transition ?? script.settings?.defaultTransition ?? (horror ? HORROR_TRANSITION[scene.type] ?? 'fog_fade' : DEFAULT_TRANSITION[scene.type] ?? 'smoke_fade'),
  );

  for (const [i, scene] of script.scenes.entries()) {
    let voiceFrames = 0;
    let voiceLead: number | undefined;
    let envelope: number[] | undefined;
    let words = scene.words;
    let resolvedLines: ResolvedLine[] | undefined;
    const localVoice: [number, number][] = [];

    if (scene.type === 'dialogue') {
      resolvedLines = [];
      let t = 0.1;
      for (const line of scene.lines) {
        const info = line.voiceover ? await audioInfo(line.voiceover) : null;
        const dur = info ? info.speech / fps : Math.max(1.4, estimateSeconds(line.text));
        const start = line.start ?? t;
        const startFrame = Math.round(start * fps);
        const endFrame = startFrame + Math.round(dur * fps);
        const lineWords = info ? line.words?.map(w => ({...w, start:w.start-info.lead/fps, end:w.end-info.lead/fps})) : line.words;
        resolvedLines.push({...line, words:lineWords, startFrame, endFrame, envelope: info?.envelope, voiceLead: info?.lead});
        if (info) localVoice.push([startFrame, endFrame]);
        t = start + dur + lineGap;
      }
      voiceFrames = resolvedLines.length ? resolvedLines[resolvedLines.length - 1].endFrame : 0;
    } else if (scene.voiceover) {
      const info = await audioInfo(scene.voiceover);
      if (info) {
        voiceFrames = info.speech;
        voiceLead = info.lead;
        envelope = info.envelope;
        localVoice.push([0, voiceFrames]);
        if (words) words = words.map((w) => ({...w, start: w.start - info.lead / fps, end: w.end - info.lead / fps}));
      } else {
        voiceFrames = Math.round(estimateSeconds(scene.narration) * fps);
      }
    } else {
      voiceFrames = Math.round(estimateSeconds(scene.narration) * fps);
    }

    const hasVoice = localVoice.length > 0;
    const transition = transitions[i];
    const overlap = transition === 'cut' ? 0 : T;
    const nextOverlap = i + 1 < transitions.length && transitions[i + 1] !== 'cut' ? T : 0;
    let frames: number;
    if (scene.duration) frames = Math.round(scene.duration * fps);
    else if (hasVoice) frames = Math.max(Math.round((MIN_WITH_VOICE[scene.type] ?? 1.5) * fps), voiceFrames + gapF + nextOverlap);
    else frames = Math.max(Math.round((MIN_SECONDS[scene.type] ?? 3) * fps), voiceFrames + Math.round(0.7 * fps));
    if (script.scenes[i + 1]?.type === 'jump_scare' && !scene.duration) frames += Math.round(HUSH_SECONDS * fps);
    frames = Math.max(frames, overlap + nextOverlap + 10);
    const startFrame = i === 0 ? 0 : cursor - overlap;
    cursor = startFrame + frames;
    if (scene.type === 'jump_scare') silences.push([startFrame - Math.round(BGM_DROP_SECONDS * fps), startFrame + frames]);
    for (const [a, b] of localVoice) voiceRanges.push([startFrame + a, startFrame + b]);
    scenes.push({...scene, words, transition, frames, startFrame, voiceFrames, voiceLead, envelope, resolvedLines} as ResolvedScene);
  }

  return {durationInFrames: Math.max(1, cursor), props: {...script, resolved: {scenes, voiceRanges, ...(silences.length ? {silences} : {})}}};
};
