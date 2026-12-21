import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {scanAssets} from '../pipeline/assets.mjs';
const {catalog,manifest,warnings}=scanAssets(undefined,{write:false});
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const chars=manifest.characters;
const ids=Object.keys(chars);
const animals=ids.filter(id=>chars[id].kind==='animal');
const total=ids.length+Object.keys(catalog.characters).length-1+catalog.deviPresets.length;
const legends=Object.keys(read('custom/legends.json'));
test('registry, gallery counts and prompt',()=>{
 console.log({total,legends:legends.length,animals:animals.length,pages:Math.ceil(total/30)});
 assert.deepEqual(warnings,[]);
 assert.ok(total>=350&&animals.length>=100);
 assert.deepEqual(read('src/generated/assets.json'),manifest);
 const prompt=readFileSync('PROMPT_FOR_GEMINI.md','utf8');
 for(const id of [...animals,...legends])assert.ok(prompt.includes('`'+id+'`'),id);
});
test('named sets and companions',()=>{
 for(const id of ('matsya kurma varaha narasimha vamana parshuram ram krishna buddha kalki surya chandra mangal budh brihaspati shukra shani rahu ketu kali tara tripura_sundari bhuvaneshwari tripura_bhairavi chhinnamasta dhumavati baglamukhi matangi kamala khatu_shyam bhairav nandi sheshnag jagannath chitragupt').split(' ')){
  assert.ok(chars[id]||catalog.characters[id],id);
 }
 for(const id of legends){
  const d=chars[id].def;
  if(d.companion)assert.ok(animals.includes(d.companion));
 }
});
test('every character survives story parsing by exact id',()=>{
 const dir=mkdtempSync(join(tmpdir(),'characters-'));
 try{
  const input=join(dir,'all.json');
  writeFileSync(input,JSON.stringify({scenes:ids.map(id=>({type:'single_character',background:'forest',character:{id}}))}));
  execFileSync(process.execPath,['pipeline/make-video.mjs',input,'--no-voice','--voice-only','--out',join(dir,'all.mp4')]);
  assert.deepEqual(read(join(dir,'all.script.json')).scenes.map(s=>s.character.id),ids);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
