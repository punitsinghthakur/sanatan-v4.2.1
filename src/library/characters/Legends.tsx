import React, {useContext} from 'react';
import {FaceCtx} from './parts';
import {CompositeFigure} from './custom';
import type {CustomCharacter} from '../../types';
import {Animal,CrownBand} from './Fauna';

const gold='#ffc644', maroon='#881c34', ivory='#fff6d5';
export const special=['jagannath','balarama_puri','subhadra_puri','khatu_shyam','rahu','ketu','hayagriva'];

export const Legend: React.FC<{id:string;def:CustomCharacter;frame:number}>=({id,def,frame})=>{
 const {talk}=useContext(FaceCtx);
 const color=def.skin, dress=def.outfitColor;
 const sub=id==='subhadra_puri';
 if(['jagannath','balarama_puri','subhadra_puri','khatu_shyam'].includes(id)){
  const shyam=id==='khatu_shyam';
  return <g transform={`translate(0 -274) scale(${sub?.84:1})`}>
   {!sub&&!shyam&&[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
    <path d="M54 107 L120 102 149 60" stroke={color} strokeWidth={40} fill="none"/>
    <path d="M118 80 L148 99" stroke={gold} strokeWidth={15}/>
   </g>)}
   <path d="M-75 40H75L116 258H-116Z" fill={dress} stroke={maroon} strokeWidth={5}/>
   {[0,1,2].map(n=><path key={n} d={`M-92 ${119+n*38}Q0 ${238+n*29} 92 ${119+n*38}`} fill="none" stroke={n===1?maroon:gold} strokeWidth={12}/>)}
   <rect x={-136} y={243} width={272} height={27} rx={6} fill={maroon} stroke={gold} strokeWidth={5}/>
   <circle r={117} fill={maroon} stroke={gold} strokeWidth={8}/>
   {Array.from({length:28},(_,n)=><circle key={n} transform={`rotate(${n*360/28})`} cy={-115} r={11} fill={[ivory,'#e45449',gold,'#ffa762'][n%4]}/>)}
   <circle r={101} fill={color}/>
   {[-1,1].map(d=><g key={d} transform={`translate(${d*48} 0)`}><ellipse rx={38} ry={shyam?17:34} fill="white" stroke={maroon} strokeWidth={5}/><circle r={shyam?13:20} fill="#1c1720"/></g>)}
   <path d="M-16 -88Q0 -9 16 -88" stroke={gold} fill="none" strokeWidth={8}/>
   <circle cy={-69} r={7} fill="#dc272a"/>
   <path d={`M-53 43 Q0 ${68+talk*16} 53 43Q0 ${99+talk*16} -53 43Z`} fill="#e23b36" stroke={ivory} strokeWidth={3}/>
   {shyam&&<><path d="M-90 26Q-106 127 0 146Q106 127 90 26Q0 125 -90 26M0 38Q-54 18 -79 40Q-49 61 0 38Q43 61 79 40Q42 18 0 38" fill="#302231"/><ellipse cx={50} cy={-139} rx={26} ry={59} fill="#168665" transform="rotate(21 50 -139)"/><circle cx={57} cy={-167} r={16} fill="#2838a1"/></>}
   <g transform="translate(0 -99) scale(2.15)"><CrownBand/></g>
  </g>
 }
 return <>
  {id==='ketu'&&<path d="M0 -205Q142 -129 2 -66C-138 -20 120 11 133 -44Q43 -5 28 -28Q178 -125 0 -205" fill="#348172" stroke={gold} strokeWidth={4}/>}
  <svg x={-219} y={-530} width={438} height={id==='rahu'?297:id==='ketu'?354:540} overflow="hidden">
   <g transform="translate(219 530)"><CompositeFigure def={def} frame={frame}/></g>
  </svg>
  {id==='rahu'&&<ellipse cy={-233} rx={68} ry={12} fill="#553457" stroke={gold} strokeWidth={5}/>}
  {id==='hayagriva'&&<g transform="translate(0 -338)">
    <path d="M-38 -2L-53 -66L-17 -28H17L53 -66L38 -2L22 60H-22Z" fill={color} stroke="#bf905d" strokeWidth={3}/>
    {[-1,1].map(d=><circle key={d} cx={d*21} cy={-6} r={6} fill="#271d28"/>)}
    <ellipse cy={45} rx={32} ry={22} fill="#e6ae8b"/><path d="M-14 39h5M9 39h5" stroke={maroon} strokeWidth={6}/>
    <ellipse cy={56} rx={11} ry={2+talk*6} fill={maroon}/><g transform="translate(0 -30)"><CrownBand/></g>
  </g>}
  {def.companion&&<g transform="translate(158 -6) scale(-.46 .46)"><Animal id={def.companion} frame={frame}/></g>}
 </>
};
