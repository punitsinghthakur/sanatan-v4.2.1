import React from 'react';

// ============================================================
//  रोज़मर्रा की चीज़ों के चित्र (100×100)। "गलती" और "सही/ग़लत" वाले सीन में काम आते हैं।
//  नया चित्र: यहाँ ICONS में जोड़ें → catalog.json के "icons" में नाम लिखें → npm run prompt
// ============================================================

const G = '#f6c344';
const GD = '#c8901c';
const INK = '#1b1b1b';

export const ICONS: Record<string, {name: string; el: React.ReactNode}> = {
  tulsi: {
    name: 'तुलसी',
    el: (
      <g>
        <rect x={30} y={62} width={40} height={32} fill="#e57373" stroke="#c62828" strokeWidth={3} />
        {Array.from({length: 9}, (_, i) => (
          <ellipse key={i} cx={34 + i * 4} cy={42 - (i % 3) * 8} rx={5} ry={12} fill="#2e7d32" transform={`rotate(${(i - 4) * 12} ${34 + i * 4} 60)`} />
        ))}
      </g>
    ),
  },
  diya: {
    name: 'दीया',
    el: (
      <g>
        <circle cx={50} cy={46} r={30} fill="#ffb300" opacity={0.25} />
        <path d="M 50 22 Q 60 44 50 58 Q 40 44 50 22 Z" fill="#ffca28" />
        <path d="M 22 60 Q 50 92 78 60 Z" fill="#a0522d" />
      </g>
    ),
  },
  ghanta: {
    name: 'घंटी',
    el: (
      <g>
        <line x1={50} y1={8} x2={50} y2={26} stroke={GD} strokeWidth={5} />
        <path d="M 20 78 Q 22 26 50 24 Q 78 26 80 78 Z" fill={G} stroke={GD} strokeWidth={3} />
        <rect x={16} y={76} width={68} height={8} rx={3} fill={GD} />
        <circle cx={50} cy={90} r={7} fill={GD} />
      </g>
    ),
  },
  kalash: {
    name: 'कलश',
    el: (
      <g>
        <path d="M 26 46 Q 16 92 50 94 Q 84 92 74 46 Z" fill={G} stroke={GD} strokeWidth={3} />
        <rect x={34} y={36} width={32} height={12} rx={4} fill={GD} />
        {[-14, 0, 14].map((d) => (
          <ellipse key={d} cx={50 + d} cy={24} rx={6} ry={14} fill="#43a047" />
        ))}
        <circle cx={50} cy={16} r={10} fill="#8d6e63" />
      </g>
    ),
  },
  jhadu: {
    name: 'झाड़ू',
    el: (
      <g transform="rotate(-25 50 50)">
        <rect x={46} y={4} width={8} height={50} rx={3} fill="#8d6e63" />
        <path d="M 30 54 L 70 54 L 82 96 L 18 96 Z" fill="#d4a24c" />
        {[26, 38, 50, 62, 74].map((x) => (
          <line key={x} x1={x} y1={58} x2={x + (x - 50) * 0.3} y2={94} stroke="#a1772f" strokeWidth={2} />
        ))}
        <rect x={32} y={52} width={36} height={8} fill="#c62828" />
      </g>
    ),
  },
  juta: {
    name: 'जूते / चप्पल',
    el: (
      <g>
        <path d="M 10 70 L 10 50 Q 30 46 40 56 L 60 64 Q 72 66 72 76 L 10 78 Z" fill="#5d4037" />
        <path d="M 30 86 L 30 66 Q 50 62 60 72 L 80 80 Q 92 82 92 92 L 30 94 Z" fill="#8d6e63" />
      </g>
    ),
  },
  aaina: {
    name: 'आईना',
    el: (
      <g>
        <ellipse cx={50} cy={44} rx={30} ry={38} fill="#b3e5fc" stroke="#8d6e63" strokeWidth={6} />
        <path d="M 36 24 L 52 52" stroke="#fff" strokeWidth={4} opacity={0.8} />
        <rect x={44} y={82} width={12} height={14} fill="#8d6e63" />
      </g>
    ),
  },
  ghadi: {
    name: 'घड़ी',
    el: (
      <g>
        <circle cx={50} cy={50} r={40} fill="#fff" stroke="#6d4c41" strokeWidth={7} />
        <line x1={50} y1={50} x2={50} y2={24} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <line x1={50} y1={50} x2={68} y2={58} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={50} cy={50} r={4} fill={INK} />
      </g>
    ),
  },
  tijori: {
    name: 'तिजोरी',
    el: (
      <g>
        <rect x={14} y={14} width={72} height={76} rx={6} fill="#455a64" />
        <rect x={20} y={20} width={60} height={64} rx={4} fill="#546e7a" />
        <circle cx={50} cy={52} r={14} fill="#b0bec5" stroke="#263238" strokeWidth={3} />
        <line x1={50} y1={52} x2={60} y2={44} stroke="#263238" strokeWidth={3} />
      </g>
    ),
  },
  sikke: {
    name: 'सिक्के / धन',
    el: (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={42} cy={82 - i * 10} rx={26} ry={9} fill={G} stroke={GD} strokeWidth={2} />
        ))}
        <circle cx={70} cy={44} r={20} fill={G} stroke={GD} strokeWidth={3} />
        <text x={70} y={52} textAnchor="middle" fontSize={22} fontWeight={900} fill={GD}>₹</text>
      </g>
    ),
  },
  note: {
    name: 'नोट / पैसे',
    el: (
      <g>
        {[0, 1].map((i) => (
          <g key={i} transform={`rotate(${-10 + i * 14} 50 50)`}>
            <rect x={10} y={30} width={80} height={44} rx={4} fill={i ? '#a5d6a7' : '#81c784'} stroke="#2e7d32" strokeWidth={2} />
            <circle cx={50} cy={52} r={12} fill="none" stroke="#2e7d32" strokeWidth={2} />
          </g>
        ))}
      </g>
    ),
  },
  tala: {
    name: 'ताला',
    el: (
      <g>
        <path d="M 32 44 L 32 30 Q 50 6 68 30 L 68 44" stroke="#78909c" strokeWidth={8} fill="none" />
        <rect x={22} y={42} width={56} height={48} rx={8} fill={G} stroke={GD} strokeWidth={3} />
        <circle cx={50} cy={62} r={6} fill={INK} />
        <rect x={47} y={64} width={6} height={14} fill={INK} />
      </g>
    ),
  },
  chabi: {
    name: 'चाबी',
    el: (
      <g transform="rotate(-30 50 50)">
        <circle cx={30} cy={50} r={16} fill="none" stroke={G} strokeWidth={8} />
        <line x1={46} y1={50} x2={90} y2={50} stroke={G} strokeWidth={8} />
        <line x1={76} y1={50} x2={76} y2={64} stroke={G} strokeWidth={6} />
        <line x1={86} y1={50} x2={86} y2={60} stroke={G} strokeWidth={6} />
      </g>
    ),
  },
  darwaza: {
    name: 'दरवाज़ा',
    el: (
      <g>
        <rect x={22} y={8} width={56} height={88} fill="#6d3b1a" stroke="#4e2a12" strokeWidth={4} />
        <rect x={30} y={16} width={40} height={30} fill="none" stroke="#8d5524" strokeWidth={3} />
        <rect x={30} y={54} width={40} height={34} fill="none" stroke="#8d5524" strokeWidth={3} />
        <circle cx={66} cy={52} r={4} fill={G} />
      </g>
    ),
  },
  kachra: {
    name: 'कूड़ा / गंदगी',
    el: (
      <g>
        <path d="M 22 30 L 78 30 L 70 94 L 30 94 Z" fill="#78909c" />
        <rect x={16} y={22} width={68} height={10} rx={4} fill="#546e7a" />
        <path d="M 36 22 Q 40 8 50 14 Q 60 4 66 22" fill="#8d6e63" />
        {[40, 50, 60].map((x) => (
          <line key={x} x1={x} y1={42} x2={x} y2={84} stroke="#546e7a" strokeWidth={3} />
        ))}
      </g>
    ),
  },
  namak: {
    name: 'नमक',
    el: (
      <g>
        <rect x={30} y={30} width={40} height={62} rx={8} fill="#eceff1" stroke="#90a4ae" strokeWidth={3} />
        <rect x={30} y={18} width={40} height={16} rx={4} fill="#90a4ae" />
        {[[40, 24], [50, 24], [60, 24]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2} fill="#455a64" />
        ))}
        <text x={50} y={70} textAnchor="middle" fontSize={16} fontWeight={700} fill="#455a64">नमक</text>
      </g>
    ),
  },
  lota: {
    name: 'लोटा / जल',
    el: (
      <g>
        <path d="M 30 40 Q 12 84 50 92 Q 88 84 70 40 Z" fill="#c8901c" />
        <rect x={36} y={28} width={28} height={14} rx={4} fill="#a1772f" />
        <path d="M 50 8 Q 60 20 50 26 Q 40 20 50 8 Z" fill="#4fc3f7" />
      </g>
    ),
  },
  phool: {
    name: 'फूल',
    el: (
      <g>
        {Array.from({length: 8}, (_, i) => (
          <ellipse key={i} cx={50} cy={30} rx={10} ry={20} fill="#ff8f00" transform={`rotate(${i * 45} 50 50)`} />
        ))}
        <circle cx={50} cy={50} r={12} fill="#ffeb3b" />
      </g>
    ),
  },
  agarbatti: {
    name: 'अगरबत्ती',
    el: (
      <g>
        {[38, 50, 62].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={90} x2={x + (i - 1) * 6} y2={30} stroke="#8d6e63" strokeWidth={4} />
            <circle cx={x + (i - 1) * 6} cy={30} r={3} fill="#ff5722" />
            <path d={`M ${x + (i - 1) * 6} 26 q -8 -8 0 -14 q 8 -6 0 -14`} stroke="#b0bec5" strokeWidth={2} fill="none" />
          </g>
        ))}
        <rect x={28} y={86} width={44} height={8} rx={3} fill="#a1662f" />
      </g>
    ),
  },
  toota_bartan: {
    name: 'टूटा बर्तन / टूटी चीज़',
    el: (
      <g>
        <path d="M 16 40 L 46 40 L 40 58 L 48 70 L 42 88 L 24 88 Z" fill="#90a4ae" />
        <path d="M 54 40 L 84 40 L 76 88 L 52 88 L 58 70 L 50 58 Z" fill="#b0bec5" />
        <path d="M 46 40 L 40 58 L 48 70 L 42 88" stroke="#455a64" strokeWidth={2} fill="none" />
      </g>
    ),
  },
  kainchi: {
    name: 'कैंची',
    el: (
      <g>
        <circle cx={28} cy={72} r={12} fill="none" stroke="#e53935" strokeWidth={6} />
        <circle cx={72} cy={72} r={12} fill="none" stroke="#e53935" strokeWidth={6} />
        <line x1={36} y1={62} x2={70} y2={14} stroke="#90a4ae" strokeWidth={6} strokeLinecap="round" />
        <line x1={64} y1={62} x2={30} y2={14} stroke="#b0bec5" strokeWidth={6} strokeLinecap="round" />
      </g>
    ),
  },
  mobile: {
    name: 'मोबाइल',
    el: (
      <g>
        <rect x={28} y={8} width={44} height={84} rx={8} fill="#263238" />
        <rect x={32} y={16} width={36} height={64} fill="#4fc3f7" />
        <circle cx={50} cy={86} r={3} fill="#90a4ae" />
      </g>
    ),
  },
  bahi_khata: {
    name: 'बही खाता',
    el: (
      <g>
        <rect x={18} y={14} width={64} height={78} rx={4} fill="#b71c1c" stroke={G} strokeWidth={3} />
        <line x1={50} y1={14} x2={50} y2={92} stroke={G} strokeWidth={3} />
        <text x={50} y={60} textAnchor="middle" fontSize={22} fill="#fff8e1" fontWeight={900}>शुभ</text>
      </g>
    ),
  },
  tarazu: {
    name: 'तराज़ू',
    el: (
      <g>
        <line x1={50} y1={12} x2={50} y2={88} stroke="#78909c" strokeWidth={5} />
        <line x1={14} y1={26} x2={86} y2={26} stroke="#78909c" strokeWidth={5} />
        {[22, 78].map((x) => (
          <g key={x}>
            <line x1={x} y1={26} x2={x - 12} y2={58} stroke="#90a4ae" strokeWidth={2} />
            <line x1={x} y1={26} x2={x + 12} y2={58} stroke="#90a4ae" strokeWidth={2} />
            <path d={`M ${x - 16} 58 Q ${x} 70 ${x + 16} 58 Z`} fill="#b0bec5" />
          </g>
        ))}
        <rect x={34} y={86} width={32} height={8} rx={3} fill="#78909c" />
      </g>
    ),
  },
  nimbu_mirchi: {
    name: 'नींबू-मिर्ची',
    el: (
      <g>
        <line x1={50} y1={4} x2={50} y2={86} stroke="#8d6e63" strokeWidth={2} />
        <ellipse cx={50} cy={26} rx={14} ry={11} fill="#cddc39" />
        {[44, 56, 68].map((y) => (
          <path key={y} d={`M 50 ${y} q -16 6 -14 18 q 8 -10 14 -18 Z`} fill="#2e7d32" />
        ))}
        <path d="M 50 80 q 12 8 8 16 q -10 -4 -8 -16 Z" fill="#2e7d32" />
      </g>
    ),
  },
  swastik: {
    name: 'स्वस्तिक',
    el: (
      <g stroke="#d32f2f" strokeWidth={9} fill="none" strokeLinecap="round">
        <path d="M 50 14 L 50 86 M 14 50 L 86 50 M 50 14 L 78 14 M 86 50 L 86 78 M 50 86 L 22 86 M 14 50 L 14 22" />
      </g>
    ),
  },
  om: {
    name: 'ॐ',
    el: (
      <text x={50} y={78} textAnchor="middle" fontSize={78} fill={GD} fontFamily="'Noto Sans Devanagari', serif" fontWeight={900}>
        ॐ
      </text>
    ),
  },
  shankh: {
    name: 'शंख',
    el: (
      <g transform="translate(50 52) scale(1.6)">
        <path d="M -18 20 Q -26 -10 0 -34 Q 22 -14 16 18 Q 0 30 -18 20 Z" fill="#fffaf0" stroke="#d7ccc8" strokeWidth={3} />
        <path d="M -10 10 Q 0 -6 8 8" stroke="#f48fb1" strokeWidth={3} fill="none" />
      </g>
    ),
  },
  nal: {
    name: 'टपकता नल',
    el: (
      <g>
        <rect x={10} y={20} width={40} height={16} rx={4} fill="#90a4ae" />
        <path d="M 50 22 L 70 22 Q 80 22 80 34 L 80 46 L 68 46 L 68 36 L 50 36 Z" fill="#b0bec5" />
        <rect x={24} y={8} width={12} height={14} fill="#78909c" />
        <path d="M 74 56 Q 80 68 74 74 Q 68 68 74 56 Z" fill="#4fc3f7" />
        <path d="M 74 80 Q 78 88 74 92 Q 70 88 74 80 Z" fill="#4fc3f7" />
      </g>
    ),
  },
  bistar: {
    name: 'बिस्तर / सोना',
    el: (
      <g>
        <rect x={8} y={50} width={84} height={20} rx={4} fill="#ce93d8" />
        <rect x={8} y={70} width={84} height={10} fill="#6d4c41" />
        <rect x={8} y={30} width={10} height={50} fill="#6d4c41" />
        <rect x={20} y={40} width={22} height={12} rx={5} fill="#fafafa" />
        <text x={70} y={36} fontSize={16} fontWeight={900} fill="#5c6bc0">Zz</text>
      </g>
    ),
  },
};

// HTML के अंदर चित्र (overlay में इस्तेमाल के लिए)
export const IconSvg: React.FC<{id?: string; size?: number; style?: React.CSSProperties}> = ({id, size = 64, style}) => {
  const icon = id ? ICONS[id] : undefined;
  if (!icon) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      {icon.el}
    </svg>
  );
};
