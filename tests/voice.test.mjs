import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {plan,generate,local,resolvePacing} from '../pipeline/voices.mjs';
const root = fs.mkdtempSync(path.join(os.tmpdir(),'sanatan-'));
fs.writeFileSync(path.join(root,'channel.config.json'),'{"settings":{"narrator":"female"}}');
process.on('exit',()=>fs.rmSync(root,{recursive:true,force:true}));
const story = {settings:{voiceProfiles:{guru:{rate:'-7%', slow:1.2}, soft:{gender:'female'}}},
 scenes:[{narration:'ॐ नमः शिवाय।'}, {type:'dialogue',left:{id:'guru'},right:{id:'boy'},
 lines:[{text:'जय हो',speaker:'left'},{text:'जय हो',speaker:'right',voiceProfile:'soft'}]}]};
const jobs=(engine='edge',data=story)=>plan(data,engine,()=> 'male',root);
test('channel, character, named line, scene override',()=>{
 const j=jobs();
 assert.equal(j[0].opts.gender,'female');
 assert.equal(j[1].opts.rate,'-7%');
 assert.equal(j[2].opts.gender,'female');
 const s=structuredClone(story);
 s.scenes[0].voiceProfile='male';
 assert.equal(jobs('edge',s)[0].opts.gender,'male');
 s.scenes[0].voiceProfile='typo';
 assert.throws(()=>jobs('edge',s),/invalid voice profile/);
 assert.deepEqual(jobs('none'),[]);
});
test('selective cache invalidation, corrupt metadata, failed refresh',async()=>{
 let calls=0;
 const opts={engine:'edge',baseName:'test',root,online:async(t,out)=>{
   calls++; fs.writeFileSync(out,Buffer.alloc(256,calls));
 }};
 const s=structuredClone(story);
 const run=(extra={})=>generate(jobs('edge',s),{...opts,...extra});
 await run(); await run(); assert.equal(calls,3);
 s.settings.voiceProfiles.guru.rate='-5%';
 await run(); assert.equal(calls,4);
 const dir=path.join(root,'public/generated/test/edge');
 fs.writeFileSync(path.join(dir,'scene-01.json'),'{');
 await run(); assert.equal(calls,5);
 await assert.rejects(run({refresh:true,online:async()=>{throw Error('offline')}}));
 await run(); assert.equal(calls,5);
 await run({refresh:true}); assert.equal(calls,8);
});
for(const engine of local) test(engine+' refresh and reuse (stub)',async()=>{
 let count=0;
 const runPython=async args=>{
  const batch=JSON.parse(fs.readFileSync(args.at(-1)));
  if(args[0].endsWith('word_timing.py')) {
   fs.writeFileSync(args[2],JSON.stringify(batch.map(()=>({words:[],source:'stub'}))));
   return;
  }
  count++;
  for(const j of batch){
   const buf=Buffer.alloc(256); buf.write('WAVE',8); fs.writeFileSync(j.out,buf);
   if (['indictts','mithi'].includes(engine)) fs.writeFileSync(j.out+'.pacing.json',JSON.stringify({raw_seconds:2,trimmed_seconds:1.1,clipped_samples:0}));
  }
 };
 for(const refresh of [false,true,false]) await generate(jobs(engine),{engine,baseName:'test',root,runPython,refresh});
 assert.equal(count,2);
});

import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('video defaults and explicit engine overrides', () => {
  const cwd = fileURLToPath(new URL('../', import.meta.url));
  const check = (engine, ...args) => execFileSync(process.execPath,
    ['pipeline/make-video.mjs', 'stories/awaz-sample.json', '--check', ...args],
    {cwd, env:{...process.env, VOICE_ENGINE:engine}, encoding:'utf8'});
  assert.match(check(' '), /Voice engine: indictts/);
  assert.match(check('edge'), /Voice engine: edge/);
  assert.match(check('piper','--voice','edge'), /Voice engine: edge/);
  assert.match(check('indictts','--no-voice'), /Voice engine: none/);
  const sample = {settings:{},scenes:[{narration:'कथा'}, {type:'dialogue',left:{id:'devi'},
    right:{id:'rishi'},lines:[{speaker:'left',text:'प्रश्न'},{speaker:'right',text:'उत्तर'}]}]};
  const voices = plan(sample,'indictts',id=>id==='devi'?'female':'male',cwd);
  assert.deepEqual(voices.map(j=>j.opts.gender),['male','female','male']);
});


test('reference pacing defaults and cache invalidation',()=>{
  assert.deepEqual(resolvePacing(), {timing:'auto',dialogueGap:.24,maxSentencePause:.23,sceneLead:.19,sceneTail:.19,targetRmsDbfs:-20,peakDbfs:-1});
  const first=jobs('indictts');
  assert.equal(first[0].opts.pacing.maxSentencePause,.23);
  const updated=structuredClone(story);
  updated.settings.pacing={maxSentencePause:.18};
  assert.notEqual(jobs('indictts', updated)[0].key, first[0].key);
  assert.throws(()=>resolvePacing({}, {maxSentencePause: 2}),/Invalid pacing/);
  assert.throws(()=>resolvePacing({}, {sceneLead: -1}),/Invalid pacing/);
  assert.throws(()=>resolvePacing({}, {timing:'unsupported'}),/timing/);
});

 test('Mithi is opt-in, pinned and paced; validates voices',()=>{
 const j=jobs('mithi');
 assert.deepEqual(j.map(x=>x.opts.speaker),['charvi','satvik','charvi']);
 assert.match(j[0].opts.modelRevision,/^[a-f0-9]{40}$/);
 assert.equal(j[0].opts.pacing.maxSentencePause,.23);
 const s=structuredClone(story); s.scenes[0].voiceProfile={speaker:'wrong'};
 assert.throws(()=>jobs('mithi',s),/Unknown Mithi speaker/);
 });
