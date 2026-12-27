import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHARACTERS, CharacterView, allGeneratedCharacterIds, characterName} from './library/characters';
import {BACKGROUNDS, IMAGE_BACKGROUNDS, backgroundInfo} from './library/backgrounds';
import {Stage} from './library/stage';
import type {BackgroundId, CharacterId, CharacterRef} from './types';
import {FONT} from './theme';
import {ICONS, IconSvg} from './library/icons';
import {ChannelCtx} from './themeContext';
import {HORROR_CHARACTERS} from './library/horror/characters';
import {HORROR_BACKGROUNDS} from './library/horror/backgrounds';
import './fonts';

// लाइब्रेरी की सब चीज़ें एक नज़र में (npm run studio → CharacterGallery / BackgroundGallery)

// page: 30 पात्र प्रति पेज (studio में props से बदलें)
export const CharacterGallery: React.FC<{page?: number}> = ({page = 0}) => {
  const refs: CharacterRef[] = [
    ...(Object.keys(CHARACTERS) as CharacterId[]).filter((id) => id !== 'devi').map((id) => ({id})),
    ...(['sita', 'parvati', 'lakshmi', 'durga', 'saraswati'] as const).map((preset) => ({id: 'devi' as const, devi: {preset}})),
    ...allGeneratedCharacterIds().map((id) => ({id})),
  ].slice(page * 30, page * 30 + 30);
  const cellW = 330;
  const rowY = Array.from({length: Math.ceil(refs.length / 6)}, (_, i) => 520 + i * 540);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#fdf3e1, #f7d9a8)'}}>
      <svg width={1980} height={rowY.length * 540 + 100}>
        {refs.map((r, i) => (
          <CharacterView key={i} character={r} x={(i % 6) * cellW + cellW / 2} y={rowY[Math.floor(i / 6)]} scale={r.id === 'ravana' ? 0.52 : 0.82} />
        ))}
      </svg>
      {refs.map((r, i) => (
        <div key={i} style={{position: 'absolute', left: (i % 6) * cellW, top: rowY[Math.floor(i / 6)] + 8, width: cellW, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#5a1f0d'}}>
          {characterName(r)} <span style={{fontSize: 20, opacity: 0.6}}>({r.id === 'devi' ? `devi:${r.devi?.preset}` : r.id})</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const BackgroundGallery: React.FC = () => {
  const ids = [...Object.keys(BACKGROUNDS), ...Object.keys(IMAGE_BACKGROUNDS)] as BackgroundId[];
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {ids.map((id, i) => (
        <div key={id} style={{position: 'absolute', left: (i % 7) * 360, top: Math.floor(i / 7) * 640, width: 360, height: 640, overflow: 'hidden'}}>
          <div style={{width: 720, height: 1280, transform: 'scale(0.5)', transformOrigin: '0 0', position: 'relative'}}>
            <Stage background={id} camera="static" />
          </div>
          <div style={{position: 'absolute', bottom: 16, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: '#fff', textShadow: '0 2px 6px #000'}}>
            {backgroundInfo(id)?.name} ({id})
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// हॉरर: ऊपर हर बैकग्राउंड, नीचे हर पात्र
export const HorrorGallery: React.FC = () => (
  <ChannelCtx.Provider value={{theme: 'horror'}}>
    <AbsoluteFill style={{background: '#2a3a42'}}>
      {(Object.keys(HORROR_BACKGROUNDS) as (keyof typeof HORROR_BACKGROUNDS)[]).map((id, i) => (
        <div key={id} style={{position: 'absolute', left: i * 360, top: 0, width: 360, height: 640, overflow: 'hidden'}}>
          <div style={{width: 720, height: 1280, transform: 'scale(0.5)', transformOrigin: '0 0', position: 'relative'}}>
            <Stage background={id} camera="static" />
          </div>
        </div>
      ))}
      <svg width={1440} height={640} style={{position: 'absolute', top: 640}}>
        {(Object.keys(HORROR_CHARACTERS) as CharacterId[]).map((id, i) => (
          <CharacterView key={id} character={{id}} x={180 + i * 360} y={590} scale={1.15} />
        ))}
      </svg>
    </AbsoluteFill>
  </ChannelCtx.Provider>
);

export const characterGalleryPages = () => Math.ceil((Object.keys(CHARACTERS).length - 1 + 5 + allGeneratedCharacterIds().length) / 30);
export const galleryHeights = () => {
  const chars = 30;
  const bgs = Object.keys(BACKGROUNDS).length + Object.keys(IMAGE_BACKGROUNDS).length;
  return {characters: Math.ceil(chars / 6) * 540 + 100, backgrounds: Math.ceil(bgs / 7) * 640};
};

export const IconGallery: React.FC = () => (
  <AbsoluteFill style={{background: '#fdf3e1', padding: 30, display: 'flex', flexWrap: 'wrap', flexDirection: 'row', alignContent: 'flex-start', gap: 18}}>
    {Object.entries(ICONS).map(([id, ic]) => (
      <div key={id} style={{width: 200, height: 210, background: '#fff', borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 0 rgba(0,0,0,0.12)'}}>
        <IconSvg id={id} size={120} />
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 22, color: '#5a1f0d'}}>{ic.name}</div>
        <div style={{fontFamily: FONT, fontSize: 18, color: '#8d6e63'}}>{id}</div>
      </div>
    ))}
  </AbsoluteFill>
);
