import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {detectChannel, loadChannel} from '../pipeline/channels.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'horror-'));
process.on('exit', () => fs.rmSync(tmp, {recursive: true, force: true}));
const run = (...a) => promisify(execFile)('node', [path.join(ROOT, 'pipeline/make-video.mjs'), ...a], {cwd: ROOT});
const write = (name, data) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(data));
  return f;
};

test('चैनल की पहचान: फ़्लैग, फ़ोल्डर, channelId', () => {
  assert.equal(detectChannel(ROOT, path.join(ROOT, 'stories/horror/x.json')), 'horror');
  assert.equal(detectChannel(ROOT, path.join(ROOT, 'stories/ganesh.json')), null);
  assert.equal(detectChannel(ROOT, path.join(ROOT, 'stories/horror/x.json'), 'sanatan'), null);
  assert.equal(detectChannel(ROOT, write('id.json', {channelId: 'horror'})), 'horror');
  assert.throws(() => detectChannel(ROOT, 'x.json', 'nope'), /नहीं मिला/);
});

test('catalog की हर चीज़ code में मौजूद है', () => {
  const {catalog, config, manifest, warnings} = loadChannel(ROOT, 'horror');
  const src = (f) => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
  assert.deepEqual(warnings, []);
  for (const id of Object.keys(catalog.characters)) assert.match(src('library/horror/characters.tsx'), new RegExp(`\\n  ${id}: \\{component`));
  const bgs = src('library/horror/backgrounds.tsx') + src('library/backgrounds/index.tsx');
  for (const id of Object.keys(catalog.backgrounds)) assert.match(bgs, new RegExp(`\\n  ${id}: \\{component`));
  for (const id of catalog.transitions.filter((x) => x !== 'cut')) assert.ok(src('transitions.tsx').includes(`case '${id}'`), id);
  for (const id of Object.keys(catalog.sceneTypes)) assert.ok(src('scenes/index.tsx').includes(`case '${id}'`), id);
  for (const id of Object.keys(catalog.sfx)) assert.ok(fs.existsSync(path.join(ROOT, 'public/audio/sfx', `${id}.mp3`)), id);
  assert.ok(fs.existsSync(path.join(ROOT, 'public', config.bgm.src)));
  // alias और fallback असली नामों पर जाएँ
  const chars = [...Object.keys(catalog.characters), ...Object.keys(manifest.characters)];
  for (const v of [config.fallback.character, ...Object.values(config.aliases.characters)]) assert.ok(chars.includes(v), v);
  for (const v of [config.fallback.background, ...Object.values(config.aliases.backgrounds)]) assert.ok(v in catalog.backgrounds, v);
  for (const v of Object.values(config.aliases.types)) assert.ok(v in catalog.sceneTypes, v);
});

test('हॉरर कहानी साफ़ जाँच पास करती है', async () => {
  const {stdout} = await run('stories/horror/haveli-ki-khidki.json', '--check');
  assert.match(stdout, /script ठीक है/);
  assert.doesNotMatch(stdout, /अपने आप ठीक कीं/);
});

test('हॉरर में देवता नहीं, सनातन में भूत नहीं', async () => {
  const mk = (id, bg) => ({scenes: [{type: 'single_character', background: bg, character: {id}, narration: 'क'}]});
  const [h, s] = await Promise.all([
    run(write('h.json', mk('krishna', 'temple')), '--channel', 'horror', '--check'),
    run(write('s.json', mk('chudail', 'shamshan')), '--check'),
  ]);
  assert.match(h.stdout, /"krishna" सूची में नहीं → "village_man"/);
  assert.match(h.stdout, /"temple" सूची में नहीं → "lonely_road"/);
  assert.match(s.stdout, /"chudail" सूची में नहीं → "male_devotee"/);
  assert.match(s.stdout, /"shamshan" सूची में नहीं → "temple"/);
});
