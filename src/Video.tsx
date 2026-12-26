import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {CAPS} from './captions';

const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const seg=(t:number,a:number,b:number)=>clamp((t-a)/(b-a));
const ease=(x:number)=>x*x*(3-2*x);
const stars=Array.from({length:110},(_,i)=>({x:Math.abs(Math.sin(i*127.1)*43758.5)%1*720,y:Math.abs(Math.sin(i*311.7)*12543.2)%1*640,r:1+(i%3)*0.7,p:i*0.7}));

const Moon:React.FC<{x:number;y:number;r:number;t:number}> = ({x,y,r,t})=>(
 <g>
  <circle cx={x} cy={y} r={r*1.55} fill="#ffeeb8" opacity={0.14+0.03*Math.sin(t*2)}/>
  <circle cx={x} cy={y} r={r*1.25} fill="#fff3c4" opacity={0.18}/>
  <circle cx={x} cy={y} r={r} fill="#fff6d8" stroke="#e8cf8f" strokeWidth={4}/>
  <circle cx={x-r*0.35} cy={y-r*0.2} r={r*0.18} fill="#ead9a8"/>
  <circle cx={x+r*0.3} cy={y+r*0.25} r={r*0.13} fill="#ead9a8"/>
  <circle cx={x+r*0.45} cy={y-r*0.4} r={r*0.1} fill="#ead9a8"/>
  <circle cx={x-r*0.15} cy={y+r*0.5} r={r*0.09} fill="#ead9a8"/>
  {/* sleepy face */}
  <path d={`M ${x-r*0.42} ${y-r*0.05} q ${r*0.14} ${r*0.12} ${r*0.28} 0`} stroke="#8a6d2f" strokeWidth={5} fill="none" strokeLinecap="round"/>
  <path d={`M ${x+r*0.14} ${y-r*0.05} q ${r*0.14} ${r*0.12} ${r*0.28} 0`} stroke="#8a6d2f" strokeWidth={5} fill="none" strokeLinecap="round"/>
  <path d={`M ${x-r*0.12} ${y+r*0.32} q ${r*0.12} ${r*0.1} ${r*0.24} 0`} stroke="#8a6d2f" strokeWidth={5} fill="none" strokeLinecap="round"/>
 </g>);

const Tree:React.FC<{x:number;y:number;s:number}> = ({x,y,s})=>(
 <g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x={-7} y={-70} width={14} height={75} rx={6} fill="#3a2a1c"/>
  <circle cx={0} cy={-105} r={48} fill="#123d2c"/><circle cx={-38} cy={-78} r={34} fill="#175238"/><circle cx={38} cy={-78} r={34} fill="#0f3527"/>
  <circle cx={-18} cy={-118} r={5} fill="#ffd76a" opacity={0.8}/><circle cx={22} cy={-92} r={4} fill="#ffd76a" opacity={0.7}/>
 </g>);

const House:React.FC<{x:number;y:number;s:number;c:string}> = ({x,y,s,c})=>(
 <g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x={-62} y={-82} width={124} height={86} rx={6} fill={c}/>
  <path d="M -78 -80 L 0 -142 L 78 -80 Z" fill="#4a2c2c"/>
  <rect x={-16} y={-48} width={32} height={52} rx={4} fill="#2b1d16"/>
  <rect x={-48} y={-62} width={26} height={26} rx={3} fill="#ffd76a"/><rect x={24} y={-62} width={26} height={26} rx={3} fill="#ffca55"/>
  <path d="M -48 -49 h26 M -35 -62 v26 M 24 -49 h26 M 37 -62 v26" stroke="#7a5520" strokeWidth={3}/>
 </g>);

const Rider:React.FC<{x:number;y:number;t:number;look:number;stop:number}> = ({x,y,t,look,stop})=>{
 const bob=Math.sin(t*14)*3*(1-stop), rot=t*9*(1-stop), lean=Math.sin(t*0.9)*3*(1-stop);
 return (<g transform={`translate(${x} ${y+bob}) rotate(${lean})`}>
  {/* headlight beam */}
  <path d="M 118 -78 L 360 -28 L 360 42 L 118 -38 Z" fill="#ffe9a3" opacity={0.20}/>
  {/* wheels */}
  {[-92,104].map((wx,i)=>(<g key={i} transform={`translate(${wx} 0)`}>
    <circle r={44} fill="#151a24" stroke="#05070c" strokeWidth={10}/>
    <g transform={`rotate(${rot*57})`} stroke="#aeb9c9" strokeWidth={5}>{[0,60,120].map(a=><line key={a} x1={-34} y1={0} x2={34} y2={0} transform={`rotate(${a})`}/>)}</g>
    <circle r={9} fill="#d7dee9"/></g>))}
  {/* bike body */}
  <path d="M -92 0 L -38 -58 L 42 -58 L 104 0 M -38 -58 L -8 0 L 42 -58 M 42 -58 L 84 -96" stroke="#e4572e" strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M -70 -72 Q -18 -88 38 -72 L 30 -54 L -58 -54 Z" fill="#f2a03d"/>
  <rect x={-88} y={-82} width={58} height={16} rx={8} fill="#222"/>
  <path d="M 84 -96 L 116 -108 M 92 -84 L 124 -78" stroke="#d7dee9" strokeWidth={9} strokeLinecap="round"/>
  <circle cx={122} cy={-72} r={15} fill="#fff2b0" stroke="#e8b93e" strokeWidth={5}/>
  {/* stickman rider: thick merged silhouette, orange jacket */}
  <path d="M -34 -78 L -6 -142" stroke="#f2762e" strokeWidth={30} strokeLinecap="round"/>
  <path d="M -6 -136 L 52 -104 L 92 -98" stroke="#f2762e" strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M -30 -80 L 18 -44 L 6 -2" stroke="#26436b" strokeWidth={21} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M -38 -78 L -66 -38 L -84 -4" stroke="#1d3557" strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  {/* head + helmet */}
  <g transform={`translate(${2+look*8} -168) rotate(${look*10})`}>
    <circle r={34} fill="#ffd9b3"/>
    <path d="M -37 -6 A 37 37 0 0 1 37 -6 L 37 2 L -37 2 Z" fill="#e63946"/>
    <path d="M 6 -34 A 37 37 0 0 1 37 -6 L 8 -6 Z" fill="#ffb3ba" opacity={0.65}/>
    <circle cx={14+look*6} cy={12} r={4.5} fill="#222"/>
    <path d="M 8 24 q 10 6 20 0" stroke="#8a4b2a" strokeWidth={4} fill="none" strokeLinecap="round"/>
  </g>
 </g>);};

export const Video:React.FC=()=>{
 const f=useCurrentFrame(), t=f/30;
 const cap=CAPS.find(c=>t>=c[0]&&t<c[1]+0.15);
 const capPop=cap?ease(seg(t,cap[0],cap[0]+0.18)):0;
 // scene weights
 const diagram=ease(seg(t,12.4,13.2))*(1-ease(seg(t,23.8,24.6)));
 const parallax=ease(seg(t,24.0,24.8))*(1-ease(seg(t,36.2,37.0)));
 const heart=ease(seg(t,9.8,10.4))*(1-ease(seg(t,12.2,12.8)));
 const stop=ease(seg(t,5.9,6.4))*(1-ease(seg(t,7.6,8.2)));
 const turn=Math.sin(seg(t,4.5,5.9)*Math.PI);
 const look=clamp(seg(t,2.6,3.2))*(1-seg(t,8.4,9.2))+clamp(seg(t,31.5,32.2))*(1-seg(t,37,38));
 const speed=(1-stop)*(1-diagram*0.85);
 const roadOff=(t*420*speed)%180, treeOff=(t*330*speed)%360, houseOff=(t*120*speed)%520, mountOff=(t*14*speed)%720;
 const moonX=520+turn*55, moonY=250+Math.sin(t*0.8)*8;
 const zoom=1+diagram*0.04;
 return (<AbsoluteFill style={{background:'#0a1230',fontFamily:'Arial, Helvetica, sans-serif'}}>
  <Audio src={staticFile('voice.mp3')}/>
  <Audio src={staticFile('bed.mp3')} volume={0.35}/>
  <svg width={720} height={1280} viewBox="0 0 720 1280">
   <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070d2b"/><stop offset="0.55" stopColor="#14265c"/><stop offset="1" stopColor="#2b3a6e"/></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#232b3d"/><stop offset="1" stopColor="#11151f"/></linearGradient>
   </defs>
   <g transform={`translate(360 640) scale(${zoom}) translate(-360 -640)`}>
   <rect width={720} height={1280} fill="url(#sky)"/>
   {stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.35+0.4*Math.abs(Math.sin(t*1.5+s.p))}/>)}
   <Moon x={moonX} y={moonY} r={92} t={t}/>
   {/* mountains: almost still */}
   <g transform={`translate(${-mountOff} 0)`} fill="#1c2c52">
     {[0,720].map(o=><path key={o} d={`M ${o-40} 820 L ${o+150} 560 L ${o+300} 760 L ${o+430} 520 L ${o+600} 780 L ${o+760} 820 Z`}/>)}
   </g>
   <path d="M 392 520 L 430 470 L 468 520 L 448 505 L 430 522 L 412 505 Z" fill="#dfe9ff" opacity={0.85}/>
   {/* houses: slow */}
   <g>{[-1,0,1,2].map(i=>{const x=((i*520-houseOff)%1560+1560)%1560-260;return <House key={i} x={x} y={878} s={0.95} c={i%2?'#5b4a68':'#6b5540'}/>})}</g>
   <rect x={0} y={862} width={720} height={70} fill="#14301f"/>
   {/* trees: fast */}
   <g>{[-1,0,1,2,3].map(i=>{const x=((i*360-treeOff)%1440+1440)%1440-180;return <Tree key={i} x={x} y={958} s={1.05}/>})}</g>
   {/* road */}
   <path d="M 0 1280 L 0 1010 L 720 950 L 720 1280 Z" fill="url(#road)"/>
   <path d="M 0 1018 L 720 958" stroke="#ffd76a" strokeWidth={7}/>
   {[-1,0,1,2,3,4,5].map(i=>{const x=((i*180-roadOff)%1080+1080)%1080-180;return <path key={i} d={`M ${x} 1135 L ${x+96} 1122`} stroke="#f5f7fa" strokeWidth={13} strokeLinecap="round" opacity={0.9}/>})}
   <ellipse cx={330} cy={1088} rx={230} ry={26} fill="#000" opacity={0.35}/>
   <g transform="translate(-40 -120) scale(1.12)"><Rider x={300+turn*46} y={1042} t={t} look={look} stop={stop}/></g>
   {/* turn / stop signs */}
   {turn>0.15&&<g opacity={turn}><circle cx={118} cy={700} r={52} fill="#f2a03d" stroke="#fff" strokeWidth={7}/><path d="M 92 724 q 44 -6 44 -40 M 118 662 l 20 24 l -34 2" stroke="#222" strokeWidth={11} fill="none" strokeLinecap="round"/></g>}
   {stop>0.15&&<g opacity={stop}><path d="M 92 648 h56 l40 40 v56 l-40 40 h-56 l-40 -40 v-56 Z" fill="#d62828" stroke="#fff" strokeWidth={7}/><text x={120} y={728} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fff">STOP</text></g>}
   {/* heart joke */}
   {heart>0.02&&<g opacity={heart} transform={`translate(408 392) scale(${0.7+heart*0.3})`}>
     <path d="M 0 42 C -70 -18 -34 -78 0 -42 C 34 -78 70 -18 0 42Z" fill="#ff5d8f" stroke="#fff" strokeWidth={6}/>
     <line x1={-52} y1={-58} x2={52} y2={48} stroke="#fff" strokeWidth={13} strokeLinecap="round"/>
     <line x1={-52} y1={-58} x2={52} y2={48} stroke="#d62828" strokeWidth={7} strokeLinecap="round"/>
   </g>}
   {/* distance diagram */}
   {diagram>0.02&&<g opacity={diagram}>
     <rect x={46} y={392} width={628} height={392} rx={30} fill="#0b1738" opacity={0.88} stroke="#7fb2ff" strokeWidth={4}/>
     <circle cx={150} cy={588} r={72} fill="#2f80ed"/><path d="M 104 552 q 42 -30 84 4 q -20 34 -58 26 q -34 -6 -26 -30 M 128 632 q 44 22 78 -8 q -8 34 -48 34 q -34 0 -30 -26" fill="#56cc7a"/>
     <text x={150} y={700} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff">BUMI</text>
     <Moon x={578} y={560} r={52} t={t}/>
     <text x={578} y={700} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff">BULAN</text>
     <line x1={232} y1={588} x2={512} y2={588} stroke="#ffd76a" strokeWidth={6} strokeDasharray="16 13" strokeDashoffset={-t*60}/>
     <text x={372} y={500} textAnchor="middle" fontSize={47} fontWeight={900} fill="#ffd76a">384.000 km</text>
     <text x={372} y={548} textAnchor="middle" fontSize={29} fontWeight={700} fill="#dbeafe">= keliling bumi 9×</text>
     {/* angle lines */}
     <path d="M 150 588 L 578 560 M 196 640 L 578 560" stroke="#fff" strokeWidth={3} opacity={0.55}/>
     <text x={372} y={752} textAnchor="middle" fontSize={26} fill="#fff">jalan 10 km, sudutnya hampir sama</text>
   </g>}
   {/* parallax labels */}
   {parallax>0.02&&<g opacity={parallax} fontWeight={900}>
     {[[520,150,'BULAN · nempel','#ffd76a'],[170,610,'GUNUNG · diam','#bcd3ff'],[150,812,'RUMAH · lambat','#ffc4a3'],[540,900,'POHON · cepat','#9be7b0']].map(([x,y,txt,c],i)=>(
       <g key={i}><rect x={(x as number)-132} y={(y as number)-34} width={264} height={50} rx={25} fill="#0b1738" opacity={0.82}/><text x={x as number} y={(y as number)} textAnchor="middle" fontSize={25} fill={c as string}>{txt}</text></g>))}
   </g>}
   </g>
  </svg>
  {/* caption: center, slightly below middle */}
  {cap&&<div style={{position:'absolute',left:36,right:36,top:'84.5%',textAlign:'center',transform:`scale(${0.92+capPop*0.08})`,opacity:capPop}}>
    <span style={{display:'inline-block',background:'rgba(5,8,20,0.72)',borderRadius:22,padding:'16px 24px',color:'#fff',fontSize:40,lineHeight:1.18,fontWeight:900,textShadow:'0 3px 0 #000'}}>{cap[2]}</span>
  </div>}
  <div style={{position:'absolute',right:24,bottom:20,color:'rgba(255,255,255,0.75)',fontSize:24,fontWeight:700}}>ruang kertas</div>
 </AbsoluteFill>);
};
