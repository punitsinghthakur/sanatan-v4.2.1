import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

export const local = ['piper','indicf5','indictts','parler'];
const fields = {edge:['edgeVoice','rate','pitch'], piper:['piper','slow'], indictts:['speaker'],
  indicf5:['reference'], parler:['description'], elevenlabs:['voiceId']};
const hash = data => createHash('sha256').update(data).digest('hex');
const env = process.env;
function options(engine, p, root) {
  const f = p.gender === 'female';
  const gender = f ? 'female' : 'male';
  const opts = {gender};
  for (const k of fields[engine]) if (p[k] !== undefined) opts[k] = p[k];
  if (engine === 'edge') {
    opts.edgeVoice ??= f ? env.EDGE_VOICE_FEMALE ?? 'hi-IN-SwaraNeural' : env.EDGE_VOICE ?? 'hi-IN-MadhurNeural';
    opts.rate ??= env.EDGE_RATE ?? '-8%';
    opts.pitch ??= env.EDGE_PITCH ?? '-2Hz';
    if (!/^[+-]\d+%$/.test(opts.rate) || !/^[+-]\d+Hz$/.test(opts.pitch)) throw Error('Edge rate/pitch जैसे -8% और -2Hz लिखें');
  }
  if (engine === 'indicf5') {
    const stem = opts.reference ?? (f ? 'kathavachak_stri' : 'kathavachak');
    if (!/^[a-zA-Z0-9_-]+$/.test(stem)) throw Error('Invalid reference name');
    const files = ['wav','txt'].map(ext=>path.join(root,'public','voices',stem+'.'+ext));
    if (opts.reference && !files.every(fs.existsSync)) throw Error('Missing reference WAV/TXT: '+stem);
    opts.refHash = files.map(file=>fs.existsSync(file) ? hash(fs.readFileSync(file)) : null);
  }
  return opts;
}

export function plan(script, engine, genderOf, root) {
  if (engine === 'none') return [];
  if (!Object.hasOwn(fields,engine)) throw Error('Unknown engine: '+engine);
  const defaults = JSON.parse(fs.readFileSync(path.join(root,'channel.config.json'),'utf8')).settings;
  const profiles = {...defaults?.voiceProfiles,...script.settings.voiceProfiles};
  const narrator = script.settings.narrator ?? defaults?.narrator;
  const config = Object.entries(env).filter(([key])=>key.startsWith(engine.toUpperCase()+'_') && !/KEY|TOKEN|SECRET/.test(key)).sort();
  const jobs = [];
  function add(target, name, text, id, override) {
    if (!text?.trim()) return;
    const p = {gender:id ? genderOf(id) : 'male'};
    for (const value of [id ? (Object.hasOwn(profiles,id) ? profiles[id] : undefined) : narrator, override]) {
      if (value === undefined) continue;
      const obj = typeof value === 'string' ? (['male','female'].includes(value) ? {gender:value} :
        Object.hasOwn(profiles,value) ? profiles[value] : null) : value;
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw Error(name+' invalid voice profile: '+value);
      for (const [k,v] of Object.entries(obj)) {
        if (!['gender',...Object.values(fields).flat()].includes(k) ||
          (k==='slow' ? !(typeof v==='number' && v>0 && v<=4) : typeof v!=='string' || !v.trim()))
          throw Error(name+' invalid voice setting: '+k);
        p[k]=v;
      }
    }
    if (!['male','female'].includes(p.gender)) throw Error(name+' invalid gender');
    const opts = options(engine,p,root);
    const key = hash(JSON.stringify([engine === 'indictts' ? 3 : 2,engine,text,config,opts]));
    jobs.push({target,name,text,opts,key});
  }
  script.scenes.forEach((scene,i)=>{
    const name = 'scene-'+String(i+1).padStart(2,'0');
    if (scene.type==='dialogue') scene.lines.forEach((line,j)=>
      add(line,name+'-line-'+(j+1),line.text,scene[line.speaker].id,line.voiceProfile));
    else add(scene,name,scene.narration,null,scene.voiceProfile);
  });
  return jobs;
}

export async function generate(jobs, {engine,root,baseName,refresh,runPython,online,align}) {
  if (!jobs.length) return;
  const localMode = local.includes(engine);
  const ext = localMode ? '.wav' : '.mp3';
  const rel = path.posix.join('generated',baseName,engine);
  const dir = path.join(root,'public',rel);
  fs.mkdirSync(dir,{recursive:true});
  const stage = fs.mkdtempSync(path.join(dir,'.build-'));
  const script = name=>path.join(root,'pipeline',name+'.py');
  const batch = async (items,args)=>{
    const file = path.join(stage,'jobs.json');
    fs.writeFileSync(file,JSON.stringify(items.map(j=>({text:j.text,out:j.out,...j.opts}))));
    await runPython([...args,file],true);
  };
  try {
    for (const j of jobs) {
      j.audio = path.join(dir,j.name+ext);
      j.meta = path.join(dir,j.name+'.json');
      if (!refresh && fs.existsSync(j.meta) && fs.existsSync(j.audio)) {
        try {
          const m = JSON.parse(fs.readFileSync(j.meta,'utf8'));
          if (m.key===j.key && m.digest===hash(fs.readFileSync(j.audio))) j.data=m;
        } catch { /* broken cache: rebuild */ }
      }
      j.out = j.data ? j.audio : path.join(stage,j.name+ext);
    }
    const fresh = jobs.filter(j=>!j.data);
    if (localMode && fresh.length)
      await batch(fresh,engine==='parler' ? [script('parler_tts_batch')] : [script('local_tts_batch'),engine]);
    for (const j of fresh) {
      const words = localMode ? undefined : await online(j.text,j.out,j.opts);
      const buf = fs.readFileSync(j.out);
      if (buf.length<=44 || (localMode && buf.toString('ascii',8,12)!=='WAVE')) throw Error('Invalid audio: '+j.name);
      j.data={text:j.text,key:j.key,digest:hash(buf),words,source:words?.length?'provider':undefined};
    }
    if (localMode) {
      const mode = align ? 'forced-'+hash(env.WHISPER_MODEL || 'base') : 'energy';
      const pending = jobs.filter(j=>j.data.mode!==mode);
      if (pending.length) {
        const file = path.join(stage,'timings.json');
        await batch(pending,[script('word_timing'),align ? 'whisper' : 'energy',file]);
        const timings = JSON.parse(fs.readFileSync(file,'utf8'));
        pending.forEach((j,i)=>Object.assign(j.data,timings[i],{mode}));
      }
    }
    for (const j of jobs) {
      if (j.out!==j.audio) fs.renameSync(j.out,j.audio);
      const temp = path.join(stage,j.name+'.json');
      fs.writeFileSync(temp,JSON.stringify(j.data,null,1));
      fs.renameSync(temp,j.meta);
      j.target.voiceover = path.posix.join(rel,j.name+ext);
      if (localMode && j.target.words?.length && !j.target.timingSource) {
        j.target.timingSource='manual';
      } else if (j.data.words?.length) {
        j.target.words=j.data.words;
        j.target.timingSource=j.data.source;
      }
    }
    console.log('नई आवाज़ें '+fresh.length+' | cache '+(jobs.length-fresh.length));
  } finally { fs.rmSync(stage,{recursive:true,force:true}); }
}
