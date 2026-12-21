// ============================================================
//  पूरे वीडियो की सेटिंग।
//  डिज़ाइन 720×1280 इकाइयों में बना है और आउटपुट 1080×1920 पर
//  1.5 गुना बड़ा करके रेंडर होता है (सब vector है, इसलिए एकदम साफ़)।
// ============================================================
export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
  designWidth: 720,
  designHeight: 1280,
  transitionFrames: 14,
};
export const DESIGN_SCALE = VIDEO.width / VIDEO.designWidth;

export const FONT = "'Noto Sans Devanagari', 'Arial', sans-serif"; // सामान्य टेक्स्ट
export const HEADING_FONT = "'Rozha One', 'Noto Sans Devanagari', serif"; // शीर्षक, श्लोक

export const PALETTE = {
  gold: '#f6c344',
  goldDark: '#c8901c',
  saffron: '#ff8f1f',
  red: '#d6332f',
  green: '#2e9e5b',
  white: '#ffffff',
  ink: '#1b1b1b',
  teal: '#26c6da',
};

// Instagram Reels के UI वाले हिस्से (720×1280 इकाइयों में, लगभग)।
// ज़रूरत हो तो अपने फ़ोन के स्क्रीनशॉट से मिलाकर बदलें।
export const SAFE = {
  top: 110, // ऊपर: status bar + "Reels" हेडर
  bottom: 300, // नीचे: caption, username, audio पट्टी (y > 980)
  rightColumn: {x: 610, top: 560, bottom: 1180}, // दाईं ओर like/comment/share आइकन
  subtitleBottom: 330, // सबटाइटल का निचला किनारा नीचे से इतनी दूर
};

// पूरे वीडियो के ख़ास शब्द (सबटाइटल में सुनहरे चमकते हैं)
export const DEFAULT_KEYWORDS = ['धर्म', 'कर्म', 'सत्य', 'भक्ति', 'मोक्ष', 'ज्ञान', 'प्रभु', 'भगवान', 'राम', 'कृष्ण', 'शिव', 'हनुमान', 'गणेश', 'विष्णु', 'माता'];
