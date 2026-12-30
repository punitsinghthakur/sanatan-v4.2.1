import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const json = file => JSON.parse(read(file));
const story = json('stories/sundarkand-part-01.json');
test('unbranded defaults in both renderer copies', () => {
  for (const prefix of ['', 'sanatan-video/']) {
    const cfg = json(prefix + 'channel.config.json');
    assert.equal(cfg.channel.name, '');
    assert.equal(cfg.channel.handle, '');
    assert.equal(cfg.watermark.enabled, false);
    assert.equal(cfg.watermark.text, '');
    for (const file of ['src/resolve.ts', 'src/scenes/index.tsx', 'pipeline/make-prompt.mjs']) {
      assert.doesNotMatch(read(prefix + file), /सनातन सार|@sanatan\.saar/);
    }
  }
});
test('first episode has a 120-second storyboard, voice-first pacing and no default audio bed', () => {
  assert.equal(story.scenes.length, 10);
  assert.equal(story.scenes.reduce((sum, s) => sum + s.duration, 0), 120);
  assert.ok(story.scenes.every(s => s.transition === 'cut'));
  assert.equal(story.scenes[0].type, 'hook');
  assert.equal(story.scenes[0].duration, 5);
  assert.equal(story.settings.pacing.timing, 'auto');
  assert.equal(story.settings.pacing.maxSentencePause, .23);
  assert.ok(story.scenes.reduce((n,s)=>n+s.narration.trim().split(/\s+/).length,0)>300);
  assert.equal(story.settings.watermark, false);
  assert.equal(story.bgm.src, '');
  assert.doesNotMatch(JSON.stringify(story), /सनातन सार|@sanatan\.saar/);
  const result = execFileSync(process.execPath, ['pipeline/make-video.mjs','stories/sundarkand-part-01.json','--check'], {
    cwd: fileURLToPath(new URL('../',import.meta.url)),
    env: {...process.env, VOICE_ENGINE:'indictts'}, encoding:'utf8'
  });
  assert.match(result,/Voice engine: indictts/);
  assert.doesNotMatch(result,/सूची में नहीं/);
});
