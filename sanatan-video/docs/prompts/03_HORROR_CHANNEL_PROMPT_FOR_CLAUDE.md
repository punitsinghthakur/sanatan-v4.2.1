मेरे पास "सनातन सार" नाम के Instagram चैनल के लिए एक काम करता हुआ वीडियो सिस्टम है। उसका पूरा code इस चैट में `sanatan-video-v3.1.zip` नाम से अटैच है। मुझे इसी सिस्टम पर आधारित एक **नया, अलग प्रोजेक्ट** चाहिए, जो **हिंदी हॉरर कहानियों** के रील्स बनाए। workflow बिल्कुल वही रहना चाहिए।

## मौजूदा सिस्टम कैसे चलता है (zip खोलकर README.md, docs/guides/02_MOBILE_GITHUB_GUIDE.md और code पढ़ लेना)
- Remotion + TypeScript, 9:16, 1080×1920, 30fps। डिज़ाइन 720×1280 इकाइयों में है और 1.5 गुना scale होकर रेंडर होता है।
- पूरा वीडियो एक `script.json` से बनता है (schema: `src/types.ts`)। उसमें 9 सीन टेम्पलेट, कैमरा, particles, transitions, karaoke सबटाइटल, BGM ducking, SFX, Instagram safe zone debug, dialogue में बोलने वाले पात्र पर फ़ोकस और lip-sync, सब है।
- सारे पात्र SVG code से बने हैं, फ़ोटो नहीं। पात्र बनाने वाला सिस्टम (`src/library/characters/custom.tsx`) विवरण से पात्र बनाता है। `custom/characters/*.json` में पात्रों की लाइब्रेरी है, और `public/art/` में फ़ोटो वाले पात्र और बैकग्राउंड रखे जा सकते हैं।
- कहानी को JSON में बदलने के लिए **किसी पेड AI API का इस्तेमाल नहीं होता**। मैं `PROMPT_FOR_GEMINI.md` को Gemini में चिपकाता हूँ, नीचे अपनी कहानी डालता हूँ, और जवाब `stories/` फ़ोल्डर में डाल देता हूँ।
- आवाज़ Python वाले `edge-tts` से बनती है, जो मुफ़्त है। अगर वो न चले, तो Node वाला `msedge-tts` आज़माया जाता है। हर शब्द का समय भी मिलता है, और आवाज़ के आगे-पीछे की चुप्पी अपने आप कटती है।
- **GitHub Actions** (`.github/workflows/make-video.yml`): `stories/` में फ़ाइल डालते ही वीडियो बनकर **Releases** में MP4 आ जाता है। Gemini के बनाए नए पात्र अपने आप `custom/characters` में सेव होकर repo में commit हो जाते हैं, और `PROMPT_FOR_GEMINI.md` की सूची भी अपडेट हो जाती है।
- मैं सब कुछ **फ़ोन से** चलाता हूँ: GitHub पर फ़ाइल बनाकर और Releases से डाउनलोड करके। PC कभी-कभी ही मिलता है।

## नया प्रोजेक्ट: हॉरर कहानियाँ
**चैनल का नाम:** [यहाँ चैनल का नाम लिखें]। जब तक नाम न दूँ, `HORROR_CHANNEL` placeholder रखना, जो `src/theme.ts` में एक जगह से बदले।

यही code कॉपी करके एक **अलग repo / फ़ोल्डर** (`horror-video`) बनाओ। पूरा ढाँचा वही रहे: script.json, Gemini प्रॉम्प्ट, stories फ़ोल्डर, GitHub Actions, Releases, नए पात्रों का अपने आप सेव होना। बस थीम पूरी तरह हॉरर हो।

### 1. रंग, माहौल, फ़ॉन्ट
- अँधेरा, ठंडा माहौल: गहरे नीले, काले और हरे रंग, बीच-बीच में लाल। vignette (किनारे अँधेरे) और हल्का film grain overlay हो।
- शीर्षक के लिए डरावना लगने वाला देवनागरी फ़ॉन्ट (Google Fonts या fontsource पर जो मिले और लाइसेंस में मुफ़्त हो), और सबटाइटल के लिए साफ़ फ़ॉन्ट। फ़ॉन्ट फ़ाइलें `public/fonts` में रखना, जैसा अभी है।
- सबटाइटल में ख़ास शब्द (भूत, चुड़ैल, आत्मा, श्मशान, रात, ख़ून वग़ैरह) लाल रंग में काँपते हुए दिखें।

### 2. पात्र (built-in, SVG)
सबको उसी साफ़ 2D फ़्लैट स्टाइल में बनाओ, पर डरावने रंगों और भावों के साथ। ये पात्र चाहिए:
- `ghost` (सफ़ेद धुँधला भूत, तैरता हुआ)
- `chudail` (उल्टे पैर, बिखरे बाल)
- `possessed` (आँखें सफ़ेद या लाल, सिर झुका)
- `skeleton`
- `tantrik` (लाल कपड़े, तिलक, खोपड़ी)
- `village_man`, `village_woman`
- `child`
- `narrator` (टॉर्च लिए)
- `old_woman`
- `shadow_figure` (बस काली आकृति, लाल आँखें)

हर पात्र के साथ ये भी हो:
- डर वाले भाव (mood): `scared`, `shocked`, `evil`, `calm`
- हल्की micro-animations: काँपना, तैरना, टिमटिमाना
- dialogue में बोलने वाले पात्र पर फ़ोकस और lip-sync, जैसा अभी है

पात्र बनाने वाला सिस्टम (builder) भी रखो, और उसमें हॉरर वाले विकल्प जोड़ो: `face: skull|hollow_eyes`, `hair: messy_long`, `feet: reversed`, `extras: blood_drip|chains|lantern|torch`, `aura: evil_glow|mist`।

### 3. बैकग्राउंड
ये बैकग्राउंड चाहिए:
- `haunted_haveli`, `graveyard` / `shamshan`, `dark_forest`, `old_well` (पुराना कुआँ)
- `abandoned_hospital`, `village_night`, `lonely_road` (अकेली सड़क और पीपल का पेड़), `old_room` (टिमटिमाता बल्ब)
- `train_track_night`, `bridge_fog`

हर बैकग्राउंड में हल्की हरकत हो: टिमटिमाती रोशनी, हिलते पेड़, उड़ते चमगादड़।

### 4. Particles, transitions, कैमरा
- **particles:** `fog`, `rain`, `lightning` (बीच-बीच में चमक), `flies`, `dust`, `ash`, `none`
- **transitions:**
  - `glitch` (RGB shift)
  - `blackout_flicker` (बत्ती जाने जैसा)
  - `jump_cut`
  - `fog_fade`
  - `cut`
- **कैमरा:** मौजूदा कैमरा चालें, और `slowPushIn` (धीरे-धीरे पास जाना), `shake` (डर वाला झटका), `dutchTilt` (तिरछा)

### 5. सीन टेम्पलेट (मौजूदा 9 को हॉरर के हिसाब से ढालो, और ये नए जोड़ो)
- `hook`: शुरुआती 3 सेकंड। बड़ा सवाल, जैसे "क्या आप रात को अकेले इस सड़क पर जाएँगे?", glitch के साथ।
- `narration`: सिर्फ़ बैकग्राउंड, धुंध और कैमरा, ऊपर आवाज़ और सबटाइटल। ज़्यादातर कहानी इसी से चलेगी।
- `single_character`, `dialogue`: मौजूदा जैसे।
- `jump_scare`: अचानक तेज़ ज़ूम, flash, डरावना चेहरा और तेज़ आवाज़। ये **sfx के साथ, सिर्फ़ 1–1.5 सेकंड** का हो।
- `text_card`: "यह कहानी एक सच्ची घटना पर आधारित है", या तारीख़ और जगह, typewriter effect के साथ।
- `clue_list`: "इन बातों का ध्यान रखें" / "भूलकर भी ये मत करना"। ये मौजूदा dos_donts से बनाओ।
- `cliffhanger`: "आगे क्या हुआ? Part 2 के लिए फ़ॉलो करें"।
- `outro_cta`: चैनल का नाम, Follow, और "कमेंट में बताइए, आपके साथ ऐसा हुआ है?"

### 6. आवाज़ और ध्वनि
- **Edge TTS:**
  - धीमी और गहरी आवाज़। डिफ़ॉल्ट `EDGE_RATE=-12%`, `EDGE_PITCH=-6Hz`, `hi-IN-MadhurNeural`, `.env` से बदल सकें।
  - स्त्री पात्रों के लिए `hi-IN-SwaraNeural`।
  - भूत या चुड़ैल की लाइनों पर हल्की echo या reverb जोड़ना। इसके लिए Remotion के साथ आने वाला ffmpeg (`npx remotion ffmpeg`) इस्तेमाल करो, ताकि GitHub पर भी चले।
- **SFX:** `heartbeat`, `door_creak`, `whisper`, `thunder`, `scream_sting`, `footsteps`, `wind_howl`, `bell_toll`, `glitch_noise`, `jump_scare_hit`। अभी के लिए ffmpeg से बनी placeholder आवाज़ें बनाना, जैसे मौजूदा प्रोजेक्ट में हैं, और README में लिखना कि असली रिकॉर्डिंग उन्हीं नामों से रखनी हैं।
- **BGM:** गहरा, धीमा horror drone (placeholder)। ducking वैसी ही रहे, और `jump_scare` से ठीक पहले 1 सेकंड पूरी चुप्पी (silence drop) हो।

### 7. Gemini प्रॉम्प्ट और पाइपलाइन
- `PROMPT_FOR_GEMINI.md` हॉरर के हिसाब से लिखो:
  - कहानी को सस्पेंस के साथ बाँटना: hook, फिर धीरे-धीरे डर बढ़ाना, बीच में एक jump_scare, आख़िर में cliffhanger या outro।
  - narration छोटे वाक्यों में हो, रुक-रुककर बोलने लायक़।
- पुराने अनजान नाम सही नामों में बदलना (aliases), पात्रों का अपने आप सेव होना, `--check`, `--safe-zone`, `--no-voice`, सब वैसा ही रहे।
- `.github/workflows/make-video.yml` वैसा ही रहे: stories डालो, Releases में MP4 पाओ, नए पात्र repo में commit हों, और आवाज़ न बने तो बिना आवाज़ का वीडियो बने और नोट में वजह लिखी हो।

### 8. सामग्री की सीमा (Instagram पर टिक सके)
- डर माहौल, आवाज़ और सस्पेंस से पैदा हो, **ख़ून-ख़राबे या gore से नहीं**। कोई असली व्यक्ति, असली अपराध या असली पीड़ित नहीं।
- धर्म का मज़ाक़ नहीं। तांत्रिक जैसे पात्र सिर्फ़ कहानी के पात्र हों।
- Gemini प्रॉम्प्ट में भी ये नियम लिखना।

## कैसे काम करना है
1. पहले zip खोलकर मौजूदा code और README अच्छे से समझो। मुझे छोटे में बताओ कि क्या-क्या दोबारा इस्तेमाल होगा और क्या नया बनेगा। फिर बिना मेरे जवाब का इंतज़ार किए काम शुरू कर दो।
2. सब कुछ बनाने के बाद:
   - CharacterGallery और BackgroundGallery की तस्वीरें रेंडर करके ख़ुद देखो, और जो अजीब लगे उसे ठीक करो।
   - एक नमूना `script.json` (लगभग 45 सेकंड की हॉरर कहानी: hook, text_card, narration, dialogue, jump_scare, cliffhanger, outro) से वीडियो रेंडर करके फ़्रेम जाँचो।
   - `--safe-zone` से जाँचो कि कुछ Instagram के बटनों के नीचे न छिपे।
3. **मुझे ये देना:**
   - पूरा प्रोजेक्ट zip (`node_modules`, `out` के बिना)
   - नमूना वीडियो
   - पात्रों और बैकग्राउंड की gallery तस्वीरें
   - हॉरर वाला `PROMPT_FOR_GEMINI.md` अलग से
   - हिंदी में README और MOBILE_GUIDE। उनमें GitHub पर नया repo बनाकर PC से अपलोड करने के स्टेप हों। नए repo में Settings → Actions → General → Workflow permissions → "Read and write" वाली बात ज़रूर लिखना।
4. मुझसे हमेशा **हिंदी में** बात करना। जो चीज़ ख़ुद जाँच नहीं पाए (जैसे असली Edge आवाज़, या GitHub पर असली run), वो साफ़ बताना।
