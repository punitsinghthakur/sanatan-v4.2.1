// ============================================================
//  चैनल = channels/<id>/ फ़ोल्डर। इंजन एक ही है, चैनल सिर्फ़ ये बदलता है:
//    channel.json          नाम, थीम, BGM, आवाज़, aliases, fallback
//    catalog.json          Gemini को दिखने वाली और मान्य चीज़ों की सूची
//    characters/<id>.json  विवरण से बने पात्र
//    prompt.template.md    Gemini प्रॉम्प्ट का साँचा → PROMPT_FOR_GEMINI.md बनता है
//  चैनल न दिया हो तो सब पहले जैसा (सनातन) चलता है।
//
//  प्रॉम्प्ट दोबारा बनाना:  npm run prompt:horror
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sanitizeCustom, scanAssets} from './assets.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

export const channelIds = (ROOT) => {
  const dir = path.join(ROOT, 'channels');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => fs.existsSync(path.join(dir, x, 'channel.json'))) : [];
};

// कौन सा चैनल: --channel → stories/<चैनल>/ फ़ोल्डर → JSON के अंदर "channelId"
export function detectChannel(ROOT, inputPath, wanted) {
  const ids = channelIds(ROOT);
  if (wanted !== undefined) {
    if (wanted === 'sanatan') return null;
    if (!ids.includes(wanted)) throw new Error(`चैनल "${wanted}" नहीं मिला। मौजूद: sanatan, ${ids.join(', ')}`);
    return wanted;
  }
  const rel = path.relative(path.join(ROOT, 'stories'), path.resolve(inputPath)).split(path.sep);
  if (rel.length > 1 && ids.includes(rel[0])) return rel[0];
  if (fs.existsSync(inputPath)) {
    const id = fs.readFileSync(inputPath, 'utf8').match(/"channelId"\s*:\s*"([a-z0-9_-]+)"/i)?.[1];
    if (id && ids.includes(id)) return id;
  }
  return null;
}

// scanAssets() जैसा ही जवाब, पर इस चैनल की चीज़ों का
export function loadChannel(ROOT, id) {
  const dir = path.join(ROOT, 'channels', id);
  const config = json(path.join(dir, 'channel.json'));
  const base = scanAssets(ROOT);
  const catalog = {icons: base.catalog.icons, deviPresets: [], ...json(path.join(dir, 'catalog.json')), builder: base.catalog.builder};
  const warnings = [];
  const characters = {};
  const charDir = path.join(dir, 'characters');
  for (const f of fs.existsSync(charDir) ? fs.readdirSync(charDir).filter((x) => x.endsWith('.json')).sort() : []) {
    const cid = path.basename(f, '.json');
    characters[cid] = {kind: 'custom', def: sanitizeCustom(json(path.join(charDir, f)), catalog.builder, `${id}/characters/${f}`, warnings, catalog.moods)};
  }
  // फ़ोटो दोनों चैनलों के साझे फ़ोल्डर में हैं; साथ की .json में "channel": "<id>" हो तो सिर्फ़ उसी चैनल की
  for (const [cid, c] of Object.entries(base.manifest.characters)) if (c.kind === 'image' && c.channel === id && !characters[cid]) characters[cid] = c;
  const backgrounds = Object.fromEntries(Object.entries(base.manifest.backgrounds).filter(([, b]) => b.channel === id));
  return {id, dir, config, manifest: {characters, backgrounds}, warnings, catalog};
}

export function writeChannelPrompt(ROOT, id) {
  const {dir, config, manifest, catalog} = loadChannel(ROOT, id);
  const b = catalog.builder;
  const code = (a) => a.map((x) => `\`${x}\``).join(', ');
  const list = (o) => Object.entries(o).map(([k, v]) => `- \`${k}\` — ${v}`).join('\n');
  const describe = (o) => Object.fromEntries(Object.entries(o).map(([k, c]) => {
    const d = c.def ?? c;
    return [k, `${d.name ?? k}${d.desc ? ` (${d.desc})` : ''}`];
  }));
  const values = {
    CHANNEL: config.channel.name,
    CHARACTERS: list({...Object.fromEntries(Object.entries(catalog.characters).map(([k, v]) => [k, v.desc])), ...describe(manifest.characters)}),
    MOODS: code(catalog.moods),
    BUILDER: ['gender', 'age', 'size', 'head', 'beard', 'outfit'].map((k) => `- \`${k}\`: ${code(b[k])}`).join('\n'),
    ITEMS: code(['none', 'danda', 'diya', 'axe', 'book', 'mala', 'kalash']),
    COLORS: code(b.colorFields),
    BACKGROUNDS: list({...catalog.backgrounds, ...describe(manifest.backgrounds)}),
    CAMERAS: code(catalog.cameras),
    PARTICLES: code(catalog.particles),
    TRANSITIONS: code(catalog.transitions),
    SFX: list(catalog.sfx),
    SCENES: list(catalog.sceneTypes),
    EXAMPLE: JSON.stringify(json(path.join(dir, 'example.json')), null, 2),
  };
  const text = fs.readFileSync(path.join(dir, 'prompt.template.md'), 'utf8').replace(/\{\{([A-Z]+)\}\}/g, (_, k) => {
    if (!(k in values)) throw new Error(`prompt.template.md: {{${k}}} अनजान है`);
    return values[k];
  });
  const out = path.join(dir, 'PROMPT_FOR_GEMINI.md');
  fs.writeFileSync(out, text);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const id of process.argv[2] ? [process.argv[2]] : channelIds(DEFAULT_ROOT)) console.log(`✅ प्रॉम्प्ट बना: ${writeChannelPrompt(DEFAULT_ROOT, id)}`);
}
