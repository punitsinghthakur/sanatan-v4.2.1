import React, {createContext, useContext, useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {BuiltinCharacterId, CharacterId, CharacterRef, CustomCharacter, Mood} from '../../types';
import {CompositeFigure, ImageCharacter, ImageFigure, customHalfWidth} from './custom';
import generated from '../../generated/assets.json';
import {Animal,animalWidth} from './Fauna';
import {Legend,special} from './Legends';
import {FaceCtx} from './parts';
import {Bhakt, Bhaktin, Brahma, Daitya, Devi, FigureProps, Ganesha, Hanuman, Krishna, Ram, Ravan, Rishi, Shiva, Vishnu, resolveDevi} from './figures';

// ============================================================
//  पात्रों का रजिस्टर।
//  नया पात्र: figures.tsx में बनाएँ → यहाँ जोड़ें → types.ts और catalog.json में id जोड़ें।
//  अपनी असली artwork (PNG/SVG) लगानी हो: component की जगह अपना कंपोनेंट दें
//  जो <image href={staticFile('art/ram.png')} .../> लौटाए (पैर (0,0) पर, ऊँचाई ~480)।
// ============================================================

type Aura = 'divine' | 'dark' | 'calm' | 'none';
type Entry = {
  component: React.FC<FigureProps & {opts?: CharacterRef['devi']}>;
  name: string;
  aura: Aura;
  mood: Mood; // स्वाभाविक भाव
  halfWidth: number; // चौड़ाई का आधा (स्क्रीन पर फ़िट करने के लिए)
  gender: 'male' | 'female';
};

export const CHARACTERS: Record<BuiltinCharacterId, Entry> = {
  ram: {component: Ram, name: 'श्री राम', aura: 'divine', mood: 'calm', halfWidth: 190, gender: 'male'},
  krishna: {component: Krishna, name: 'श्री कृष्ण', aura: 'divine', mood: 'calm', halfWidth: 190, gender: 'male'},
  vishnu: {component: Vishnu, name: 'विष्णु जी', aura: 'divine', mood: 'calm', halfWidth: 170, gender: 'male'},
  shiva: {component: Shiva, name: 'शिव जी', aura: 'divine', mood: 'calm', halfWidth: 170, gender: 'male'},
  hanuman: {component: Hanuman, name: 'हनुमान जी', aura: 'divine', mood: 'calm', halfWidth: 190, gender: 'male'},
  ganesha: {component: Ganesha, name: 'गणेश जी', aura: 'divine', mood: 'calm', halfWidth: 130, gender: 'male'},
  brahma: {component: Brahma, name: 'ब्रह्मा जी', aura: 'divine', mood: 'calm', halfWidth: 130, gender: 'male'},
  devi: {component: Devi, name: 'देवी माँ', aura: 'divine', mood: 'calm', halfWidth: 140, gender: 'female'},
  ravana: {component: Ravan, name: 'रावण', aura: 'dark', mood: 'angry', halfWidth: 285, gender: 'male'},
  daitya: {component: Daitya, name: 'दैत्य', aura: 'dark', mood: 'angry', halfWidth: 200, gender: 'male'},
  rishi: {component: Rishi, name: 'ऋषि', aura: 'calm', mood: 'calm', halfWidth: 130, gender: 'male'},
  male_devotee: {component: Bhakt, name: 'भक्त', aura: 'none', mood: 'calm', halfWidth: 80, gender: 'male'},
  female_devotee: {component: Bhaktin, name: 'भक्तिन', aura: 'none', mood: 'calm', halfWidth: 80, gender: 'female'},
};

const DEVI_NAMES: Record<string, string> = {sita: 'माता सीता', parvati: 'माता पार्वती', lakshmi: 'माता लक्ष्मी', durga: 'माँ दुर्गा', saraswati: 'माँ सरस्वती'};

// ---------- v3: बाहर से आए पात्र ----------
// 1) script.json का "characters"  2) custom/characters/*.json  3) public/art/characters/*.png
// (2 और 3 को pipeline/assets.mjs → src/generated/assets.json में लिखता है)
type GenChar =
  | {kind:'animal'; name:string; gender:'male'|'female'; category:string; shape:string}
  | {kind: 'custom'; def: CustomCharacter}
  | ({kind: 'image'; name?: string; gender?: 'male' | 'female'; aura?: Aura; mood?: Mood; halfWidth?: number} & ImageCharacter);
const GENERATED = (generated as {characters: Record<string, GenChar>}).characters ?? {};

export const CustomCharsCtx = createContext<Record<string, CustomCharacter>>({});

type Resolved = {render: (frame: number, ref: CharacterRef) => React.ReactNode; name: string; aura: Aura; mood: Mood; halfWidth: number; gender: 'male' | 'female'};

const resolveChar = (id: CharacterId, inline: Record<string, CustomCharacter>): Resolved => {
  const builtin = CHARACTERS[id as BuiltinCharacterId];
  if (builtin) {
    const Fig = builtin.component;
    return {...builtin, render: (frame, ref) => <Fig frame={frame} opts={id === 'devi' ? resolveDevi(ref.devi) : undefined} />};
  }
  const g = GENERATED[id];
  if (g?.kind==='animal' && !inline[id]) {
    return {render: frame => <Animal id={id} frame={frame}/>, name:g.name,
      gender:g.gender, aura:'none', mood:'calm', halfWidth:animalWidth(id)};
  }
  const def = inline[id] ?? (g?.kind === 'custom' ? g.def : undefined);
  if (def) {
    return {
      render: (frame) => special.includes(id) || def.companion
        ? <Legend frame={frame} id={id} def={def}/> : <CompositeFigure frame={frame} def={def}/>,
      name: def.name ?? id,
      aura: def.aura ?? 'none',
      mood: def.mood ?? 'calm',
      halfWidth: def.companion ? 270 : customHalfWidth(def),
      gender: def.gender ?? 'male',
    };
  }
  if (g?.kind === 'image') {
    return {render: () => <ImageFigure img={g} />, name: g.name ?? id, aura: g.aura ?? 'none', mood: g.mood ?? 'calm', halfWidth: g.halfWidth ?? 200, gender: g.gender ?? 'male'};
  }
  return resolveChar('male_devotee', inline);
};

const nameOf = (ref: CharacterRef, r: Resolved) => ref.label ?? (ref.id === 'devi' && ref.devi?.preset ? DEVI_NAMES[ref.devi.preset] : r.name);

// सीन में: const look = useCharLookup();  look.name(ref), look.fit(id, maxScale, maxHalfWidth)
export const useCharLookup = () => {
  const inline = useContext(CustomCharsCtx);
  return {
    name: (ref: CharacterRef) => nameOf(ref, resolveChar(ref.id, inline)),
    fit: (id: CharacterId, maxScale: number, maxHalfWidth: number) => Math.min(maxScale, maxHalfWidth / resolveChar(id, inline).halfWidth),
  };
};

export const allGeneratedCharacterIds = () => Object.keys(GENERATED);

// पुराने code के लिए (सिर्फ़ built-in + generated)
export const characterName = (ref: CharacterRef) => nameOf(ref, resolveChar(ref.id, {}));

// प्रभामंडल: divine = घूमती सुनहरी किरणें, dark = लाल-काली धड़कती आभा, calm = शांत सफ़ेद घेरा
const Halo: React.FC<{frame: number; kind: Aura; big?: boolean; uid: string}> = ({frame, kind, big, uid}) => {
  if (kind === 'none') return null;
  const r = big ? 150 : 96;
  if (kind === 'dark') {
    const p = 1 + Math.sin(frame / 7) * 0.06;
    return (
      <g transform="translate(0, -300)">
        <defs>
          <radialGradient id={`dark${uid}`}>
            <stop offset="0%" stopColor="#ff1744" stopOpacity={0.5} />
            <stop offset="55%" stopColor="#6a0080" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse rx={r * 2 * p} ry={r * 2.3 * p} fill={`url(#dark${uid})`} />
      </g>
    );
  }
  if (kind === 'calm') {
    const p = Math.sin(frame / 20);
    return (
      <g transform="translate(0, -330)">
        <circle r={110 + p * 8} fill="#ffffff" opacity={0.18} />
        <circle r={80 + p * 5} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.45} />
      </g>
    );
  }
  return (
    <g transform="translate(0, -340)">
      <defs>
        <radialGradient id={`halo${uid}`}>
          <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.95} />
          <stop offset="60%" stopColor="#ffc94a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffb300" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`rotate(${frame * 0.6})`} opacity={0.5}>
        {Array.from({length: 16}, (_, i) => (
          <path key={i} d={`M 0 0 L ${r * 1.9} -10 L ${r * 1.9} 10 Z`} fill="#ffe082" transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      <circle r={r * (1 + Math.sin(frame / 15) * 0.03)} fill={`url(#halo${uid})`} />
      <circle r={r * 0.72} fill="none" stroke="#ffd54f" strokeWidth={5} opacity={0.9} />
    </g>
  );
};

// किसी भी पात्र को मंच पर रखने का तरीका
export const CharacterView: React.FC<{
  character: CharacterRef;
  x: number;
  y: number; // पैरों की जगह
  scale?: number;
  flip?: boolean;
  talk?: number; // 0–1 होंठ कितने खुले (बोलते समय)
  dim?: number; // 0–1, बोल न रहे पात्र को धुँधला करने के लिए
  speaking?: boolean; // बोलने वाली मुद्रा (जैसे कृष्ण बाँसुरी नीचे कर लेते हैं)
  delay?: number;
}> = ({character, x, y, scale = 1, flip, talk = 0, dim = 0, speaking, delay = 0}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const inline = useContext(CustomCharsCtx);
  const entry = resolveChar(character.id, inline);
  const local = Math.max(0, frame - delay);
  // साँस: scaleY 1.0 → 1.015 (पैरों से)
  const breath = 1 + 0.0075 * (1 + Math.sin(local / 18));
  const s = scale * (1 - 0.05 * dim);
  const bright = 1 - 0.3 * dim;
  const mood = character.mood ?? entry.mood;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <filter id={`dim${uid}`}>
          <feComponentTransfer>
            <feFuncR type="linear" slope={bright} />
            <feFuncG type="linear" slope={bright} />
            <feFuncB type="linear" slope={bright} />
          </feComponentTransfer>
        </filter>
      </defs>
      <g transform={`scale(${flip ? -s : s}, ${s * breath})`} filter={dim > 0.01 ? `url(#dim${uid})` : undefined}>
        <Halo frame={local} kind={entry.aura} big={character.id === 'ravana'} uid={uid} />
        <FaceCtx.Provider value={{mood, talk, frame: local, speaking: speaking ?? talk > 0}}>
          {entry.render(local, character)}
        </FaceCtx.Provider>
      </g>
    </g>
  );
};

// स्क्रीन पर फ़िट होने लायक़ scale
export const fitScale = (id: CharacterId, maxScale: number, maxHalfWidth: number) => Math.min(maxScale, maxHalfWidth / resolveChar(id, {}).halfWidth);
