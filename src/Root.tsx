import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
export const Root:React.FC=()=>(<>
 <Composition id="Bulan" component={Video} durationInFrames={1395} fps={30} width={720} height={1280}/>
 <Composition id="BulanPreview" component={Video} durationInFrames={1395} fps={30} width={720} height={1280}/>
</>);
