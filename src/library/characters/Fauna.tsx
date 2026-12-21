import React, {useContext} from 'react';
import {FaceCtx} from './parts';
import catalogue from '../../../custom/fauna.json';

const animals: Record<string,string[]> = Object.assign({}, ...Object.values(catalogue));
const ink='#322437',cream='#fff2d4',gold='#ffbe32',red='#c9392b';
const list=(n:number)=>Array.from({length:n},(_,i)=>i);

function Eye({x,y,r=8}:{x:number;y:number;r?:number}){
 const {frame,mood}=useContext(FaceCtx);
 return <g transform={`translate(${x} ${y})`}>
  <g transform={`scale(1 ${frame%107>102?.12:1})`}>
   <circle r={r+3} fill={cream}/><circle cx={1} r={r} fill={ink}/><circle cx={r*.4} cy={-r*.4} r={r*.34} fill="white"/>
  </g>
  {mood==='angry'&&<path d="M-13 -16L12 -8" stroke={ink} strokeWidth={5}/>}
 </g>
}

export function CrownBand(){
 return <g stroke="#a6511d" strokeWidth={2}>
  <path d="M-32 0L-39 -34L-17 -22L0 -49L17 -22L39 -34L32 0Z" fill={gold}/>
  <rect x={-36} y={-10} rx={5} width={72} height={14} fill="#ffe885"/>
  <path d="M0 -35L9 -22L0 -13L-9 -22Z" fill={red}/>
 </g>
}

function Beast({id,k,c,a,f}:{id:string;k:string;c:string;a:string;f:number}){
 const {talk}=useContext(FaceCtx);
 const has=(...tags:string[])=>tags.includes(k);
 const cattle=has('cow','calf','bull','buffalo','goat','sheep');
 const hoof=cattle||has('horse','donkey','deer','doe','camel','giraffe');
 const jumbo=k==='elephant', horse=has('horse','donkey','camel','giraffe');
 const h=k==='giraffe'?207:horse?93:hoof?56:jumbo?32:30;
 const y=hoof?-145:-115;
 const thick=jumbo?45:hoof?20:29;
 const tail=Math.sin(f/13)*10;
 const spots=has('deer','doe','leopard','giraffe','calf','cow');
 const soft=has('rabbit','mouse','monkey','squirrel','bear','lion','leopard','tiger');
 const sacred=['nandi','airavat','kamdhenu','uchchaihshravas','mushak'].includes(id);
 const ear=k==='rabbit'?97:k==='donkey'?72:46;
 const headColor=k==='monkey'?a:c;
 return <g transform={`translate(-15 ${y})`}>
  <g transform={`rotate(${tail} -92 -10)`}>
   {has('fox','wolf','squirrel')?<><path d="M-80 2 Q-182 30 -182 -107 Q-151 -51 -104 -48Q-55 -37 -80 2" fill={c}/><path d="M-182 -107 Q-162 -74 -137 -61 L-153 -58 L-148 -43 L-173 -53Z" fill={a}/></>:
    k!=='rabbit'&&<path d={has('monkey','cat','lion','tiger','leopard','mouse')?'M-80 0 C-167 58 -205 -76 -151 -85 Q-115 -88 -130 -52':'M-85 -20 Q-133 -22 -138 59'} fill="none" stroke={k==='mouse'?a:c} strokeWidth={k==='mouse'?6:13}/>}
   {hoof&&<path d="M-138 42Q-170 69 -133 86L-124 62Z" fill={a}/>}
  </g>
  {[-54,76,-81,45].map((x,i)=><g key={i} transform={`translate(${x} 12)`}>
   <path d={`M0 0 Q${x<0?-16:5} ${-y*.5} 0 ${-y-25}`} stroke={c} strokeWidth={thick} fill="none"/>
   <path d={`M0 0 Q${x<0?-16:5} ${-y*.5} 0 ${-y-25}`} stroke={ink} opacity={i<2?.28:0} strokeWidth={thick} fill="none"/>
   <rect x={-thick*.57} y={-y-32} width={thick*1.3} height={20} rx={hoof?5:10} fill={hoof?ink:i<2?a:c}/>
  </g>)}
  {k==='camel'&&<path d="M-97 0Q-68 -181 31 -25Z" fill={c}/>}
  {k==='bull'&&<ellipse cx={36} cy={-46} rx={43} ry={36} fill={c}/>}
  <ellipse cx={-9} rx={jumbo?119:104} ry={jumbo?86:65} fill={c}/>
  <path d="M-103 28Q-13 65 79 22Q2 101 -103 28" fill={ink} opacity={.14}/>
  {k==='sheep'&&list(13).map(i=><circle key={i} cx={-10+89*Math.cos(i*.49)} cy={52*Math.sin(i*.49)} r={25} fill={c}/>)}
  {spots&&list(11).map(i=><ellipse key={i} cx={-85+i%5*31+Math.floor(i/5)*9} cy={-28+Math.floor(i/5)*28} rx={k==='cow'?13:7} ry={k==='cow'?11:5} fill={a}/>)}
  {(k==='tiger'||id==='zebra')&&list(7).map(i=><path key={i} d={`M${-90+i*22} ${-63+Math.pow(i-3,2)*2} l16 0 -4 ${i%2?48:73} Z`} fill={a}/>)}
  {k==='squirrel'&&[0,13,26].map(n=><path key={n} d={`M-95 ${-18+n} q53 -32 121 -5`} fill="none" stroke={a} strokeWidth={6}/>)}
  {horse&&<path d={`M8 -24 Q29 ${-h-50} 90 ${-h-40} L81 -20Z`} fill={a}/>}
  <path d={`M49 0L88 ${-h}`} fill="none" stroke={c} strokeWidth={horse?63:80}/>
  {k==='giraffe'&&list(5).map(i=><circle key={i} r={11} cx={58+i*6} cy={-59-i*28} fill={a}/>)}
  {id==='kamdhenu'&&<path d="M15 -8Q-95 -173 -148 -110L-98 -80L-125 -77L-72 -42L-97 -41Q-48 -4 15 -8" fill={cream} stroke={gold} strokeWidth={4}/>}
  {sacred&&<g><path d="M-75 -54Q-20 -77 26 -50L14 20L-29 45L-75 19Z" fill={red} stroke={gold} strokeWidth={7}/><path d="M-28 -39L-4 -9L-28 21L-52 -9Z" fill="#177778" stroke={gold} strokeWidth={4}/><circle cx={-29} cy={46} r={9} fill={gold}/></g>}
  <g transform={`translate(94 ${-h}) rotate(${Math.sin(f/15)*3})`}>
   {k==='lion'&&list(14).map(i=><ellipse key={i} transform={`rotate(${i*360/14})`} cy={-51} rx={29} ry={42} fill={a}/>)}
   {jumbo?<ellipse cx={-39} cy={3} rx={54} ry={66} fill={a} stroke={c} strokeWidth={8}/>:soft?[-1,1].map(d=><ellipse key={d} cx={d*32} cy={-42} rx={19} ry={k==='rabbit'?72:21} fill={c} stroke={a} strokeWidth={6}/>):<path d={`M-38 -12L-57 ${-ear-24}L-4 -38L31 ${-ear-20}L40 -7`} fill={c} stroke={a} strokeWidth={4}/>}
   {k==='dog'&&<ellipse cx={-42} cy={6} rx={20} ry={51} fill={a}/>}
   {(cattle||has('deer','giraffe'))&&[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
    <path d={k==='deer'?'M20 -32Q54 -71 39 -120M41 -91L19 -104M40 -68L68 -97':k==='buffalo'||id==='ram_sheep'?'M18 -30C94 -21 103 -84 61 -78Q42 -76 57 -59':'M18 -30Q41 -42 38 -84'} fill="none" stroke={id==='nandi'?gold:ink} strokeWidth={k==='deer'?9:13}/>
   </g>)}
   <ellipse rx={jumbo?63:54} ry={horse?63:52} fill={headColor}/>
   {has('cat','tiger','leopard','lion')&&[-1,1].map(d=><path key={d} d={`M${d*53} -15l${-d*22} 6 ${d*20} 6`} fill={a}/>)}
   {sacred&&<><path d="M-12 -32Q3 -25 18 -32" stroke={cream} strokeWidth={5} fill="none"/><circle cx={3} cy={-23} r={5} fill={red}/></>}
   <Eye x={-11} y={-5}/><Eye x={31} y={-5}/>
   {jumbo?<><path d="M5 23Q-1 71 39 73Q21 57 22 26M34 25L72 55L56 21" fill={cream}/><path d={`M31 21 C15 132 97 104 98 ${44+tail}`} stroke={c} strokeWidth={28} fill="none"/><path d="M19 42L41 44M20 52L42 54" stroke={a} strokeWidth={3}/></>:<>
   <ellipse cx={22} cy={horse?43:27} rx={horse?40:33} ry={horse?31:22} fill={k==='boar'||cattle?'#eda789':cream}/>
   {hoof||k==='boar'?<><circle cx={10} cy={horse?39:24} r={4} fill={ink}/><circle cx={37} cy={horse?39:24} r={4} fill={ink}/></>:<path d="M11 15Q23 9 36 15L23 26Z" fill={ink}/>}
   <ellipse cx={23} cy={horse?55:36} rx={10} ry={2+8*talk} fill={ink}/>
   {k==='rhino'&&<path d="M35 21Q62 22 74 -30Q84 27 55 33Z" fill={cream}/>}
   {k==='boar'&&<path d="M-8 35Q-26 35 -23 9L4 40M44 40Q63 27 67 10Q71 40 44 40" fill={cream}/>}
   </>}
  </g>
 </g>
}

function Bird({id,k,c,a,f}:{id:string;k:string;c:string;a:string;f:number}){
 const {talk}=useContext(FaceCtx);
 const long=k==='crane'||k==='swan', owl=k==='owl', fan=k==='peacock';
 const y=k==='crane'?-163:-84;
 const h=long?144:fan?112:76;
 const bill=k==='crane'||k==='kingfisher'?85:k==='hornbill'?74:k==='duck'?54:35;
 const x=owl?0:fan?20:55;
 const wave=Math.sin(f/9);
 return <g transform={`translate(${fan||owl?0:-12} ${y})`}>
  {fan&&list(15).map(i=><g key={i} transform={`rotate(${(i-7)*(11+wave*.15)} 0 12)`}>
   <ellipse cy={-130} rx={35} ry={153} fill={i%2?a:'#087461'} stroke="#54b780" strokeWidth={3}/>
   <path d="M0 -10L0 -238" stroke="#a3cd53" strokeWidth={3}/>
   <ellipse cy={-234} rx={23} ry={33} fill={gold}/><ellipse cy={-229} rx={18} ry={26} fill="#0ac3c8"/><circle cy={-226} r={12} fill="#28308b"/>
  </g>)}
  {[-1,1].map(d=><path key={d} d={`M${d*21} 22L${d*27} ${-y-6}h23m-23 0l-10 3`} fill="none" stroke="#b76828" strokeWidth={8}/>)}
  {!owl&&!fan&&[0,1,2].map(i=><path key={i} transform={`rotate(${i*12+wave*3} -46 2)`} d={k==='fowl'?'M-37 0Q-134 -177 -163 -32Q-126 -90 -72 15Z':'M-15 -8L-157 -50Q-142 -4 -47 13Z'} fill={i%2?c:a}/>)}
  <ellipse rx={owl?69:93} ry={owl?74:62} fill={k==='duck'||k==='kingfisher'?a:c}/>
  <path d={`M${x-11} 4Q${x-50} ${-h*.53} ${x} ${-h}`} stroke={k==='vulture'?a:c} strokeWidth={long?37:50} fill="none"/>
  <g transform={`translate(${x} ${-h}) rotate(${wave*4})`}>
   {(fan||id==='bulbul')&&[-1,0,1].map(i=><g key={i}><path d={`M0 -26L${i*20} -65`} stroke={c} strokeWidth={4}/><circle cx={i*20} cy={-66} r={7} fill={c}/></g>)}
   {(k==='fowl'||id==='woodpecker')&&[0,1,2].map(n=><circle key={n} cx={-22+n*17} cy={-39} r={13} fill={red}/>)}
   {owl&&<path d="M-67 0L-82 -77L0 -35L82 -77L67 0" fill={c}/>}
   <circle r={owl?72:43} fill={k==='eagle'||k==='vulture'?a:c}/>
   {owl?[-1,1].map(d=><g key={d}><circle cx={29*d} cy={-6} r={30} fill={a}/><Eye x={29*d} y={-6} r={16}/></g>):<Eye x={14} y={-7} r={9}/>}
   <g transform={owl?'translate(-32 -4) scale(.63) rotate(68 32 10)':''} fill={k==='parrot'||id==='lapwing'?red:gold}>
    <path d={k==='eagle'||k==='parrot'?'M32 -8Q91 -2 62 40Q59 15 32 14Z':`M31 -7 Q${40+bill} ${k==='hornbill'?-30:0} ${40+bill} 13L31 14Z`}/>
    <path d={`M31 14L${34+bill} 14L33 29Z`} transform={`rotate(${talk*22} 31 14)`}/>
   </g>
   {id==='rajhans'||id==='garuda_bird'?<g transform="translate(-6 -37) scale(.76)"><CrownBand/></g>:null}
  </g>
  { (owl||fan?[-1,1]:[1]).map(d=><g key={d} transform={`scale(${d} 1) rotate(${wave*6} 18 -24)`}>
   <path d={owl||fan?'M23 -42 Q110 -54 64 41Q34 32 23 -42':'M24 -32 Q-18 -65 -102 -7 Q-35 55 24 -32'} fill={k==='duck'||k==='kingfisher'?c:a}/>
   {list(3).map(i=><path key={i} transform={`translate(0 ${i*10})`} d={owl||fan?'M44 -21Q56 -6 72 -21':'M-63 -15Q-41 -1 -16 -24'} stroke={cream} opacity=".52" strokeWidth={3} fill="none"/>)}
  </g>)}
 </g>
}

function Other({id,k,c,a,f}:{id:string;k:string;c:string;a:string;f:number}){
 const wave=Math.sin(f/11);
 const {talk}=useContext(FaceCtx);
 if(k==='cobra'||k==='snake'){
  const count=id==='sheshnag'?7:id==='kaliya_naag'?5:1;
  return <g>
   {list(count).map(i=>{
    const m=i-(count-1)/2;
    return <g key={i} transform={`translate(0 -64) rotate(${m*13+wave*3}) scale(${1-Math.abs(m)*.058})`}>
     <path d="M0 39Q-41 -25 0 -105L0 -207" stroke={c} strokeWidth={37} fill="none"/>
     {k==='cobra'&&<ellipse cy={-188} rx={count===1?65:31} ry={79} fill={c} stroke={a} strokeWidth={4}/>}
     <path d="M0 -196L0 -67" stroke={a} strokeWidth={25} strokeDasharray="11 2"/>
     <ellipse cy={-225} rx={32} ry={29} fill={c}/><Eye x={-14} y={-227} r={6}/><Eye x={14} y={-227} r={6}/>
     <path d={`M0 -203v${18+wave*6}l-6 8m6 -8l6 8`} fill="none" stroke={red} strokeWidth={4}/>
     {id==='sheshnag'&&<g transform="translate(0 -244) scale(.8)"><CrownBand/></g>}
    </g>})}
   {list(3).map(i=><ellipse key={i} cy={-22-i*26} rx={110-i*17} ry={21} fill={c} stroke={a} strokeWidth={4}/>)}
  </g>
 }
 if(k==='fish'||k==='dolphin')return <g transform={`translate(4 ${-150+wave*18}) rotate(${wave*6})`}>
  <path d="M-14 -39L-58 -117Q0 -110 37 -38M16 30L-40 104L-2 32" fill={a}/>
  <path d="M-73 0Q-133 -86 -190 -87Q-185 -20 -154 0Q-185 22 -190 86Q-130 72 -73 0Z" transform={`scale(1 ${1+wave*.2})`} fill={a}/>
  <path d="M-129 0Q45 -154 131 -11Q154 78 30 77Q-27 76 -129 0" fill={c}/>
  <path d="M-86 20 Q10 67 134 18Q82 120 -86 20" fill={cream} opacity=".72"/>
  {k==='fish'&&list(4).map(i=><path key={i} transform={`translate(${i*23} 0)`} d="M-56 -28Q-34 -17 -56 -5Q-34 7 -56 20" stroke={a} strokeWidth={4} fill="none"/>)}
  <path d="M48 -2Q28 62 -34 59Q-10 8 48 -2" fill={a}/>
  {id==='dolphin'&&<ellipse cx={137} cy={8} rx={40} ry={13} fill={c}/>}
  <Eye x={88} y={-17} r={13}/><ellipse cx={121} cy={15} rx={15} ry={3+talk*9} fill={ink}/>
  {id==='matsya'&&<g transform="translate(60 -60)"><CrownBand/></g>}
 </g>
 if(k==='turtle'||k==='snail'||k==='lizard'||k==='crocodile'){
  const snail=k==='snail',shell=k==='turtle'||snail;
  return <g transform="translate(-16 -57)">
   <path d="M130 -15Q-44 0 -173 -47Q-135 25 -40 36L99 31Z" fill={c}/>
   {!snail&&[-90,52].map(x=><path key={x} d={`M${x} 8l-12 31h30`} stroke={c} strokeWidth={25} fill="none"/>)}
   {shell?<><path d="M-123 0C-128 -168 78 -180 90 0Z" fill={a} stroke={c} strokeWidth={6}/>
   {snail?<path d="M-91 -15C-115 -143 63 -147 34 -50C9 20 -88 -58 -18 -78" stroke={cream} strokeWidth={10} fill="none"/>:
    <path d="M-112 -37L-63 -55L-38 -18L14 -18L36 -58L75 -43M-64 -55L-42 -100H8L36 -58" fill="none" stroke={cream} strokeWidth={5}/>}</>:
    <path d="M-113 -15l13 -25 14 12 15 -29 15 17 17 -25 20 21 20 -26 14 24 20 -18 23 27 23 -13 14 54 -160 8Z" fill={a}/>}
   <g transform={`translate(104 ${-30+wave*4})`}>
    <ellipse rx={45} ry={37} fill={c}/>
    {k==='crocodile'&&<><rect x={10} y={-10} width={100} height={46} rx={17} fill={c}/><path d="M28 10h72l-10 12 -10 -12 -10 12 -10 -12 -10 12 -10 -12" fill={cream} stroke={ink} strokeWidth={2}/></>}
    <Eye x={8} y={-14} r={10}/>{k!=='crocodile'&&<ellipse cx={26} cy={12} rx={13} ry={2+6*talk} fill={ink}/>}
    {id==='kurma'&&<g transform="translate(0 -35) scale(.8)"><CrownBand/></g>}
   </g>
  </g>
 }
 if(k==='frog')return <g transform="translate(0 -69)">
  <ellipse rx={116} ry={63} fill={c}/><ellipse rx={63} ry={61} fill={a}/>
  <ellipse cy={-54} rx={88} ry={52} fill={c}/>{[-1,1].map(d=><g key={d}><circle cx={d*48} cy={-90} r={32} fill={c}/><Eye x={48*d} y={-90} r={16}/></g>)}
  <path d="M-55 -51Q0 -15 55 -51" stroke={ink} strokeWidth={5} fill="none"/></g>
 return <g transform={`translate(0 ${k==='bee'||k==='butterfly'?-148+wave*20:-82})`}>
 {k==='scorpion'&&<path d="M0 -12C-211 -111 -51 -285 31 -155L7 -110" stroke={a} strokeWidth={30} strokeDasharray="24 5" fill="none"/>}
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}>
  {k==='bee'||k==='butterfly'?<g transform={`scale(${.82+.18*Math.sin(f/3)} 1)`}>
   <ellipse cx={82} cy={-36} rx={88} ry={56} transform="rotate(-34 82 -36)" fill={k==='bee'?'#bdeaf4':c} stroke={a} strokeWidth={6}/>
   {k==='butterfly'&&<><ellipse cx={72} cy={44} rx={60} ry={45} fill={a}/><circle cx={105} cy={-62} r={25} fill={a}/><circle cx={105} cy={-62} r={13} fill={cream}/><circle cx={79} cy={40} r={15} fill={gold}/></>}
  </g>:list(k==='ant'?3:4).map(i=><path key={i} d={`M22 ${i*15-30}L${136-i*22} ${-23+i*22}L${155-i*22} ${42+i*12}`} stroke={a} strokeWidth={9} fill="none"/>)}
  {(k==='crab'||k==='scorpion')?<><path d="M36 3L121 -47" stroke={a} strokeWidth={18}/><path d="M132 -38Q61 -42 94 -121L128 -81L158 -125Q196 -57 132 -38" fill={c}/></>:<path d="M0 -57Q12 -110 48 -111" stroke={ink} strokeWidth={5} fill="none"/>}
 </g>)}
 <ellipse rx={k==='crab'?91:36} ry={68} fill={c}/>
 {k==='bee'&&<path d="M-32 3H32M-28 29H28" stroke={a} strokeWidth={14}/>}
 <circle cy={-47} r={41} fill={c}/><Eye x={-16} y={-50}/><Eye x={16} y={-50}/>
 </g>
}

const small=['mouse','rabbit','squirrel','calf','cat','baby_elephant','chick','ant','bee','snail','butterfly','spider','scorpion','bumblebee','mushak'];
export const animalWidth=(id:string)=>small.includes(id)?155:240;
export const Animal:React.FC<{id:string;frame:number}>=({id,frame})=>{
 const [,k,col,accent]=animals[id];
 const props={id,k,c:'#'+col,a:'#'+accent,f:frame};
 const size=small.includes(id)?.62:id==='giraffe'?.92:1;
 const Fig=Object.prototype.hasOwnProperty.call(catalogue['पक्षी'],id)||['rajhans','garuda_bird'].includes(id)?Bird:
 Object.prototype.hasOwnProperty.call(catalogue['पशु'],id)||['nandi','kamdhenu','airavat','uchchaihshravas','mushak','suvarna_mrig'].includes(id)?Beast:Other;
 return <g transform={`scale(${size})`} strokeLinejoin="round" strokeLinecap="round">
  <ellipse cy={-3} rx={123} ry={13} fill="#32162a" opacity=".18"/>
  <Fig {...props}/>
 </g>
};
