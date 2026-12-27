// ============================================================
//  script.json का पूरा ढाँचा (schema)।
//  एक नया वीडियो = एक नई script.json। बाकी code को छूने की ज़रूरत नहीं।
// ============================================================

// ---------- पात्र ----------
export type BuiltinCharacterId =
  | 'ram'
  | 'krishna'
  | 'vishnu'
  | 'shiva'
  | 'hanuman'
  | 'ganesha'
  | 'brahma'
  | 'devi'
  | 'ravana'
  | 'daitya'
  | 'rishi'
  | 'male_devotee'
  | 'female_devotee';

// हॉरर चैनल (src/library/horror)
export type HorrorCharacterId = 'ghost' | 'chudail' | 'shadow_figure' | 'skeleton';
export type HorrorBackgroundId = 'haunted_haveli' | 'shamshan' | 'lonely_road' | 'old_room';

// built-in के अलावा: script.characters में बनाए पात्र, custom/characters/*.json, या public/art/characters/*.png
export type CharacterId = BuiltinCharacterId | HorrorCharacterId | (string & {});

export type Mood = 'calm' | 'angry' | 'serious' | 'blessing' | 'scared' | 'shocked' | 'evil';

export type DevPreset = 'sita' | 'parvati' | 'lakshmi' | 'durga' | 'saraswati';

// देवी टेम्पलेट के विकल्प (सीता, पार्वती, लक्ष्मी, दुर्गा, सरस्वती...)
export type DeviOptions = {
  preset?: DevPreset;
  sareeColor?: string;
  borderColor?: string;
  skin?: string;
  crown?: 'mukut' | 'tiara' | 'none';
  jewelry?: 'light' | 'heavy';
  holding?: 'lotus' | 'trishul' | 'kalash' | 'veena' | 'none';
};

export type CharacterRef = {
  id: CharacterId;
  mood?: Mood; // न दें तो पात्र का स्वाभाविक भाव
  speaking?: boolean; // single_character / title में होंठ हिलें
  label?: string; // नाम की पट्टी पर (न दें तो पात्र का नाम)
  devi?: DeviOptions; // सिर्फ़ id: "devi" के लिए
};

// ---------- पात्र बनाने वाला सिस्टम (v3) ----------
// script.json के "characters" में या custom/characters/<id>.json में ऐसे लिखें
export type Item =
  | 'none' | 'bless' | 'bow' | 'spear' | 'sword' | 'gada' | 'axe' | 'trishul' | 'chakra' | 'shankh'
  | 'flute' | 'lotus' | 'veena' | 'book' | 'kalash' | 'mala' | 'kamandalu'
  | 'vajra' | 'pasha' | 'danda' | 'damaru' | 'chhatra' | 'hal' | 'diya';

export type CustomCharacter = {
  name?: string; // हिंदी नाम (नाम की पट्टी पर)
  desc?: string; // विवरण (सिर्फ़ याद रखने के लिए)
  gender?: 'male' | 'female';
  size?: 'child' | 'adult' | 'giant';
  skin?: string; // रंग, जैसे "#3f72cf"
  face?: 'human' | 'monkey' | 'lion' | 'boar' | 'bird' | 'bear';
  heads?: 1 | 3; // 3 = तीन मुख (दत्तात्रेय जैसे)
  age?: 'young' | 'adult' | 'old';
  category?: string; // सूची में समूह (देवता, असुर, ऋषि...)
  head?: 'mukut' | 'kirit' | 'tiara' | 'turban' | 'jata' | 'hair' | 'bun' | 'bald' | 'horns';
  headColor?: string; // पगड़ी/मुकुट का रंग
  hairColor?: string;
  beard?: 'none' | 'mustache' | 'black' | 'white' | 'long_white';
  outfit?: 'dhoti' | 'saree' | 'armor' | 'robe' | 'kurta' | 'tiger_skin';
  outfitColor?: string;
  outfitBorder?: string;
  topColor?: string; // ऊपर का वस्त्र (न दें तो खुला बदन, saree/robe/armor/kurta में अपने आप)
  sash?: string; // दुपट्टे का रंग
  jewelry?: 'none' | 'light' | 'heavy';
  tilak?: 'u' | 'tripundra' | 'dot' | 'none';
  arms?: 2 | 4 | 8;
  extraHolds?: Item[]; // arms: 8 में बाकी चार हाथ
  holdLeft?: Item;
  holdRight?: Item;
  holdUpperLeft?: Item; // सिर्फ़ arms: 4
  holdUpperRight?: Item;
  extras?: ('peacock_feather' | 'moon' | 'snake' | 'rudraksha' | 'garland' | 'tail' | 'skull_garland' | 'tongue_out' | 'wings' | 'blindfold' | 'third_eye' | 'janeu' | 'shikha' | 'flames')[];
  vahana?: 'none' | 'peacock' | 'mouse' | 'nandi' | 'lion' | 'swan' | 'tiger' | 'elephant' | 'buffalo' | 'horse' | 'owl';
  aura?: 'divine' | 'dark' | 'calm' | 'none';
  mood?: Mood;
};

// ---------- मंच ----------
export type BuiltinBackgroundId =
  | 'temple'
  | 'swarg'
  | 'forest'
  | 'kailash'
  | 'ksheer_sagar'
  | 'palace'
  | 'battlefield'
  | 'night_city'
  | 'old_cave'
  | 'patal'
  | 'river_ghat'
  | 'gurukul'
  | 'cosmos'
  | 'yagya_sthal'
  | 'narak'
  | 'gaon'
  | 'mahal'
  | 'ayodhya'
  | 'lanka'
  | 'dwarka'
  | 'vrindavan'
  | 'himalaya'
  | 'indra_sabha'
  | 'aakash'
  | 'samudra'
  | 'ghar_baithak'
  | 'puja_ghar'
  | 'rasoi'
  | 'shayan_kaksh'
  | 'ghar_dwar'
  | 'angan'
  | 'dukan'
  | 'karyalay'
  | 'bazaar'
  | 'mandir_andar';

// built-in के अलावा: public/art/backgrounds/*.jpg|png
export type BackgroundId = BuiltinBackgroundId | HorrorBackgroundId | (string & {});

export type Camera = 'static' | 'slowZoomIn' | 'slowZoomOut' | 'panLeft' | 'panRight' | 'slowPushIn' | 'shake' | 'dutchTilt';
export type Particles = 'incense_smoke' | 'golden_dust' | 'snow' | 'sparks' | 'falling_leaves' | 'divine_rays' | 'fog' | 'rain' | 'lightning' | 'ash' | 'none';
export type Transition = 'golden_flash' | 'smoke_fade' | 'light_wipe' | 'glitch' | 'blackout_flicker' | 'fog_fade' | 'cut';
export type SfxId = 'temple_bell' | 'shankh' | 'damru' | 'whoosh' | (string & {});

export type Sfx = {
  id: SfxId; // public/audio/sfx/<id>.mp3
  at?: number; // सीन शुरू होने के कितने सेकंड बाद (डिफ़ॉल्ट 0)
  volume?: number; // 0–1
};

// हर शब्द का समय (Edge TTS से अपने आप आता है; न हो तो अंदाज़े से)
// सूची का एक बिंदु: सिर्फ़ टेक्स्ट, या चित्र के साथ (icon: src/library/icons.tsx का नाम)
export type ListItem = string | {text: string; icon?: string};

export type VoiceProfile = {
  gender?: 'male' | 'female';
  edgeVoice?: string;
  rate?: string;
  pitch?: string;
  piper?: string;
  slow?: number;
  description?: string;
  speaker?: string;
  reference?: string;
  voiceId?: string;
};

export type WordTiming = {text: string; start: number; end: number};

type SceneBase = {
  background: BackgroundId;
  duration?: number; // सेकंड। न दें तो voiceover/narration से अपने आप
  camera?: Camera;
  particles?: Particles; // न दें तो बैकग्राउंड के हिसाब से
  transition?: Transition; // पिछले सीन से इस सीन में कैसे आएँ
  narration?: string; // जो बोला जाए + सबटाइटल
  voiceover?: string; // public/ के अंदर ऑडियो फ़ाइल
  words?: WordTiming[];
  voiceProfile?: VoiceProfile | string;
  timingSource?: 'whisper' | 'energy-estimate' | 'provider' | 'manual';
  keywords?: string[]; // इस सीन के ख़ास शब्द (सबटाइटल में सुनहरे)
  subtitles?: boolean; // इस सीन में सबटाइटल (डिफ़ॉल्ट: हाँ, जहाँ ठीक लगे)
  sfx?: Sfx[];
};

export type DialogueLine = {
  speaker: 'left' | 'right';
  text: string;
  voiceover?: string;
  words?: WordTiming[];
  voiceProfile?: VoiceProfile | string;
  timingSource?: 'whisper' | 'energy-estimate' | 'provider' | 'manual';
  start?: number; // सीन में कब शुरू (सेकंड); न दें तो अपने आप
  mood?: Mood;
};

export type Scene =
  | (SceneBase & {type: 'title'; title: string[]; subtitle?: string; character?: CharacterRef})
  | (SceneBase & {type: 'single_character'; character: CharacterRef; nameplate?: string; caption?: string[]})
  | (SceneBase & {type: 'dialogue'; left: CharacterRef; right: CharacterRef; lines: DialogueLine[]})
  | (SceneBase & {type: 'vs_battle'; left: CharacterRef; right: CharacterRef; leftLabel?: string; rightLabel?: string})
  | (SceneBase & {type: 'dos_donts'; title?: string; dos: ListItem[]; donts: ListItem[]})
  // "ये 5 गलतियाँ मत करना" जैसे वीडियो: हर गलती का अलग कार्ड
  | (SceneBase & {type: 'mistake_card'; number?: number; label?: string; title: string; detail?: string; icon?: string; verdict?: 'wrong' | 'right'; character?: CharacterRef})
  | (SceneBase & {type: 'shloka_card'; shloka: string[]; meaning?: string; source?: string})
  | (SceneBase & {type: 'hook'; text: string[]; highlight?: string; character?: CharacterRef})
  | (SceneBase & {type: 'moral_takeaway'; heading?: string; lines: string[]})
  | (SceneBase & {type: 'outro_cta'; channelName?: string; handle?: string; cta?: string; character?: CharacterRef})
  // हॉरर चैनल के सीन (src/scenes/horror.tsx)
  | (SceneBase & {type: 'narration'; character?: CharacterRef})
  | (SceneBase & {type: 'text_card'; lines: string[]})
  | (SceneBase & {type: 'jump_scare'; character: CharacterRef})
  | (SceneBase & {type: 'cliffhanger'; lines: string[]; cta?: string; character?: CharacterRef});

export type SceneType = Scene['type'];

// channel.config.json या channels/<id>/channel.json
export type ChannelConfig = {
  theme?: 'sanatan' | 'horror';
  channel?: {name?: string; handle?: string};
  watermark?: Partial<Watermark>;
  bgm?: VideoScript['bgm'];
  settings?: VideoScript['settings'];
};

export type VideoScript = {
  channelId?: string; // channels/<id> (पाइपलाइन भरती है; न हो तो सनातन)
  channelConfig?: ChannelConfig; // उसी चैनल की सेटिंग (पाइपलाइन भरती है)
  meta?: {title?: string};
  characters?: Record<string, CustomCharacter>; // इस वीडियो के नए पात्र
  settings?: {
    narrator?: string | VoiceProfile;
    voiceProfiles?: Record<string, VoiceProfile>;
    debugSafeZone?: boolean; // Instagram UI के हिस्से लाल रंग में दिखाओ
    subtitles?: boolean; // सब सीन में सबटाइटल (डिफ़ॉल्ट हाँ)
    keywords?: string[]; // पूरे वीडियो के ख़ास शब्द
    defaultTransition?: Transition;
    // पूरे वीडियो पर तैरता नाम। false = बंद। न दें तो channel.config.json वाला
    watermark?: false | string | {enabled?: boolean; text?: string; opacity?: number; size?: number; speed?: number};
    sceneGap?: number; // दो सीन की आवाज़ के बीच चुप्पी, सेकंड (डिफ़ॉल्ट 0.15)
    lineGap?: number; // dialogue में दो लाइनों के बीच, सेकंड (डिफ़ॉल्ट 0.2)
  };
  bgm?: {
    src: string; // public/ में
    volume?: number; // आवाज़ न हो तब (डिफ़ॉल्ट 0.5)
    duckTo?: number; // voiceover के समय (डिफ़ॉल्ट 0.15)
  };
  scenes: Scene[];
};

// ---------- calculateMetadata के बाद (अपने आप भरा जाता है) ----------
export type ResolvedLine = DialogueLine & {startFrame: number; endFrame: number; envelope?: number[]; voiceLead?: number};
export type ResolvedScene = Scene & {
  frames: number;
  startFrame: number; // पूरे वीडियो में
  voiceFrames: number; // कितने फ़्रेम आवाज़ चलती है
  voiceLead?: number; // आवाज़ फ़ाइल की शुरुआती चुप्पी (फ़्रेम) जो छोड़ी जाती है
  envelope?: number[]; // हर फ़्रेम की आवाज़ की तीव्रता 0–1 (होंठ हिलाने के लिए)
  resolvedLines?: ResolvedLine[];
};
export type Watermark = {enabled: boolean; text: string; opacity: number; size: number; speed: number};
export type ResolvedScript = VideoScript & {channel?: {name?: string; handle?: string}; theme?: 'sanatan' | 'horror'; watermark?: Watermark; resolved?: {scenes: ResolvedScene[]; voiceRanges: [number, number][]; silences?: [number, number][]}};
