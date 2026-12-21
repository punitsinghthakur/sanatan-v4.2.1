import React, {useContext} from 'react';
import {staticFile} from 'remotion';
import type {CustomCharacter, Item} from '../../types';
import {Arm, Beard, Crown, Dhoti, Face, FaceCtx, GOLD, GOLD_DARK, Garland, HEAD, Hair, HairCap, Head, INK, Legs, Lotus, Necklace, Palm, Sash, Tilak, Torso} from './parts';

// ============================================================
//  पात्र बनाने वाला सिस्टम (v3)
//  CustomCharacter के विवरण से हिस्से जोड़कर पात्र बनता है।
//  नया हथियार/वाहन/सिर जोड़ना हो तो यहीं एक case जोड़ें और types.ts के Item / CustomCharacter में नाम।
// ============================================================

type Pt = [number, number];
const STAFF: Item[] = ['spear', 'trishul', 'danda', 'chhatra', 'hal'];
const RAISED: Item[] = ['gada', 'sword', 'axe'];

// किस चीज़ के लिए हाथ कहाँ हो (s = -1 बायाँ, +1 दायाँ)
const armFor = (item: Item, s: number): {pts: Pt[]; hand: Pt} => {
  if (item === 'bless') return {pts: [[50 * s, -262], [84 * s, -214], [90 * s, -262]], hand: [90 * s, -262]};
  if (item === 'bow') return {pts: [[50 * s, -262], [96 * s, -250], [140 * s, -262]], hand: [140 * s, -262]};
  if (STAFF.includes(item)) return {pts: [[50 * s, -262], [96 * s, -246], [122 * s, -232]], hand: [122 * s, -232]};
  if (RAISED.includes(item)) return {pts: [[50 * s, -262], [92 * s, -232], [98 * s, -212]], hand: [98 * s, -212]};
  return {pts: [[50 * s, -262], [86 * s, -212], [92 * s, -176]], hand: [92 * s, -176]};
};

// हाथ में पकड़ी चीज़ें
export const HeldItem: React.FC<{item: Item; at: Pt; s: number; frame: number; front?: boolean}> = ({item, at: [x, y], s, frame, front}) => {
  const metal = '#b0bec5';
  // लंबी चीज़ें हाथ के पीछे (front=false), छोटी हाथ के आगे (front=true)
  const isLong = STAFF.includes(item) || RAISED.includes(item) || item === 'bow';
  if (isLong === !!front) return null;
  switch (item) {
    case 'spear':
      return (
        <g>
          <line x1={x} y1={-8} x2={x} y2={-470} stroke="#8d6e63" strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${x} -540 Q ${x + 16} -500 ${x} -466 Q ${x - 16} -500 ${x} -540 Z`} fill={metal} stroke="#78909c" strokeWidth={2} />
          <rect x={x - 9} y={-470} width={18} height={8} rx={3} fill={GOLD} />
        </g>
      );
    case 'trishul':
      return (
        <g>
          <line x1={x} y1={-8} x2={x} y2={-470} stroke="#7a828c" strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${x - 38} -510 L ${x - 38} -480 Q ${x - 38} -462 ${x} -462 Q ${x + 38} -462 ${x + 38} -480 L ${x + 38} -510`} stroke="#7a828c" strokeWidth={9} fill="none" strokeLinecap="round" />
          <line x1={x} y1={-462} x2={x} y2={-542} stroke="#7a828c" strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${x - 7} -540 L ${x} -560 L ${x + 7} -540 Z`} fill="#7a828c" />
        </g>
      );
    case 'bow':
      return (
        <g>
          <path d={`M ${x - 32 * s} -450 Q ${x + 40 * s} -262 ${x - 32 * s} -74`} stroke="#8d5524" strokeWidth={11} fill="none" strokeLinecap="round" />
          <line x1={x - 32 * s} y1={-450} x2={x - 32 * s} y2={-74} stroke="#f3e5c4" strokeWidth={2.5} />
        </g>
      );
    case 'gada':
      return (
        <g>
          <line x1={x - 14 * s} y1={y + 62} x2={x + 26 * s} y2={y - 180} stroke={GOLD_DARK} strokeWidth={13} strokeLinecap="round" />
          <g transform={`translate(${x + 30 * s}, ${y - 216})`}>
            <circle r={44} fill={GOLD} stroke={GOLD_DARK} strokeWidth={4} />
            <path d="M -44 0 Q 0 16 44 0 M -38 -22 Q 0 -8 38 -22 M -38 22 Q 0 36 38 22" stroke={GOLD_DARK} strokeWidth={3} fill="none" />
          </g>
        </g>
      );
    case 'sword':
      return (
        <g>
          <path d={`M ${x} ${y} Q ${x + 70 * s} ${y - 94} ${x + 28 * s} ${y - 234}`} stroke="#cfd8dc" strokeWidth={14} fill="none" strokeLinecap="round" />
          <rect x={x - 20} y={y - 8} width={40} height={10} rx={4} fill={GOLD} />
        </g>
      );
    case 'axe':
      return (
        <g>
          <line x1={x - 6 * s} y1={y + 60} x2={x + 20 * s} y2={y - 190} stroke="#6d4c41" strokeWidth={10} strokeLinecap="round" />
          <path d={`M ${x + 18 * s} ${y - 186} Q ${x + 80 * s} ${y - 200} ${x + 74 * s} ${y - 150} Q ${x + 50 * s} ${y - 160} ${x + 20 * s} ${y - 150} Z`} fill={metal} stroke="#78909c" strokeWidth={2} />
        </g>
      );
    case 'chakra':
      return (
        <g transform={`translate(${x + 4 * s}, ${y - 36}) rotate(${frame * 6})`}>
          <circle r={28} fill="none" stroke={GOLD} strokeWidth={7} />
          {Array.from({length: 8}, (_, i) => (
            <line key={i} x1={0} y1={0} x2={28 * Math.cos((i * Math.PI) / 4)} y2={28 * Math.sin((i * Math.PI) / 4)} stroke={GOLD_DARK} strokeWidth={3} />
          ))}
          {Array.from({length: 12}, (_, i) => (
            <path key={i} d="M 28 -5 L 38 0 L 28 5 Z" fill={GOLD} transform={`rotate(${i * 30})`} />
          ))}
          <circle r={6} fill="#e53935" />
        </g>
      );
    case 'shankh':
      return (
        <g transform={`translate(${x}, ${y - 32})`}>
          <path d="M -18 20 Q -26 -10 0 -34 Q 22 -14 16 18 Q 0 30 -18 20 Z" fill="#fffaf0" stroke="#d7ccc8" strokeWidth={3} />
          <path d="M -10 10 Q 0 -6 8 8" stroke="#f48fb1" strokeWidth={3} fill="none" />
        </g>
      );
    case 'lotus':
      return <Lotus x={x - 2} y={y - 10} s={0.9} />;
    case 'book':
      return (
        <g transform={`translate(${x}, ${y - 10}) rotate(${-8 * s})`}>
          <rect x={-30} y={-22} width={60} height={42} rx={4} fill="#8d3b1f" stroke={GOLD} strokeWidth={3} />
          <line x1={0} y1={-22} x2={0} y2={20} stroke={GOLD} strokeWidth={3} />
        </g>
      );
    case 'kalash':
      return (
        <g transform={`translate(${x}, ${y + 14})`}>
          <path d="M -24 -20 Q -32 20 0 24 Q 32 20 24 -20 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={3} />
          <rect x={-13} y={-31} width={26} height={11} rx={4} fill={GOLD_DARK} />
          {[-10, 0, 10].map((d) => (
            <ellipse key={d} cx={d} cy={-38} rx={5} ry={13} fill="#43a047" />
          ))}
        </g>
      );
    case 'kamandalu':
      return (
        <g transform={`translate(${x}, ${y + 34})`}>
          <path d="M -24 -20 Q -30 22 0 26 Q 30 22 24 -20 Z" fill="#b8860b" />
          <path d="M -20 -20 Q 0 -54 20 -20" stroke="#8d6e63" strokeWidth={4} fill="none" />
          <path d={`M ${24 * s} -10 L ${40 * s} -22`} stroke="#b8860b" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'mala':
      return (
        <g>
          {Array.from({length: 9}, (_, i) => (
            <circle key={i} cx={x + Math.cos(i) * 10} cy={y + 10 + i * 5} r={4} fill="#6d3b1f" />
          ))}
        </g>
      );
    case 'danda':
      return (
        <g>
          <line x1={x} y1={-8} x2={x} y2={-430} stroke="#8d6e63" strokeWidth={8} strokeLinecap="round" />
          <circle cx={x} cy={-434} r={9} fill="#6d4c41" />
          <path d={`M ${x} -420 l 14 -16 l -6 22 Z`} fill="#ff8f1f" />
        </g>
      );
    case 'chhatra':
      return (
        <g>
          <line x1={x} y1={-8} x2={x} y2={-500} stroke="#6d4c41" strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${x - 80} -480 Q ${x} -560 ${x + 80} -480 Z`} fill="#ff8f1f" stroke="#e65100" strokeWidth={3} />
          {[-60, -30, 0, 30, 60].map((d) => (
            <line key={d} x1={x} y1={-528} x2={x + d} y2={-482} stroke="#e65100" strokeWidth={2} />
          ))}
        </g>
      );
    case 'hal':
      return (
        <g>
          <line x1={x} y1={-60} x2={x} y2={-470} stroke="#8d6e63" strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${x} -470 Q ${x + 40 * s} -480 ${x + 46 * s} -440 L ${x + 30 * s} -446 Q ${x + 26 * s} -462 ${x} -456 Z`} fill="#b0bec5" stroke="#78909c" strokeWidth={2} />
        </g>
      );
    case 'vajra':
      return (
        <g transform={`translate(${x}, ${y - 30})`}>
          <rect x={-6} y={-14} width={12} height={28} rx={4} fill={GOLD_DARK} />
          {[-1, 1].map((d) => (
            <g key={d} transform={`scale(1, ${d})`}>
              <path d="M 0 -14 Q -16 -30 -6 -46 M 0 -14 L 0 -50 M 0 -14 Q 16 -30 6 -46" stroke={GOLD} strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case 'pasha':
      return (
        <g>
          <path d={`M ${x} ${y} Q ${x + 10 * s} ${y + 40} ${x} ${y + 70} Q ${x - 34 * s} ${y + 100} ${x - 10 * s} ${y + 120} Q ${x + 30 * s} ${y + 120} ${x} ${y + 70}`} stroke="#c8901c" strokeWidth={5} fill="none" />
        </g>
      );
    case 'damaru':
      return (
        <g transform={`translate(${x}, ${y - 26}) rotate(${Math.sin(frame / 2) * 15})`}>
          <path d="M -20 -14 L -20 14 L 0 0 Z M 20 -14 L 20 14 L 0 0 Z" fill="#b5651d" />
          <line x1={-20} y1={0} x2={20} y2={0} stroke="#e53935" strokeWidth={3} />
        </g>
      );
    case 'diya':
      return (
        <g transform={`translate(${x}, ${y - 16})`}>
          <circle cy={-16} r={22} fill="#ffb300" opacity={0.25} />
          <path d={`M 0 -30 Q ${6 + Math.sin(frame / 3) * 2} -16 0 -8 Q -6 -16 0 -30 Z`} fill="#ffca28" />
          <path d="M -18 -8 Q 0 10 18 -8 Z" fill="#a0522d" />
        </g>
      );
    case 'veena':
      return (
        <g transform={`translate(${x - 30 * s}, ${y - 14}) rotate(${55 * s})`}>
          <line x1={-120} y1={0} x2={110} y2={0} stroke="#8d5524" strokeWidth={10} strokeLinecap="round" />
          <circle cx={-110} cy={10} r={26} fill="#a1662f" />
          <circle cx={92} cy={10} r={20} fill="#a1662f" />
          {[-4, 0, 4].map((d) => (
            <line key={d} x1={-110} y1={d - 6} x2={100} y2={d - 6} stroke="#fff3c4" strokeWidth={1} />
          ))}
        </g>
      );
    default:
      return null;
  }
};

// वाहन (पात्र के पैरों के पास, दाईं ओर)
const Vahana: React.FC<{kind: CustomCharacter['vahana']; frame: number}> = ({kind, frame}) => {
  const bob = Math.sin(frame / 10) * 2;
  switch (kind) {
    case 'peacock':
      return (
        <g transform={`translate(170, ${-30 + bob})`}>
          {Array.from({length: 9}, (_, i) => {
            const a = -150 + i * 15;
            return (
              <g key={i} transform={`rotate(${a + 90} -20 0)`}>
                <ellipse cx={-20} cy={-70} rx={14} ry={60} fill="#1b8a5a" />
                <circle cx={-20} cy={-118} r={9} fill="#26c6da" />
                <circle cx={-20} cy={-118} r={4} fill="#1a237e" />
              </g>
            );
          })}
          <ellipse cx={0} cy={0} rx={34} ry={22} fill="#1565c0" />
          <path d="M 18 -8 Q 30 -50 24 -70" stroke="#1565c0" strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={26} cy={-74} r={11} fill="#1565c0" />
          <path d="M 35 -74 L 46 -70 L 35 -68 Z" fill="#ffb300" />
          {[-6, 0, 6].map((d) => (
            <line key={d} x1={24 + d} y1={-84} x2={22 + d * 1.6} y2={-98} stroke="#1565c0" strokeWidth={2} />
          ))}
          <circle cx={29} cy={-76} r={2} fill={INK} />
          <line x1={-6} y1={20} x2={-8} y2={34} stroke="#8d6e63" strokeWidth={3} />
          <line x1={8} y1={20} x2={10} y2={34} stroke="#8d6e63" strokeWidth={3} />
        </g>
      );
    case 'mouse':
      return (
        <g transform="translate(110, -14)">
          <ellipse rx={26} ry={16} fill="#9e9e9e" />
          <circle cx={22} cy={-10} r={11} fill="#9e9e9e" />
          <circle cx={20} cy={-20} r={6} fill="#bdbdbd" />
          <circle cx={27} cy={-11} r={2} fill={INK} />
          <path d="M -26 0 Q -44 -4 -48 -18" stroke="#9e9e9e" strokeWidth={3} fill="none" />
        </g>
      );
    case 'nandi':
      return (
        <g transform={`translate(175, ${-26})`}>
          <ellipse cx={0} cy={0} rx={70} ry={30} fill="#f5f5f5" stroke="#cfd8dc" strokeWidth={2} />
          <ellipse cx={-30} cy={-26} rx={22} ry={14} fill="#f5f5f5" />
          <ellipse cx={58} cy={-22} rx={22} ry={26} fill="#f5f5f5" stroke="#cfd8dc" strokeWidth={2} />
          <path d="M 44 -44 Q 36 -66 46 -70 M 72 -44 Q 80 -66 70 -70" stroke="#a1887f" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={52} cy={-24} r={3} fill={INK} />
          <circle cx={66} cy={-24} r={3} fill={INK} />
          <ellipse cx={59} cy={-8} rx={11} ry={7} fill="#f8bbd0" />
          <path d="M -60 -6 Q 0 -24 50 -6" stroke="#e53935" strokeWidth={6} fill="none" />
          <circle cx={58} cy={4} r={7} fill={GOLD} />
        </g>
      );
    case 'lion':
      return (
        <g transform={`translate(175, ${-34 + bob})`}>
          <ellipse cx={-10} cy={6} rx={62} ry={28} fill="#e0a43c" />
          <path d="M -70 0 Q -96 -20 -86 -44" stroke="#e0a43c" strokeWidth={6} fill="none" />
          <circle cx={-86} cy={-46} r={7} fill="#8d5524" />
          <g transform="translate(46, -24)">
            {Array.from({length: 14}, (_, i) => (
              <path key={i} d="M 0 -30 L 9 -48 L 18 -30 Z" fill="#8d5524" transform={`rotate(${i * 25.7})`} />
            ))}
            <circle r={34} fill="#a0522d" />
            <circle r={24} fill="#f0b84a" />
            <circle cx={-8} cy={-4} r={3} fill={INK} />
            <circle cx={8} cy={-4} r={3} fill={INK} />
            <path d="M -6 8 L 6 8 L 0 14 Z" fill="#5d4037" />
          </g>
          {[-40, -10, 20].map((x) => (
            <rect key={x} x={x} y={22} width={12} height={22} rx={5} fill="#e0a43c" />
          ))}
        </g>
      );
    case 'swan':
      return (
        <g transform={`translate(170, ${-24 + bob})`}>
          <ellipse cx={0} cy={0} rx={52} ry={24} fill="#fafafa" stroke="#cfd8dc" strokeWidth={2} />
          <path d="M -30 -6 Q -50 -20 -44 6" fill="#eceff1" />
          <path d="M 36 -8 Q 54 -40 40 -74" stroke="#fafafa" strokeWidth={13} fill="none" strokeLinecap="round" />
          <circle cx={42} cy={-78} r={11} fill="#fafafa" />
          <path d="M 51 -78 L 66 -73 L 51 -70 Z" fill="#ff8f00" />
          <circle cx={44} cy={-80} r={2} fill={INK} />
          <path d="M -20 -10 Q 0 -36 24 -12" stroke="#cfd8dc" strokeWidth={3} fill="none" />
        </g>
      );
    case 'tiger':
      return (
        <g transform={`translate(175, ${-34 + bob})`}>
          <ellipse cx={-10} cy={6} rx={62} ry={28} fill="#f57c00" />
          {[-50, -30, -10, 10].map((x2) => (
            <path key={x2} d={`M ${x2} -18 q 6 14 0 28`} stroke={INK} strokeWidth={5} fill="none" />
          ))}
          <path d="M -70 0 Q -96 -20 -86 -44" stroke="#f57c00" strokeWidth={6} fill="none" />
          <g transform="translate(46, -24)">
            <circle r={28} fill="#f57c00" />
            <circle r={16} cy={8} fill="#fff3e0" />
            <path d="M -18 -22 l 6 10 M 18 -22 l -6 10 M 0 -26 l 0 10" stroke={INK} strokeWidth={4} />
            <circle cx={-8} cy={-4} r={3} fill={INK} />
            <circle cx={8} cy={-4} r={3} fill={INK} />
            <path d="M -6 8 L 6 8 L 0 14 Z" fill="#5d4037" />
            <circle cx={-20} cy={-22} r={8} fill="#f57c00" />
            <circle cx={20} cy={-22} r={8} fill="#f57c00" />
          </g>
          {[-40, -10, 20].map((x2) => (
            <rect key={x2} x={x2} y={22} width={12} height={22} rx={5} fill="#f57c00" />
          ))}
        </g>
      );
    case 'elephant':
      return (
        <g transform={`translate(180, ${-56 + bob})`}>
          <ellipse cx={0} cy={0} rx={78} ry={50} fill="#eceff1" stroke="#b0bec5" strokeWidth={2} />
          {[-50, -20, 20, 50].map((x2) => (
            <rect key={x2} x={x2 - 11} y={30} width={22} height={34} rx={6} fill="#eceff1" stroke="#b0bec5" strokeWidth={2} />
          ))}
          <ellipse cx={70} cy={-26} rx={34} ry={32} fill="#eceff1" stroke="#b0bec5" strokeWidth={2} />
          <ellipse cx={52} cy={-22} rx={20} ry={28} fill="#e0e0e0" />
          <path d="M 96 -18 Q 112 20 96 52" stroke="#eceff1" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M 88 0 Q 100 10 112 4" stroke="#fffde7" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={78} cy={-34} r={3} fill={INK} />
          <path d="M -40 -46 Q 0 -70 40 -46 L 30 -20 L -30 -20 Z" fill="#c62828" />
          <path d="M -36 -30 L 36 -30" stroke={GOLD} strokeWidth={4} />
        </g>
      );
    case 'buffalo':
      return (
        <g transform={`translate(175, ${-40 + bob})`}>
          <ellipse cx={0} cy={0} rx={70} ry={36} fill="#37474f" />
          {[-44, -16, 18, 44].map((x2) => (
            <rect key={x2} x={x2 - 8} y={24} width={16} height={26} rx={5} fill="#37474f" />
          ))}
          <ellipse cx={66} cy={-18} rx={26} ry={22} fill="#455a64" />
          <path d="M 50 -34 Q 26 -54 40 -70 M 82 -34 Q 106 -54 92 -70" stroke="#cfd8dc" strokeWidth={7} fill="none" strokeLinecap="round" />
          <circle cx={60} cy={-20} r={3} fill="#ff5252" />
          <circle cx={74} cy={-20} r={3} fill="#ff5252" />
        </g>
      );
    case 'horse':
      return (
        <g transform={`translate(170, ${-50 + bob})`}>
          <ellipse cx={0} cy={0} rx={66} ry={30} fill="#fafafa" stroke="#cfd8dc" strokeWidth={2} />
          {[-46, -20, 22, 46].map((x2) => (
            <rect key={x2} x={x2 - 7} y={20} width={14} height={36} rx={5} fill="#fafafa" stroke="#cfd8dc" strokeWidth={2} />
          ))}
          <path d="M 50 -10 L 70 -66 L 96 -56 L 78 -4 Z" fill="#fafafa" stroke="#cfd8dc" strokeWidth={2} />
          <path d="M 66 -66 Q 54 -40 50 -12" stroke="#ffb300" strokeWidth={8} fill="none" />
          <circle cx={84} cy={-54} r={2.5} fill={INK} />
          <path d="M -66 -4 Q -96 10 -84 40" stroke="#ffb300" strokeWidth={7} fill="none" />
        </g>
      );
    case 'owl':
      return (
        <g transform={`translate(120, ${-34 + bob})`}>
          <ellipse cx={0} cy={0} rx={26} ry={34} fill="#a1887f" />
          <ellipse cx={0} cy={8} rx={16} ry={22} fill="#d7ccc8" />
          <circle cx={-10} cy={-16} r={10} fill="#fff" />
          <circle cx={10} cy={-16} r={10} fill="#fff" />
          <circle cx={-10} cy={-16} r={5} fill={INK} />
          <circle cx={10} cy={-16} r={5} fill={INK} />
          <path d="M -4 -6 L 0 2 L 4 -6 Z" fill="#ffb300" />
          <path d="M -22 -30 L -14 -40 L -10 -28 M 22 -30 L 14 -40 L 10 -28" stroke="#8d6e63" strokeWidth={4} fill="none" />
        </g>
      );
    default:
      return null;
  }
};

export const customHalfWidth = (c: CustomCharacter) => (c.vahana && c.vahana !== 'none' ? 250 : c.extras?.includes('wings') ? 230 : c.arms === 8 ? 210 : c.holdLeft === 'bow' || c.holdRight === 'bow' ? 190 : 165) * (c.size === 'child' ? 0.8 : c.size === 'giant' ? 1.15 : 1);

// ---------- विवरण से बना पात्र ----------
export const CompositeFigure: React.FC<{frame: number; def: CustomCharacter}> = ({frame, def: c}) => {
  const {speaking} = useContext(FaceCtx);
  const female = c.gender === 'female';
  const skin = c.skin ?? (female ? '#f1c69a' : '#e0b088');
  const old = c.age === 'old';
  const hair = c.hairColor ?? (old ? '#e0e0e0' : '#1d1a26');
  const outfit = c.outfit ?? (female ? 'saree' : 'dhoti');
  const oc = c.outfitColor ?? (female ? '#c2185b' : '#ffcf1f');
  const ob = c.outfitBorder ?? (female ? GOLD : '#d32f2f');
  const head = c.head ?? (female ? 'hair' : 'hair');
  const extras = c.extras ?? [];
  const jewelry = c.jewelry ?? 'light';
  const four = c.arms === 4 || c.arms === 8;
  const eight = c.arms === 8;
  const xh = c.extraHolds ?? [];
  const size = c.size === 'child' ? 0.8 : c.size === 'giant' ? 1.15 : 1;
  // बोलते समय बाँसुरी नीचे
  let left: Item = c.holdLeft ?? 'none';
  let right: Item = c.holdRight ?? (female || c.aura === 'divine' ? 'bless' : 'none');
  const flute = left === 'flute' || right === 'flute';
  if (flute && speaking) {
    left = 'lotus';
    right = 'bless';
  }
  const top =
    c.topColor ?? (outfit === 'saree' ? oc : outfit === 'robe' ? oc : outfit === 'armor' ? oc : outfit === 'kurta' ? oc : undefined);
  const lowerColor = outfit === 'kurta' ? '#fafafa' : outfit === 'armor' ? '#3e2723' : oc;
  const tailSway = Math.sin(frame / 12) * 5;
  const snakeBob = Math.sin(frame / 9) * 4;
  const L = armFor(left, -1);
  const R = armFor(right, 1);

  const faceKind = c.face ?? 'human';
  return (
    <g transform={`scale(${size})`}>
      {/* पीछे के हिस्से */}
      {extras.includes('tail') && (
        <g transform={`rotate(${tailSway} -40 -160)`}>
          <path d="M -40 -164 C -170 -150, -190 -330, -124 -380 C -100 -398, -134 -424, -156 -398" stroke={skin} strokeWidth={17} fill="none" strokeLinecap="round" />
        </g>
      )}
      {extras.includes('wings') && (
        <g>
          {[-1, 1].map((d) => (
            <g key={d} transform={`scale(${d}, 1) rotate(${Math.sin(frame / 8) * 4} 40 -270)`}>
              <path d="M 40 -270 Q 200 -420 250 -300 Q 200 -300 230 -240 Q 170 -260 190 -190 Q 120 -220 60 -200 Z" fill={c.headColor ?? '#e65100'} stroke="#bf360c" strokeWidth={3} />
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M 70 ${-250 + i * 18} Q ${150 + i * 10} ${-320 + i * 30} ${210 - i * 10} ${-290 + i * 30}`} stroke="#ffcc80" strokeWidth={3} fill="none" />
              ))}
            </g>
          ))}
        </g>
      )}
      {(female || head === 'jata') && (
        <path d={`M -52 ${HEAD.y} Q -74 -220 -50 ${female ? -150 : -214} L 50 ${female ? -150 : -214} Q 74 -220 52 ${HEAD.y} Z`} fill={head === 'jata' ? '#3b2a20' : hair} />
      )}
      {faceKind === 'lion' && (
        <g transform={`translate(0, ${HEAD.y})`}>
          {Array.from({length: 18}, (_, i) => (
            <path key={i} d="M -12 -58 L 0 -92 L 12 -58 Z" fill={i % 2 ? '#8d5524' : '#a0522d'} transform={`rotate(${i * 20})`} />
          ))}
          <circle r={74} fill="#a0522d" />
        </g>
      )}
      <HeldItem item={left} at={L.hand} s={-1} frame={frame} />
      <HeldItem item={right} at={R.hand} s={1} frame={frame} />

      {/* शरीर */}
      <Legs skin={skin} />
      <Torso color={top ?? skin} />
      {outfit === 'armor' && <path d="M -46 -270 L 0 -200 L 46 -270 M -50 -230 L 50 -230" stroke={GOLD} strokeWidth={6} fill="none" />}
      <Dhoti color={outfit === 'tiger_skin' ? '#f2a03d' : lowerColor} border={outfit === 'tiger_skin' ? undefined : ob} stripes={outfit === 'tiger_skin'} length={outfit === 'saree' || outfit === 'robe' || outfit === 'kurta' ? -14 : -70} wide={outfit === 'saree' ? 6 : 0} />
      {outfit === 'saree' && (
        <>
          <path d="M -52 -282 L -18 -292 L 60 -166 L 30 -152 Z" fill={oc} />
          <path d="M -18 -292 L 60 -166" stroke={ob} strokeWidth={6} />
        </>
      )}
      {c.sash && <Sash color={c.sash} />}
      {extras.includes('rudraksha') &&
        Array.from({length: 13}, (_, i) => {
          const t = i / 12;
          return <circle key={i} cx={-40 + 80 * t} cy={-282 + Math.sin(t * Math.PI) * 74} r={5} fill="#6d3b1f" />;
        })}
      {extras.includes('garland') && <Garland />}
      {extras.includes('janeu') && <line x1={-40} y1={-280} x2={50} y2={-170} stroke="#fffde7" strokeWidth={3} />}
      {extras.includes('skull_garland') &&
        Array.from({length: 9}, (_, i) => {
          const t = i / 8;
          const x = -44 + 88 * t;
          const y = -282 + Math.sin(t * Math.PI) * 96;
          return (
            <g key={`sk${i}`}>
              <circle cx={x} cy={y} r={9} fill="#f5f0e1" />
              <circle cx={x - 3} cy={y - 1} r={2} fill={INK} />
              <circle cx={x + 3} cy={y - 1} r={2} fill={INK} />
            </g>
          );
        })}
      {jewelry !== 'none' && <Necklace />}
      {jewelry === 'heavy' && <path d="M -40 -282 Q 0 -200 40 -282" stroke={GOLD} strokeWidth={7} fill="none" />}
      {extras.includes('snake') && (
        <>
          <path d="M -36 -286 Q 0 -250 36 -286" stroke="#3e8e41" strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={`M 36 -286 Q 56 -300 58 ${-330 + snakeBob}`} stroke="#3e8e41" strokeWidth={11} fill="none" strokeLinecap="round" />
          <ellipse cx={60} cy={-342 + snakeBob} rx={15} ry={19} fill="#3e8e41" />
        </>
      )}

      {/* आठ भुजाएँ: चार और हाथ */}
      {eight && (
        <>
          <Arm pts={[[-46, -250], [-116, -252], [-152, -300]]} skin={skin} />
          <Arm pts={[[46, -250], [116, -252], [152, -300]]} skin={skin} />
          <Arm pts={[[-46, -240], [-112, -212], [-146, -172]]} skin={skin} />
          <Arm pts={[[46, -240], [112, -212], [146, -172]]} skin={skin} />
          <HeldItem item={xh[0] ?? 'sword'} at={[-154, -306]} s={-1} frame={frame} front />
          <HeldItem item={xh[1] ?? 'chakra'} at={[154, -306]} s={1} frame={frame} front />
          <HeldItem item={xh[2] ?? 'shankh'} at={[-148, -176]} s={-1} frame={frame} front />
          <HeldItem item={xh[3] ?? 'lotus'} at={[148, -176]} s={1} frame={frame} front />
        </>
      )}
      {/* चार भुजाएँ */}
      {four && (
        <>
          <Arm pts={[[-48, -258], [-108, -296], [-124, -366]]} skin={skin} />
          <Arm pts={[[48, -258], [108, -296], [124, -366]]} skin={skin} />
          <HeldItem item={c.holdUpperLeft ?? 'shankh'} at={[-126, -372]} s={-1} frame={frame} front />
          <HeldItem item={c.holdUpperRight ?? 'chakra'} at={[126, -372]} s={1} frame={frame} front />
        </>
      )}

      {/* हाथ */}
      {flute && !speaking ? (
        <>
          <line x1={HEAD.x + 4} y1={HEAD.y + 28} x2={HEAD.x + 178} y2={HEAD.y + 44} stroke={GOLD_DARK} strokeWidth={10} strokeLinecap="round" />
          <Arm pts={[[-50, -262], [10, -236], [70, -298]]} skin={skin} />
          <Arm pts={[[50, -262], [118, -250], [128, -292]]} skin={skin} />
        </>
      ) : (
        <>
          <Arm pts={L.pts} skin={skin} />
          {left === 'bless' ? <Palm x={L.hand[0]} y={L.hand[1]} skin={skin} /> : <HeldItem item={left} at={L.hand} s={-1} frame={frame} front />}
          <Arm pts={R.pts} skin={skin} />
          {right === 'bless' ? <Palm x={R.hand[0]} y={R.hand[1]} skin={skin} /> : <HeldItem item={right} at={R.hand} s={1} frame={frame} front />}
        </>
      )}

      {/* सिर */}
      {c.heads === 3 &&
        [-66, 66].map((hx) => (
          <g key={hx}>
            <Head x={hx} y={-318} r={40} skin={skin} />
            {c.beard && c.beard !== 'none' && c.beard !== 'mustache' && <Beard x={hx} y={-318} r={40} length={1.2} color={c.beard === 'black' ? '#2b2b2b' : '#f4f4f4'} />}
            <Face x={hx} y={-318} r={40} frame={frame} seed={hx} mouth="none" eyes="closed" />
            {(head === 'mukut' || head === 'kirit') && <Crown x={hx} y={-318} r={40} color={c.headColor ?? GOLD} />}
            {(head === 'jata' || head === 'bun') && <ellipse cx={hx} cy={-318 - 46} rx={20} ry={20} fill={head === 'jata' ? '#3b2a20' : hair} />}
          </g>
        ))}
      {faceKind === 'bear' &&
        [-1, 1].map((d) => <circle key={`be${d}`} cx={d * 40} cy={HEAD.y - 42} r={16} fill={skin} stroke="#00000022" strokeWidth={2} />)}
      {faceKind === 'boar' &&
        [-1, 1].map((d) => <path key={`bo${d}`} d={`M ${d * 30} ${HEAD.y - 40} L ${d * 52} ${HEAD.y - 70} L ${d * 46} ${HEAD.y - 30} Z`} fill={skin} />)}
      {extras.includes('flames') && (
        <path
          d={`M -50 ${HEAD.y - 10} L -60 ${HEAD.y - 70 + Math.sin(frame / 4) * 6} L -32 ${HEAD.y - 48} L -22 ${HEAD.y - 106 + Math.sin(frame / 4 + 1) * 6} L 0 ${HEAD.y - 60} L 22 ${HEAD.y - 112 + Math.sin(frame / 4 + 2) * 6} L 34 ${HEAD.y - 50} L 60 ${HEAD.y - 76 + Math.sin(frame / 4 + 3) * 6} L 50 ${HEAD.y - 10} Z`}
          fill="#ff6d00"
        />
      )}
      {head === 'hair' && !female && <Hair color={hair} />}
      <Head skin={skin} earrings={jewelry !== 'none'} />
      {faceKind === 'monkey' && (
        <>
          <ellipse cx={0} cy={HEAD.y + 20} rx={34} ry={26} fill="#f6c79a" />
          <ellipse cx={0} cy={HEAD.y + 8} rx={7} ry={4.5} fill="#5d4037" />
        </>
      )}
      {faceKind === 'boar' && (
        <>
          <ellipse cx={0} cy={HEAD.y + 22} rx={26} ry={20} fill="#8d6e63" />
          <circle cx={-8} cy={HEAD.y + 24} r={4} fill={INK} />
          <circle cx={8} cy={HEAD.y + 24} r={4} fill={INK} />
          <path d={`M -22 ${HEAD.y + 30} Q -34 ${HEAD.y + 22} -30 ${HEAD.y + 8} M 22 ${HEAD.y + 30} Q 34 ${HEAD.y + 22} 30 ${HEAD.y + 8}`} stroke="#fffde7" strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      )}
      {faceKind === 'bear' && (
        <>
          <ellipse cx={0} cy={HEAD.y + 20} rx={26} ry={20} fill="#bcaaa4" />
          <ellipse cx={0} cy={HEAD.y + 12} rx={8} ry={6} fill={INK} />
        </>
      )}
      {faceKind === 'lion' && (
        <>
          <ellipse cx={0} cy={HEAD.y + 18} rx={30} ry={22} fill="#f3d19c" />
          <path d={`M -9 ${HEAD.y + 6} L 9 ${HEAD.y + 6} L 0 ${HEAD.y + 15} Z`} fill="#5d4037" />
        </>
      )}
      {(head === 'hair' || head === 'mukut' || head === 'kirit' || head === 'tiara') && <HairCap color={hair} />}
      {head === 'jata' && <HairCap color="#3b2a20" />}
      {c.beard && c.beard !== 'none' && c.beard !== 'mustache' && <Beard length={c.beard === 'long_white' ? 2 : 1.2} color={c.beard === 'black' ? '#2b2b2b' : '#f4f4f4'} />}
      <Face frame={frame} seed={c.name?.length ?? 5} mouth={c.beard && c.beard !== 'none' && c.beard !== 'mustache' ? 'none' : 'smile'} />
      {faceKind === 'bird' && (
        <>
          <path d={`M -16 ${HEAD.y + 6} Q 0 ${HEAD.y - 4} 16 ${HEAD.y + 6} Q 18 ${HEAD.y + 34} 0 ${HEAD.y + 50} Q 10 ${HEAD.y + 30} -16 ${HEAD.y + 6} Z`} fill="#ffb300" stroke="#e65100" strokeWidth={2} />
          {[-30, 0, 30].map((a) => (
            <ellipse key={a} cx={0} cy={HEAD.y - 62} rx={8} ry={24} fill={c.headColor ?? '#e65100'} transform={`rotate(${a} 0 ${HEAD.y - 44})`} />
          ))}
        </>
      )}
      {extras.includes('tongue_out') && <path d={`M -9 ${HEAD.y + 28} Q 0 ${HEAD.y + 60} 9 ${HEAD.y + 28} Z`} fill="#e53935" />}
      {extras.includes('blindfold') && <rect x={-50} y={HEAD.y - 6} width={100} height={18} rx={6} fill="#5d4037" />}
      {old && (
        <path d={`M -20 ${HEAD.y - 30} q 20 -6 40 0 M -16 ${HEAD.y - 22} q 16 -5 32 0`} stroke="#00000044" strokeWidth={2} fill="none" />
      )}
      {c.beard === 'mustache' && (
        <path d={`M -22 ${HEAD.y + 20} Q -8 ${HEAD.y + 12} 0 ${HEAD.y + 19} Q 8 ${HEAD.y + 12} 22 ${HEAD.y + 20}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
      {c.tilak !== 'none' && !extras.includes('third_eye') && faceKind !== 'bird' && <Tilak kind={c.tilak ?? (female ? 'dot' : 'u')} />}
      {extras.includes('third_eye') && <ellipse cx={0} cy={HEAD.y - 22} rx={4.5} ry={9} fill="#e53935" stroke="#ffeb3b" strokeWidth={2} />}
      {extras.includes('shikha') && <path d={`M 0 ${HEAD.y - HEAD.r + 2} q 8 -20 -2 -30 q 14 6 10 22`} stroke={hair} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {head === 'mukut' && <Crown color={c.headColor ?? GOLD} />}
      {head === 'kirit' && <Crown tall color={c.headColor ?? GOLD} />}
      {head === 'tiara' && (
        <g>
          <path d={`M -44 ${HEAD.y - 26} Q 0 ${HEAD.y - 66} 44 ${HEAD.y - 26}`} stroke={c.headColor ?? GOLD} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M -10 ${HEAD.y - 50} L 0 ${HEAD.y - 72} L 10 ${HEAD.y - 50} Z`} fill={c.headColor ?? GOLD} />
        </g>
      )}
      {head === 'turban' && (
        <g>
          <path d={`M -54 ${HEAD.y - 6} Q -60 ${HEAD.y - 74} 0 ${HEAD.y - 78} Q 60 ${HEAD.y - 74} 54 ${HEAD.y - 6} Q 0 ${HEAD.y - 30} -54 ${HEAD.y - 6} Z`} fill={c.headColor ?? '#ff9800'} />
          <path d={`M -50 ${HEAD.y - 30} Q 0 ${HEAD.y - 60} 50 ${HEAD.y - 30}`} stroke="#00000033" strokeWidth={4} fill="none" />
          <circle cx={0} cy={HEAD.y - 50} r={8} fill={GOLD} stroke="#e53935" strokeWidth={3} />
        </g>
      )}
      {head === 'jata' && (
        <>
          <ellipse cx={0} cy={HEAD.y - HEAD.r - 18} rx={30} ry={30} fill="#3b2a20" />
          <ellipse cx={0} cy={HEAD.y - HEAD.r - 50} rx={18} ry={18} fill="#3b2a20" />
        </>
      )}
      {head === 'bun' && (
        <>
          <ellipse cx={0} cy={HEAD.y - HEAD.r + 4} rx={42} ry={16} fill={c.hairColor ?? '#f4f4f4'} />
          <ellipse cx={0} cy={HEAD.y - HEAD.r - 18} rx={22} ry={22} fill={c.hairColor ?? '#f4f4f4'} />
        </>
      )}
      {head === 'horns' && (
        <>
          <path d={`M -38 ${HEAD.y - 34} Q -70 ${HEAD.y - 50} -82 ${HEAD.y - 106} Q -60 ${HEAD.y - 74} -24 ${HEAD.y - 46} Z`} fill="#efe6cf" stroke="#bfae8a" strokeWidth={3} />
          <path d={`M 38 ${HEAD.y - 34} Q 70 ${HEAD.y - 50} 82 ${HEAD.y - 106} Q 60 ${HEAD.y - 74} 24 ${HEAD.y - 46} Z`} fill="#efe6cf" stroke="#bfae8a" strokeWidth={3} />
        </>
      )}
      {extras.includes('moon') && (
        <g>
          <mask id="cmoon">
            <circle cx={26} cy={HEAD.y - 76} r={20} fill="#fff" />
            <circle cx={36} cy={HEAD.y - 82} r={17} fill="#000" />
          </mask>
          <circle cx={26} cy={HEAD.y - 76} r={20} fill="#fff8e1" mask="url(#cmoon)" />
        </g>
      )}
      {extras.includes('peacock_feather') && (
        <g transform={`rotate(${22 + Math.sin(frame / 14) * 3} ${HEAD.x + 18} ${HEAD.y - 60})`}>
          <line x1={HEAD.x + 18} y1={HEAD.y - 50} x2={HEAD.x + 18} y2={HEAD.y - 150} stroke="#6d4c41" strokeWidth={3} />
          <ellipse cx={HEAD.x + 18} cy={HEAD.y - 118} rx={17} ry={42} fill="#2e7d32" />
          <ellipse cx={HEAD.x + 18} cy={HEAD.y - 126} rx={11} ry={16} fill="#26c6da" />
          <ellipse cx={HEAD.x + 18} cy={HEAD.y - 128} rx={6} ry={8} fill="#1a237e" />
        </g>
      )}
      <Vahana kind={c.vahana} frame={frame} />
    </g>
  );
};

// ---------- फ़ोटो वाला पात्र (public/art/characters) ----------
export type ImageCharacter = {
  src: string;
  variants?: Partial<Record<'talk' | 'angry' | 'serious' | 'blessing' | 'calm', string>>;
  height?: number;
};

export const ImageFigure: React.FC<{img: ImageCharacter}> = ({img}) => {
  const {talk, mood} = useContext(FaceCtx);
  const v = img.variants ?? {};
  const src = (talk > 0.15 && v.talk) || (mood && v[mood]) || img.src;
  const h = img.height ?? 480;
  const w = h * 0.9;
  return <image href={staticFile(src)} x={-w / 2} y={-h} width={w} height={h} preserveAspectRatio="xMidYMax meet" />;
};
