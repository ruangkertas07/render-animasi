import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL, FPS} from './Video';
export const Root = () => (
  <Composition id="Sampel" component={Video} durationInFrames={TOTAL} fps={FPS} width={720} height={1280} />
);
