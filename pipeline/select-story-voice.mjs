/** Resolve a voice per pushed story batch without modifying repository defaults. */
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const allowed = new Set(['indictts','mithi','edge','parler','piper','indicf5','none']);
export function selectStoryVoice(files, fallback='indictts', read=file=>JSON.parse(fs.readFileSync(file,'utf8'))) {
  const voices = files.map(file => {
    const selected = file.endsWith('.json') ? read(file).settings?.voiceEngine : undefined;
    const voice = selected ?? fallback;
    if (!allowed.has(voice)) throw Error('Unsupported workflow voice: '+voice+' ('+file+')');
    return voice;
  });
  const unique = [...new Set(voices)];
  if (unique.length > 1) throw Error('Stories with different engines must be pushed separately, or rendered manually with an explicit engine.');
  return unique[0] ?? fallback;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter(Boolean);
  console.log(selectStoryVoice(files,process.argv[3]?.trim() || 'indictts'));
}
