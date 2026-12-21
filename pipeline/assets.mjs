#!/usr/bin/env node
// ============================================================
//  फ़ोल्डरों में रखे नए पात्र और बैकग्राउंड ढूँढकर src/generated/assets.json बनाता है।
//
//  custom/characters/<id>.json          → विवरण से बना पात्र (पात्र बनाने वाला सिस्टम)
//  public/art/characters/<id>.png       → फ़ोटो वाला पात्र
//      <id>_talk.png, <id>_angry.png, <id>_serious.png, <id>_blessing.png  (वैकल्पिक रूप)
//      <id>.json  {"name": "...", "gender": "male|female", "aura": "divine|dark|calm|none", "height": 480}
//  public/art/backgrounds/<id>.jpg|png  → फ़ोटो वाला बैकग्राउंड
//      <id>.json  {"name": "...", "particles": "golden_dust", "desc": "..."}
//
//  अपने आप चलता है (npm run make / studio / prompt), हाथ से: npm run assets
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG = /\.(png|webp|jpe?g|svg)$/i;
const VARIANTS = ['talk', 'angry', 'serious', 'blessing', 'calm'];

const normId = (s) => s.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_\-]/g, '');
const readJson = (f, warnings) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    warnings.push(`${path.basename(f)} पढ़ी नहीं गई: ${e.message}`);
    return null;
  }
};

// पात्र-विवरण की जाँच (ग़लत विकल्प हटाता है)
export function sanitizeCustom(def, builder, where, warnings) {
  const out = {};
  if (!def || typeof def !== 'object') return out;
  const enums = ['gender', 'size', 'face', 'head', 'beard', 'outfit', 'jewelry', 'tilak', 'vahana', 'aura', 'age'];
  for (const [k, v] of Object.entries(def)) {
    if (enums.includes(k)) {
      if (builder[k].includes(v)) out[k] = v;
      else warnings.push(`${where}: ${k} = "${v}" मान्य नहीं (विकल्प: ${builder[k].join(', ')}) → हटाया`);
    } else if (builder.itemFields.includes(k)) {
      if (builder.items.includes(v)) out[k] = v;
      else warnings.push(`${where}: ${k} = "${v}" मान्य नहीं (विकल्प: ${builder.items.join(', ')}) → हटाया`);
    } else if (k === 'arms') {
      out.arms = [4, 8].includes(Number(v)) ? Number(v) : 2;
    } else if (k === 'heads') {
      out.heads = Number(v) === 3 ? 3 : 1;
    } else if (k === 'extraHolds') {
      out.extraHolds = (Array.isArray(v) ? v : [v]).filter((x) => builder.items.includes(x)).slice(0, 4);
    } else if (k === 'extras') {
      out.extras = (Array.isArray(v) ? v : [v]).filter((x) => {
        const ok = builder.extras.includes(x);
        if (!ok) warnings.push(`${where}: extra "${x}" मान्य नहीं → हटाया`);
        return ok;
      });
    } else if (k === 'mood') {
      if (['calm', 'angry', 'serious', 'blessing'].includes(v)) out.mood = v;
    } else if (builder.colorFields.includes(k) || builder.textFields.includes(k)) {
      if (typeof v === 'string') out[k] = v;
    }
  }
  return out;
}

export function scanAssets(ROOT = DEFAULT_ROOT, {write = true} = {}) {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'));
  const warnings = [];
  const characters = {};
  const backgrounds = {};
  const builtinChars = Object.keys(catalog.characters);
  const builtinBgs = Object.keys(catalog.backgrounds);

  // 1) विवरण वाले पात्र
  const customDir = path.join(ROOT, 'custom', 'characters');
  if (fs.existsSync(customDir)) {
    for (const f of fs.readdirSync(customDir).filter((x) => x.endsWith('.json')).sort()) {
      const id = normId(path.basename(f, '.json'));
      if (builtinChars.includes(id)) {
        warnings.push(`custom/characters/${f}: "${id}" पहले से built-in पात्र है → छोड़ा`);
        continue;
      }
      const raw = readJson(path.join(customDir, f), warnings);
      if (raw) characters[id] = {kind: 'custom', def: sanitizeCustom(raw, catalog.builder, `custom/characters/${f}`, warnings)};
    }
  }

  // 2) फ़ोटो वाले पात्र
  const artChars = path.join(ROOT, 'public', 'art', 'characters');
  if (fs.existsSync(artChars)) {
    const files = fs.readdirSync(artChars).filter((x) => IMG.test(x)).sort();
    for (const f of files) {
      const base = path.basename(f).replace(IMG, '');
      const m = base.match(new RegExp(`^(.*)_(${VARIANTS.join('|')})$`));
      if (m) continue; // रूप (variant) — मुख्य फ़ाइल के साथ जुड़ेगा
      const id = normId(base);
      if (builtinChars.includes(id) || characters[id]) {
        warnings.push(`art/characters/${f}: "${id}" नाम पहले से है → छोड़ा`);
        continue;
      }
      const variants = {};
      for (const v of VARIANTS) {
        const vf = files.find((x) => x.replace(IMG, '') === `${base}_${v}`);
        if (vf) variants[v] = `art/characters/${vf}`;
      }
      const metaFile = path.join(artChars, `${base}.json`);
      const meta = fs.existsSync(metaFile) ? readJson(metaFile, warnings) ?? {} : {};
      characters[id] = {kind: 'image', src: `art/characters/${f}`, variants, name: meta.name ?? base, gender: meta.gender === 'female' ? 'female' : 'male', aura: meta.aura ?? 'none', height: meta.height, halfWidth: meta.halfWidth, desc: meta.desc};
    }
  }

  // 3) फ़ोटो वाले बैकग्राउंड
  const artBgs = path.join(ROOT, 'public', 'art', 'backgrounds');
  if (fs.existsSync(artBgs)) {
    for (const f of fs.readdirSync(artBgs).filter((x) => IMG.test(x)).sort()) {
      const base = path.basename(f).replace(IMG, '');
      const id = normId(base);
      if (builtinBgs.includes(id)) {
        warnings.push(`art/backgrounds/${f}: "${id}" पहले से built-in बैकग्राउंड है → छोड़ा`);
        continue;
      }
      const metaFile = path.join(artBgs, `${base}.json`);
      const meta = fs.existsSync(metaFile) ? readJson(metaFile, warnings) ?? {} : {};
      backgrounds[id] = {src: `art/backgrounds/${f}`, name: meta.name ?? base, particles: catalog.particles.includes(meta.particles) ? meta.particles : 'none', desc: meta.desc};
    }
  }

  // The extension is appended to keep existing gallery pages stable.
  const loadPack = name => readJson(path.join(ROOT, 'custom', name + '.json'), warnings) ?? {};
  const reserve = id => {
    if (!/^[a-z][a-z0-9_]*$/.test(id) || builtinChars.includes(id) || Object.hasOwn(characters,id)) {
      throw Error('Duplicate or invalid character ID: '+id);
    }
  };
  const fauna = loadPack('fauna');
  const animalIds = new Set(Object.values(fauna).flatMap(group=>Object.keys(group)));
  for (const [id, raw] of Object.entries(loadPack('legends'))) {
    reserve(id);
    const def = sanitizeCustom(raw,catalog.builder,'legends.'+id,warnings);
    if (raw.companion) {
      if (!animalIds.has(raw.companion)) throw Error('Unknown companion: '+raw.companion);
      def.companion=raw.companion;
    }
    characters[id]={kind:'custom',def};
  }
  for (const [category, group] of Object.entries(fauna)) {
    for (const [id,[name,shape,coat,accent,gender='male']] of Object.entries(group)) {
      reserve(id);
      characters[id]={kind:'animal',name,category,gender,shape};
    }
  }
  const manifest = {characters, backgrounds};
  if (write) {
    const out = path.join(ROOT, 'src', 'generated', 'assets.json');
    fs.mkdirSync(path.dirname(out), {recursive: true});
    const next = JSON.stringify(manifest, null, 2) + '\n';
    if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== next) fs.writeFileSync(out, next);
  }
  return {manifest, warnings, catalog};
}

// सीधे चलाने पर: सूची दिखाओ
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {manifest, warnings} = scanAssets();
  const cs = Object.entries(manifest.characters);
  console.log(`🧍 नए पात्र (${cs.length}): ${cs.map(([id, c]) => `${id}${c.kind === 'image' ? ' [फ़ोटो]' : ''}`).join(', ') || '—'}`);
  console.log(`🏞️  नए बैकग्राउंड (${Object.keys(manifest.backgrounds).length}): ${Object.keys(manifest.backgrounds).join(', ') || '—'}`);
  for (const w of warnings) console.log('⚠️  ' + w);
}
