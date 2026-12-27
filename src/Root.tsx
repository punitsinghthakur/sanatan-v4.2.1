import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {BackgroundGallery, CharacterGallery, HorrorGallery, IconGallery, galleryHeights} from './Gallery';
import {resolveScript} from './resolve';
import {VIDEO} from './theme';
import type {ResolvedScript, VideoScript} from './types';
import script from '../script.json';

export const RemotionRoot: React.FC = () => (
  <>
    {/* मुख्य वीडियो। दूसरी स्क्रिप्ट: --props=examples/xyz.json */}
    <Composition
      id="Video"
      component={Video}
      defaultProps={script as unknown as ResolvedScript}
      calculateMetadata={async ({props}) => resolveScript(props as VideoScript)}
      durationInFrames={300}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    {/* लाइब्रेरी देखने के लिए */}
    <Composition id="CharacterGallery" component={CharacterGallery} defaultProps={{page: 0}} durationInFrames={150} fps={30} width={1980} height={1720} calculateMetadata={() => ({height: galleryHeights().characters})} />
    <Composition id="BackgroundGallery" component={BackgroundGallery} durationInFrames={150} fps={30} width={2520} height={1280} calculateMetadata={() => ({height: galleryHeights().backgrounds})} />
    <Composition id="HorrorGallery" component={HorrorGallery} durationInFrames={150} fps={30} width={1440} height={1280} />
    <Composition id="IconGallery" component={IconGallery} durationInFrames={30} fps={30} width={1350} height={1180} />
  </>
);
