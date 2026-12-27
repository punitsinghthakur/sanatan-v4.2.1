#!/usr/bin/env node
// ============================================================
//  script.json → आवाज़ (Edge TTS, मुफ़्त) → वीडियो   (किसी AI API की ज़रूरत नहीं)
//
//  1) PROMPT_FOR_GEMINI.md को Gemini (या कोई भी चैट) में चिपकाएँ, नीचे अपनी स्क्रिप्ट डालें
//  2) Gemini का जवाब जैसा का तैसा stories/ में सेव करें (जैसे stories/ganesh.json)
//  3) npm run make -- stories/ganesh.json
//
//  विकल्प:
//    --voice edge|parler|piper|indicf5|indictts|elevenlabs|none   आवाज़ कहाँ से (डिफ़ॉल्ट: edge; parler = लोकल कथावाचक मॉडल)
//    --no-voice                     = --voice none
//    --refresh-voice                सारी आवाज़ें दोबारा बनाओ
//    --check                        सिर्फ़ जाँचो, वीडियो मत बनाओ
//    --safe-zone                    Instagram UI के हिस्से लाल रंग में दिखाओ (जाँच के लिए)
//    --out <file.mp4>               आउटपुट का नाम
//    --channel horror|sanatan       कौन सा चैनल (channels/<नाम>)। stories/horror/ की फ़ाइलों में अपने आप horror
// ============================================================

import {plan,generate} from './voices.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {sanitizeCustom, scanAssets} from './assets.mjs';
import {writePrompt} from './make-prompt.mjs';
import {detectChannel, loadChannel, writeChannelPrompt} from './channels.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------- .env ----------
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

// ---------- arguments ----------
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const VALUE_FLAGS = ['--out', '--voice', '--watermark', '--channel'];
const inputPath = args.find((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));
if (!inputPath) {
  console.log('उपयोग: npm run make -- <script.json> [--voice edge|parler|piper|indicf5|indictts|elevenlabs|none] [--channel horror] [--check] [--safe-zone] [--watermark "नाम"|off] [--out out/video.mp4]');
  process.exit(1);
}
const baseName = path.basename(inputPath).replace(/\.story\.json$|\.json$|\.txt$|\.md$/i, '');
const outFile = path.resolve(opt('--out') ?? path.join(ROOT, 'out', `${baseName}.mp4`));
fs.mkdirSync(path.dirname(outFile), {recursive: true});
const voiceEngine = flag('--no-voice') ? 'none' : opt('--voice') ?? process.env.VOICE_ENGINE ?? 'edge';

// फ़ोल्डरों से नए पात्र/बैकग्राउंड (custom/characters, public/art) — src/generated/assets.json भी बनता है
let channel = null;
try {
  const id = detectChannel(ROOT, inputPath, opt('--channel') ?? (flag('--channel') ? '' : undefined));
  if (id) channel = loadChannel(ROOT, id);
} catch (e) {
  console.error('❌', e.message);
  process.exit(1);
}
const {manifest, warnings: assetWarnings, catalog} = channel ?? scanAssets(ROOT);
if (!channel) for (const group of Object.values(manifest)) for (const [id, x] of Object.entries(group)) if (x.channel) delete group[id]; // दूसरे चैनल की फ़ोटो
// चैनल का अपना डिफ़ॉल्ट पात्र/बैकग्राउंड, वरना सनातन वाला
const fb = (id) => channel?.config.fallback.character ?? id;
const FALLBACK_BG = channel?.config.fallback.background ?? 'temple';
let CHARS = [...Object.keys(catalog.characters), ...Object.keys(manifest.characters)];
const BGS = [...Object.keys(catalog.backgrounds), ...Object.keys(manifest.backgrounds)];
const TYPES = Object.keys(catalog.sceneTypes);
const warnings = [...assetWarnings];
let inlineChars = {};
const genderOf = (id) => inlineChars[id]?.gender ?? catalog.characters[id]?.gender ?? (manifest.characters[id]?.kind === 'custom' ? manifest.characters[id].def.gender : manifest.characters[id]?.gender) ?? 'male';

// पुराने/ग़लत नाम → सही नाम
const CHAR_ALIAS = channel ? channel.config.aliases.characters : {kumbhakarna: 'kumbhkaran', kumbhkarna: 'kumbhkaran', meghnath: 'meghnad', indrajit: 'meghnad', bhishm: 'bhishma', drona: 'dronacharya', dronachary: 'dronacharya', yama: 'yamraj', yamaraj: 'yamraj', kubera: 'kuber', surya_dev: 'surya', suryadev: 'surya', narada: 'narad', narad_muni: 'narad', valmiki_rishi: 'valmiki', vyas: 'ved_vyas', vedvyas: 'ved_vyas', shankar_acharya: 'shankaracharya', adi_shankaracharya: 'shankaracharya', vivekanand: 'vivekananda', tulsi_das: 'tulsidas', sur_das: 'surdas', mira: 'mirabai', meera: 'mirabai', meerabai: 'mirabai', dashrath: 'dasharath', kaushalya_mata: 'kaushalya', kaikayi: 'kaikeyi', sugreev: 'sugriv', sugriva: 'sugriv', bali: 'vali', jambvant: 'jambavan', jamvant: 'jambavan', vibhishana: 'vibhishan', yudhishthira: 'yudhishthir', bheem: 'bhima', bhim: 'bhima', karn: 'karna', duryodhana: 'duryodhan', dushasana: 'dushasan', draupdi: 'draupadi', kunti_mata: 'kunti', hiranyakashyap: 'hiranyakashipu', hiranyakashyapu: 'hiranyakashipu', mahishasura: 'mahishasur', prahalad: 'prahlad', prahlada: 'prahlad', holi: 'holika', parshurama: 'parshuram', parashuram: 'parshuram', balarama: 'balram', balaram: 'balram', vaman: 'vamana', varah: 'varaha', narsimha: 'narasimha', narsingh: 'narasimha', kartik: 'kartikeya', murugan: 'kartikeya', ganga_maa: 'ganga', kaali: 'kali', maa_kali: 'kali', radha_rani: 'radha', king: 'raja', queen: 'rani', soldier: 'sainik', priest: 'pandit', farmer: 'kisan', old_man: 'vriddh', old_woman: 'vriddha', boy: 'balak', girl: 'balika', ravan: 'ravana', bhakt: 'male_devotee', bhaktin: 'female_devotee', devotee: 'male_devotee', arjun: 'male_devotee', arjuna: 'male_devotee', asura: 'daitya', rakshas: 'daitya', demon: 'daitya', sage: 'rishi', guru: 'rishi', muni: 'rishi', hanuman_ji: 'hanuman', shiv: 'shiva', mahadev: 'shiva', ganesh: 'ganesha', vishnu_ji: 'vishnu', bramha: 'brahma'};
const DEVI_ALIAS = channel ? {} : {sita: 'sita', parvati: 'parvati', lakshmi: 'lakshmi', laxmi: 'lakshmi', durga: 'durga', saraswati: 'saraswati'};
const BG_ALIAS = channel ? channel.config.aliases.backgrounds : {heaven: 'swarg', ocean: 'ksheer_sagar', sea: 'samudra', setu: 'samudra', night: 'night_city', city: 'night_city', cave: 'old_cave', ghat: 'river_ghat', river: 'river_ghat', ashram: 'gurukul', space: 'cosmos', universe: 'cosmos', yagya: 'yagya_sthal', havan: 'yagya_sthal', court: 'indra_sabha', village: 'gaon', hell: 'narak', yamlok: 'narak', sky: 'aakash', mountain: 'himalaya', himalayas: 'himalaya', vrindavan_dham: 'vrindavan', gokul: 'vrindavan', mathura: 'ayodhya', war: 'battlefield', kurukshetra: 'battlefield', underworld: 'patal'};
const TYPE_ALIAS = channel ? channel.config.aliases.types : {mistake: 'mistake_card', galti: 'mistake_card', rule: 'mistake_card', tip: 'mistake_card', character: 'single_character', versus: 'vs_battle', vs: 'vs_battle', list: 'dos_donts', quote: 'shloka_card', shloka: 'shloka_card', moral: 'moral_takeaway', outro: 'outro_cta', cta: 'outro_cta'};

// ---------- Gemini का जवाब पढ़ना ----------
function readScript(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let text = fenced ? fenced[1] : raw;
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a < 0 || b < 0) throw new Error('फ़ाइल में JSON नहीं मिला। Gemini का पूरा जवाब कॉपी किया है?');
  text = text.slice(a, b + 1);
  try {
    return JSON.parse(text);
  } catch {
    try {
      return JSON.parse(text.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1'));
    } catch (err) {
      throw new Error(`JSON में ग़लती है: ${err.message}\nGemini से कहें: "यह JSON ठीक करके दोबारा दो"`);
    }
  }
}

// ---------- जाँच और सुधार ----------
const editDistance = (a, b) => {
  const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const closest = (id, list) => {
  let best = null;
  let bestD = 3;
  for (const x of list) {
    const dd = editDistance(id, x);
    if (dd < bestD) {
      bestD = dd;
      best = x;
    }
  }
  return bestD <= (id.length > 7 ? 2 : 1) ? best : null;
};
function sanitize(script) {
  // इस script में बनाए नए पात्र
  inlineChars = {};
  for (const [rawId, def] of Object.entries(script.characters ?? {})) {
    const id = rawId.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_\-]/g, '');
    if (!id) continue;
    if (Object.keys(catalog.characters).includes(id)) {
      warnings.push(`characters.${rawId}: built-in पात्र का नाम है → विवरण छोड़ा, built-in इस्तेमाल होगा`);
      continue;
    }
    inlineChars[id] = sanitizeCustom(def, catalog.builder, `characters.${rawId}`, warnings, catalog.moods);
  }
  CHARS = [...new Set([...CHARS, ...Object.keys(inlineChars)])];

  const charRef = (c, fallback, at) => {
    if (!c) return {id: fallback};
    if (typeof c === 'string') c = {id: c};
    let id = String(c.id ?? '').toLowerCase().trim().replace(/\s+/g, '_');
    const out = {...c};
    if (DEVI_ALIAS[id]) {
      out.devi = {...(c.devi ?? {}), preset: DEVI_ALIAS[id]};
      id = 'devi';
    }
    if (CHAR_ALIAS[id] && !CHARS.includes(id)) id = CHAR_ALIAS[id];
    if (!CHARS.includes(id) && id.length >= 4) {
      // छोटी स्पेलिंग ग़लती (जैसे kumbhkarn) → सबसे नज़दीकी नाम
      const near = closest(id, CHARS);
      if (near) {
        warnings.push(`${at}: पात्र "${c.id}" → "${near}" माना`);
        id = near;
      }
    }
    if (!CHARS.includes(id)) {
      warnings.push(`${at}: पात्र "${c.id}" सूची में नहीं → "${fallback}"`);
      if (!out.label && c.id) out.label = String(c.id);
      id = fallback;
    }
    out.id = id;
    if (out.mood && !catalog.moods.includes(out.mood)) delete out.mood;
    if (id === 'devi' && out.devi?.preset && !catalog.deviPresets.includes(out.devi.preset)) out.devi.preset = 'sita';
    return out;
  };
  const bg = (v, at) => {
    const id = BGS.includes(v) ? v : BG_ALIAS[v] ?? v;
    if (BGS.includes(id)) return id;
    warnings.push(`${at}: बैकग्राउंड "${v}" सूची में नहीं → "${FALLBACK_BG}"`);
    return FALLBACK_BG;
  };
  const arr = (v) => (Array.isArray(v) ? v.filter(Boolean).map(String) : v ? [String(v)] : []);
  const pick = (v, list) => (list.includes(v) ? v : undefined);

  const scenes = (script.scenes ?? []).map((s, i) => {
    const at = `सीन ${i + 1}`;
    let type = TYPE_ALIAS[s.type] ?? s.type;
    if (!TYPES.includes(type)) {
      warnings.push(`${at}: type "${s.type}" पहचाना नहीं → "title"`);
      type = 'title';
    }
    const base = {type, background: bg(s.background, at)};
    for (const k of ['narration', 'voiceProfile', 'timingSource', 'duration', 'voiceover', 'words', 'keywords', 'subtitles']) if (s[k] !== undefined) base[k] = s[k];
    if (pick(s.camera, catalog.cameras)) base.camera = s.camera;
    if (pick(s.particles, catalog.particles)) base.particles = s.particles;
    if (pick(s.transition, catalog.transitions)) base.transition = s.transition;
    if (Array.isArray(s.sfx)) {
      base.sfx = s.sfx
        .map((x) => (typeof x === 'string' ? {id: x} : x))
        .filter((x) => {
          const ok = fs.existsSync(path.join(ROOT, 'public', 'audio', 'sfx', `${x.id}.mp3`));
          if (!ok) warnings.push(`${at}: sfx "${x.id}" की फ़ाइल नहीं मिली → हटाया`);
          return ok;
        });
    }
    switch (type) {
      case 'hook':
        return {...base, text: arr(s.text ?? s.lines ?? s.title), ...(s.highlight ? {highlight: s.highlight} : {}), ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {})};
      case 'title':
        return {...base, title: arr(s.title ?? s.lines ?? s.text), ...(s.subtitle ? {subtitle: s.subtitle} : {}), ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {})};
      case 'single_character':
        return {...base, character: charRef(s.character, fb('male_devotee'), at), ...(s.nameplate ?? s.label ? {nameplate: s.nameplate ?? s.label} : {}), ...(s.caption ?? s.lines ? {caption: arr(s.caption ?? s.lines)} : {})};
      case 'dialogue': {
        let lines = Array.isArray(s.lines) ? s.lines : [];
        if (!lines.length && s.text) lines = [{speaker: s.speaker ?? 'left', text: s.text}];
        lines = lines.map((l) => ({...l, speaker: l.speaker === 'right' ? 'right' : 'left', text: String(l.text ?? '')}));
        delete base.narration;
        return {...base, left: charRef(s.left, fb('male_devotee'), at), right: charRef(s.right, fb('rishi'), at), lines};
      }
      case 'vs_battle':
        return {...base, left: charRef(s.left, fb('male_devotee'), at), right: charRef(s.right, fb('daitya'), at), ...(s.leftLabel ? {leftLabel: s.leftLabel} : {}), ...(s.rightLabel ? {rightLabel: s.rightLabel} : {})};
      case 'mistake_card': {
        const icon = s.icon && catalog.icons[s.icon] ? s.icon : undefined;
        if (s.icon && !icon) warnings.push(`${at}: चित्र "${s.icon}" सूची में नहीं → हटाया`);
        return {
          ...base,
          title: String(s.title ?? s.text ?? ''),
          ...(s.number ? {number: Number(s.number)} : {}),
          ...(s.label ? {label: String(s.label)} : {}),
          ...(s.detail ? {detail: String(s.detail)} : {}),
          ...(icon ? {icon} : {}),
          verdict: s.verdict === 'right' ? 'right' : 'wrong',
          ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {}),
        };
      }
      case 'dos_donts': {
        const items = (v) =>
          (Array.isArray(v) ? v : v ? [v] : []).map((x) => {
            if (typeof x === 'string') return x;
            const icon = x?.icon && catalog.icons[x.icon] ? x.icon : undefined;
            return icon ? {text: String(x.text ?? ''), icon} : String(x?.text ?? '');
          });
        let dos = items(s.dos);
        let donts = items(s.donts);
        if (!dos.length && !donts.length && Array.isArray(s.items)) {
          dos = s.items.filter((x) => x.ok !== false).map((x) => x.text ?? x);
          donts = s.items.filter((x) => x.ok === false).map((x) => x.text);
        }
        return {...base, ...(s.title ? {title: s.title} : {}), dos, donts};
      }
      case 'shloka_card':
        return {...base, shloka: arr(s.shloka ?? s.lines), ...(s.meaning ? {meaning: s.meaning} : {}), ...(s.source ? {source: s.source} : {})};
      case 'moral_takeaway':
        return {...base, ...(s.heading ? {heading: s.heading} : {}), lines: arr(s.lines ?? s.text)};
      case 'outro_cta':
        return {...base, ...(s.cta ? {cta: s.cta} : {}), ...(s.channelName ? {channelName: s.channelName} : {}), ...(s.handle ? {handle: s.handle} : {}), ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {})};
      case 'narration':
        return {...base, ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {})};
      case 'text_card':
        return {...base, lines: arr(s.lines ?? s.text ?? s.title)};
      case 'jump_scare': {
        // आवाज़ नहीं बोली जाती; तेज़ ध्वनि अपने आप
        delete base.narration;
        return {...base, transition: 'cut', character: charRef(s.character, fb('male_devotee'), at), sfx: base.sfx?.length ? base.sfx : [{id: 'jump_scare_hit', at: 0, volume: 0.9}]};
      }
      case 'cliffhanger':
        return {...base, lines: arr(s.lines ?? s.text ?? s.title), ...(s.cta ? {cta: String(s.cta)} : {}), ...(s.character ? {character: charRef(s.character, fb('male_devotee'), at)} : {})};
      default:
        return base;
    }
  });
  if (!scenes.length) throw new Error('script में एक भी सीन नहीं है');
  const settings = {...(channel?.config.settings ?? {}), ...(script.settings ?? {})};
  if (channel) settings.voiceProfiles = {...channel.config.settings.voiceProfiles, ...script.settings?.voiceProfiles};
  if (flag('--safe-zone')) settings.debugSafeZone = true;
  // वॉटरमार्क: story में "watermark": "नाम" या {text,...} या false लिख सकते हैं
  if (script.watermark !== undefined) settings.watermark = typeof script.watermark === 'string' ? {text: script.watermark} : script.watermark;
  const wmArg = opt('--watermark');
  if (wmArg !== undefined) settings.watermark = wmArg === 'off' ? false : {...(typeof settings.watermark === 'object' ? settings.watermark : {}), text: wmArg};
  const {_help, aliases, fallback, ...channelConfig} = channel?.config ?? {};
  return {...(channel ? {channelId: channel.id, channelConfig} : {}), meta: script.meta ?? {title: script.title ?? baseName}, settings, ...(script.bgm ? {bgm: script.bgm} : {}), ...(Object.keys(inlineChars).length ? {characters: inlineChars} : {}), scenes};
}

// ---------- आवाज़ ----------
const parseWordBoundaries = (file) => {
  if (!file || !fs.existsSync(file)) return undefined;
  const raw = fs.readFileSync(file, 'utf8');
  const words = [];
  const re = /"Offset"\s*:\s*(\d+)\s*,\s*"Duration"\s*:\s*(\d+)\s*,\s*"text"\s*:\s*\{\s*"Text"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(raw))) {
    const start = Number(m[1]) / 1e7;
    words.push({text: JSON.parse(`"${m[3]}"`), start, end: start + Number(m[2]) / 1e7});
  }
  return words.length ? words : undefined;
};

// Python वाला edge-tts (पहली पसंद)
const runPython = (args, showOutput = false) =>
  new Promise((resolve, reject) => {
    const tryCmd = (cmds) => {
      if (!cmds.length) return reject(new Error('Python नहीं मिला'));
      const p = spawn(cmds[0], args, {stdio: ['ignore', showOutput ? 'inherit' : 'pipe', 'pipe']});
      let err = '';
      p.stderr.on('data', (d) => {
        err += d;
        if (showOutput && /\d+%|Downloading/.test(String(d))) process.stdout.write('.');
      });
      p.on('error', () => {p.removeAllListeners('close'); tryCmd(cmds.slice(1));});
      p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(err.trim().split('\n').slice(-3).join(' | ') || `exit ${code}`))));
    };
    tryCmd(process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']);
  });

async function ttsEdgePython(text, absFile, {edgeVoice:voice, rate, pitch}) {
  const wordsFile = absFile.replace(/\.mp3$/, '.words.json');
  await runPython([
    path.join(ROOT, 'pipeline', 'edge_tts_words.py'),
    '--text', text, '--voice', voice,
    `--rate=${rate}`, `--pitch=${pitch}`,
    '--out', absFile, '--words', wordsFile,
  ]);
  const words = JSON.parse(fs.readFileSync(wordsFile, 'utf8'));
  fs.rmSync(wordsFile, {force: true});
  return words.length ? words : undefined;
}

// Node वाला msedge-tts (Python न हो तो)
async function ttsEdgeNode(text, absFile, {edgeVoice:voice, rate, pitch}) {
  const {MsEdgeTTS, OUTPUT_FORMAT} = await import('msedge-tts');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tts-'));
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {wordBoundaryEnabled: true});
    const {audioFilePath, metadataFilePath} = await tts.toFile(tmp, text, {rate: rate, pitch: pitch});
    if (!fs.existsSync(audioFilePath) || fs.statSync(audioFilePath).size < 1000) throw new Error('ख़ाली ऑडियो मिला');
    fs.copyFileSync(audioFilePath, absFile);
    return parseWordBoundaries(metadataFilePath);
  } finally {
    tts.close();
    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

async function ttsEdge(text, absFile, voice) {
  // Edge का सर्वर कभी-कभी पहली बार में जवाब नहीं देता — 3 बार कोशिश, बीच में रुककर
  let last;
  for (const wait of [0, 4000, 10000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try {
      return await ttsEdgePython(text, absFile, voice);
    } catch (e1) {
      try {
        return await ttsEdgeNode(text, absFile, voice);
      } catch (e2) {
        last = new Error(`Python edge-tts: ${e1.message}  ||  Node msedge-tts: ${e2.message ?? e2}`);
      }
    }
  }
  throw last;
}

async function ttsElevenLabs(text, absFile, opts) {
  const key = process.env.ELEVENLABS_API_KEY;
  const voiceId = opts.voiceId ?? process.env.ELEVENLABS_VOICE_ID;
  if (!key || !voiceId) throw new Error('ElevenLabs के लिए .env में ELEVENLABS_API_KEY और ELEVENLABS_VOICE_ID चाहिए');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json'},
    body: JSON.stringify({text, model_id: process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2'}),
  });
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  fs.writeFileSync(absFile, Buffer.from(await res.arrayBuffer()));
  return undefined;
}

async function render(script) {
  const {bundle} = await import('@remotion/bundler');
  const {renderMedia, selectComposition} = await import('@remotion/renderer');
  const browserExecutable = process.env.BROWSER_EXECUTABLE || null;
  console.log('📦 प्रोजेक्ट बंडल हो रहा है...');
  const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public')});
  const chromiumOptions = process.env.RENDER_GL ? {gl: process.env.RENDER_GL} : {};
  const composition = await selectComposition({serveUrl, id: 'Video', inputProps: script, browserExecutable, chromiumOptions});
  console.log(`🎬 रेंडर: ${composition.width}×${composition.height}, ${(composition.durationInFrames / composition.fps).toFixed(1)} सेकंड`);
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    scale: Number(process.env.RENDER_SCALE) || 1,
    outputLocation: outFile,
    inputProps: script,
    browserExecutable,
    chromiumOptions,
    concurrency: Math.max(1, Math.min(os.cpus().length, Number(process.env.RENDER_CONCURRENCY) || 4)),
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) {
        last = p;
        process.stdout.write(`${p * 10}% `);
      }
    },
  });
  console.log(`\n✅ वीडियो तैयार: ${outFile}`);
}

// ---------- चलाओ ----------
try {
  let script = sanitize(readScript(inputPath));
  console.log(`📖 "${script.meta.title}" — ${script.scenes.length} सीन${script.characters ? `, नए पात्र: ${Object.keys(script.characters).join(', ')}` : ''}`);
  if (warnings.length) {
    console.log('⚠️  कुछ चीज़ें अपने आप ठीक कीं:');
    for (const w of warnings) console.log('   • ' + w);
  }
  // Gemini के बनाए नए पात्र लाइब्रेरी में सेव करो, ताकि अगली बार सूची में रहें
  if (!flag('--check') && !flag('--no-save-characters') && script.characters) {
    const dir = channel ? path.join(channel.dir, 'characters') : path.join(ROOT, 'custom', 'characters');
    fs.mkdirSync(dir, {recursive: true});
    const saved = [];
    for (const [id, def] of Object.entries(script.characters)) {
      const f = path.join(dir, `${id}.json`);
      if (fs.existsSync(f) || manifest.characters[id]) continue; // पहले से है तो छेड़ो मत
      fs.writeFileSync(f, JSON.stringify(def, null, 2) + '\n');
      saved.push(id);
    }
    if (saved.length) {
      if (channel) writeChannelPrompt(ROOT, channel.id);
      else writePrompt(ROOT);
      fs.writeFileSync(path.join(ROOT, 'out', 'new-characters.txt'), saved.join('\n') + '\n', {flag: 'a'});
      console.log(`💾 नए पात्र लाइब्रेरी में सेव हुए: ${saved.join(', ')} (PROMPT_FOR_GEMINI.md भी अपडेट)`);
    }
  }
  // चैनल के अपने पात्र script में ही भेजो (src/generated/assets.json में सिर्फ़ सनातन वाले हैं)
  if (channel) {
    const used = new Set(script.scenes.flatMap((s) => [s.character?.id, s.left?.id, s.right?.id]));
    for (const id of used) if (manifest.characters[id]?.kind === 'custom') script.characters = {...script.characters, [id]: script.characters?.[id] ?? manifest.characters[id].def};
  }
  const jobs = plan(script,voiceEngine,genderOf,ROOT);
  if (flag('--check')) {
    console.log('✅ script ठीक है (--check: वीडियो नहीं बनाया)');
    process.exit(0);
  }
  try {
    await generate(jobs, {engine:voiceEngine,root:ROOT,baseName,refresh:flag('--refresh-voice'),
    online:voiceEngine==='elevenlabs' ? ttsElevenLabs : ttsEdge,runPython,align:flag('--align-words')});
  } catch (e) {
    throw Error('आवाज़ नहीं बन पाई (' + voiceEngine + '): ' + e.message);
  }
  fs.writeFileSync(outFile.replace(/\.mp4$/i, '.script.json'), JSON.stringify(script, null, 2));
  if (!flag('--voice-only')) await render(script);
} catch (err) {
  console.error('❌', err.message ?? err);
  process.exit(1);
}
