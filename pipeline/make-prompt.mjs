#!/usr/bin/env node
// ============================================================
//  catalog.json + script.json (उदाहरण) से "PROMPT_FOR_GEMINI.md" बनाता है।
//  नया पात्र/बैकग्राउंड/सीन जोड़ने के बाद चलाएँ:  npm run prompt
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanAssets} from './assets.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// PROMPT_FOR_GEMINI.md बनाता है। make-video.mjs भी नया पात्र सेव करने के बाद इसे चलाता है।
export function writePrompt(ROOT = DEFAULT_ROOT) {
const {manifest, catalog} = scanAssets(ROOT);
// समूह (category) के हिसाब से सूची
const groups = {};
for (const [id, c] of Object.entries(manifest.characters)) {
  const d = c.kind === 'custom' ? c.def : c;
  const g = c.kind === 'image' ? 'फ़ोटो वाले पात्र' : d.category ?? 'अन्य';
  (groups[g] ??= []).push(`- \`${id}\` — ${d.name ?? id}${d.desc ? ` (${d.desc})` : ''}`);
}
const ORDER = ['देवता', 'अवतार', 'देवी', 'रामायण', 'महाभारत', 'असुर / राक्षस', 'ऋषि-मुनि', 'आचार्य और संत', 'आम पात्र'];
const extraChars = Object.keys(groups)
  .sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))
  .map((g) => `\n### ${g}\n${groups[g].join('\n')}`);
const extraBgs = Object.entries(manifest.backgrounds).map(([id, b]) => `- \`${id}\` — ${b.name ?? id}${b.desc ? ` (${b.desc})` : ''} [फ़ोटो]`);
const b = catalog.builder;
const example = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8'));
let CH = {name: '', handle: ''};
try { CH = {...CH, ...(JSON.parse(fs.readFileSync(path.join(ROOT, 'channel.config.json'), 'utf8')).channel ?? {})}; } catch {}
const code = (arr) => arr.map((x) => `\`${x}\``).join(', ');

const prompt = `तुम ${CH.name ? '"' + CH.name + '" चैनल के' : 'धार्मिक कहानी श्रृंखला के'} वीडियो डायरेक्टर हो। हिंदू ग्रंथों की कहानियों पर 9:16 रील्स (2D फ़्लैट एनिमेशन) बनाओ।
नीचे दी गई स्क्रिप्ट को सीन में बाँटो और **सिर्फ़ एक JSON** दो (\`\`\`json ब्लॉक में)। उसके अलावा कुछ मत लिखो।

## नियम
1. स्क्रिप्ट की पूरी बात क्रम से आनी चाहिए। अपनी ओर से नए तथ्य मत जोड़ो।
2. \`narration\` = जो बोला जाएगा। हिंदी (देवनागरी) में, बोलने लायक़, हर सीन में 1–2 वाक्य (30 शब्दों से कम)।
3. स्क्रीन पर लिखा टेक्स्ट (\`text\`, \`title\`, \`caption\`, \`lines\`, \`dos\`, \`donts\`) बहुत छोटा: हर लाइन 2–6 शब्द।
4. पहला सीन \`hook\` हो (ध्यान खींचने वाला सवाल या तथ्य)। आख़िर में \`moral_takeaway\` और फिर \`outro_cta\`।
5. \`dialogue\` में \`narration\` मत दो। हर लाइन का \`text\` ही बोला जाएगा, और हर लाइन छोटी रखो।
6. आम तौर पर 6–12 सीन। अलग-अलग type इस्तेमाल करो।
7. **सिर्फ़ नीचे दिए गए id** (अंग्रेज़ी में, जैसे लिखे हैं) इस्तेमाल करो। सीता, पार्वती, लक्ष्मी, दुर्गा, सरस्वती के लिए \`{"id": "devi", "devi": {"preset": "sita"}}\`।
   जो ज़रूरी पात्र सूची में नहीं है, उसे नीचे "नया पात्र बनाना" के तरीके से \`characters\` में बनाओ। छोटे/साधारण पात्रों के लिए \`male_devotee\` / \`female_devotee\` + \`label\` भी चलेगा।
8. \`camera\`, \`particles\`, \`transition\` और \`sfx\` वैकल्पिक हैं। सिर्फ़ ज़रूरत हो तो दो।
9. JSON सही होना चाहिए: डबल कोट \`"\`, आख़िरी आइटम के बाद कॉमा नहीं।

## पात्र — character / left / right
हर पात्र ऐसे लिखो: \`{"id": "...", "mood": "...", "label": "...", "speaking": true}\`। सिर्फ़ \`id\` ज़रूरी है।
- mood: ${code(catalog.moods)}
- devi के preset: ${code(catalog.deviPresets)}
${Object.entries(catalog.characters).map(([k, v]) => `- \`${k}\` — ${v.desc}`).join('\n')}

**पहले से बने अतिरिक्त पात्र** (इन्हें दोबारा मत बनाओ, सीधे id इस्तेमाल करो):
${extraChars.length ? extraChars.join('\n') : '- (अभी कोई नहीं)'}

पशु, पक्षी और वाहन भी सीधे character, left और right में अपनी id से रख सकते हैं। नंदी के लिए {"id":"nandi"}, मोर के लिए {"id":"peacock"}। इन्हें मानव पात्र बनाकर दोबारा परिभाषित न करें। बोलते हुए जानवर सिर्फ़ जहाँ कथा में संवाद हो, वहाँ रखें। दशमहाविद्या की काली के लिए kali और षोडशी के लिए tripura_sundari इस्तेमाल करें।

## नया पात्र बनाना (जो ऊपर की सूची में नहीं है)
अगर कहानी का कोई ज़रूरी पात्र ऊपर नहीं है, तो JSON में सबसे ऊपर \`"characters"\` में उसका विवरण दो, और सीन में उसी id से इस्तेमाल करो।
id अंग्रेज़ी में छोटे अक्षरों में हो, जैसे \`vibhishan\`, \`sudama\`, \`dhruv\`। सिर्फ़ नीचे के विकल्प इस्तेमाल करो:
- \`name\`: हिंदी नाम, \`desc\`: छोटा विवरण
- \`gender\`: ${code(b.gender)} (आवाज़ इसी से चुनी जाती है)
- \`size\`: ${code(b.size)}
- \`face\`: ${code(b.face)}
- \`head\`: ${code(b.head)}
- \`beard\`: ${code(b.beard)}
- \`outfit\`: ${code(b.outfit)}
- \`jewelry\`: ${code(b.jewelry)}
- \`tilak\`: ${code(b.tilak)}
- \`arms\`: 2 या 4
- \`holdLeft\`, \`holdRight\` (और 4 भुजाओं में \`holdUpperLeft\`, \`holdUpperRight\`): ${code(b.items)}
- \`extras\` (सूची): ${code(b.extras)}
- \`vahana\`: ${code(b.vahana)}
- \`aura\`: ${code(b.aura)} (देवता = divine, असुर = dark, ऋषि = calm)
- रंग (\`#rrggbb\`): ${code(b.colorFields)}

उदाहरण:
\`\`\`json
"characters": {
  "prahlad": {"name": "भक्त प्रह्लाद", "gender": "male", "size": "child", "skin": "#f2c9a0", "head": "hair", "outfit": "dhoti", "outfitColor": "#ffcf1f", "holdLeft": "mala", "holdRight": "none", "tilak": "u", "aura": "calm"},
  "hiranyakashipu": {"name": "हिरण्यकशिपु", "gender": "male", "size": "giant", "skin": "#6d4c41", "head": "mukut", "headColor": "#b8860b", "beard": "mustache", "outfit": "armor", "outfitColor": "#4a148c", "holdRight": "sword", "aura": "dark", "mood": "angry"}
}
\`\`\`

## बैकग्राउंड — background (हर सीन में ज़रूरी)
${Object.entries(catalog.backgrounds).map(([k, v]) => `- \`${k}\` — ${v}`).join('\n')}
${extraBgs.join('\n')}

## वैकल्पिक
- camera: ${code(catalog.cameras)}
- particles: ${code(catalog.particles)}
- transition (पिछले सीन से इस सीन में कैसे आएँ): ${code(catalog.transitions)}
- sfx: \`[{"id": "...", "at": सेकंड}]\` — id: ${code(catalog.sfx)}

## चित्र — icon (mistake_card और dos_donts में)
${Object.entries(catalog.icons ?? {}).map(([k, v]) => `\`${k}\` (${v})`).join(', ')}

## "N गलतियाँ / नियम" वाले वीडियो का ढाँचा
घर, मंदिर, दुकान, व्यापार या पूजा के नियम या गलतियों वाले वीडियो में:
\`hook\` ("घर में ये 5 गलतियाँ कभी मत करना!") → हर गलती का एक \`mistake_card\` (number 1, 2, 3…, सही बैकग्राउंड और icon के साथ) → \`moral_takeaway\` → \`outro_cta\`।
बैकग्राउंड विषय के हिसाब से चुनो: घर = \`ghar_baithak\`, \`ghar_dwar\`, \`rasoi\`, \`shayan_kaksh\`, \`angan\`, \`puja_ghar\`; मंदिर = \`mandir_andar\`, \`temple\`; दुकान/व्यापार = \`dukan\`, \`karyalay\`, \`bazaar\`।

## सीन के प्रकार — type
${Object.entries(catalog.sceneTypes).map(([k, v]) => `- \`${k}\` — ${v}`).join('\n')}

## पूरा उदाहरण
\`\`\`json
${JSON.stringify(example, null, 2)}
\`\`\`

## ध्यान दें
- किसी चैनल का नाम, हैंडल या वॉटरमार्क अनुमान से न जोड़ें। डिफ़ॉल्ट branding बंद है; नाम केवल स्पष्ट निर्देश पर दें।

## स्क्रिप्ट
<<< यहाँ अपनी स्क्रिप्ट चिपकाएँ >>>
`;

const out = path.join(ROOT, 'PROMPT_FOR_GEMINI.md');
fs.writeFileSync(out, prompt);
// docs/prompts में भी वही कॉपी, ताकि सारे प्रॉम्प्ट एक जगह मिलें
const docsDir = path.join(ROOT, 'docs', 'prompts');
fs.mkdirSync(docsDir, {recursive: true});
fs.writeFileSync(path.join(docsDir, '01_PROMPT_FOR_GEMINI.md'), prompt);
return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`✅ प्रॉम्प्ट बना: ${writePrompt()}`);
}
