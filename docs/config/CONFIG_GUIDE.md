# ⚙️ कॉन्फ़िगरेशन गाइड

सेटिंग दो जगह से आती है:

1. **`channel.config.json`** (प्रोजेक्ट के root में): पूरे चैनल की डिफ़ॉल्ट सेटिंग। इसे एक बार बदलिए, तो हर वीडियो पर लागू होगी।
2. **कहानी वाली JSON** (`stories/xyz.json`): सिर्फ़ उसी वीडियो के लिए। यहाँ लिखी सेटिंग, ऊपर वाली को बदल देती है।

हाथ से चलाते समय कमांड का `--watermark` सबसे ऊपर गिना जाता है।

```
--watermark (कमांड / GitHub Run workflow)  >  कहानी की JSON  >  channel.config.json
```

---

## 🌊 तैरता वॉटरमार्क

पूरे वीडियो में एक छोटा पारदर्शी डिब्बा, जिसमें चैनल का नाम लिखा होता है। ये धीरे-धीरे स्क्रीन पर इधर-उधर घूमता रहता है और किनारों से टकराकर मुड़ जाता है, ताकि कोई इसे crop करके हटा न सके। **डिफ़ॉल्ट नाम: सनातन सार।**

### पूरे चैनल का नाम बदलना (`channel.config.json`)
```json
{
  "channel": { "name": "सनातन सार", "handle": "@sanatan.saar" },
  "watermark": {
    "enabled": true,
    "text": "सनातन सार",
    "opacity": 0.55,
    "size": 24,
    "speed": 1
  }
}
```

| सेटिंग | मतलब | सुझाव |
|---|---|---|
| `enabled` | `true` रखने पर वॉटरमार्क दिखता है, `false` रखने पर बंद हो जाता है | `true` |
| `text` | डिब्बे में लिखा नाम | `"सनातन सार"`, `"@sanatan.saar"` |
| `opacity` | कितना साफ़ दिखे। 0 पर दिखता ही नहीं, 1 पर पूरा गाढ़ा | 0.35 से 0.6 |
| `size` | अक्षरों का आकार | 20 से 32 |
| `speed` | घूमने की रफ़्तार। 0.5 धीमा, 2 तेज़ | 0.7 से 1.5 |

`channel.name` और `channel.handle` आख़िरी (outro) कार्ड में दिखते हैं।

### सिर्फ़ एक वीडियो में बदलना (कहानी की JSON में)

सबसे आसान तरीका: JSON में सबसे ऊपर, `{` के ठीक बाद एक लाइन जोड़ दीजिए।
```json
{
  "watermark": "जय श्री राम",
  "meta": { ... },
  "scenes": [ ... ]
}
```

पूरी सेटिंग के साथ:
```json
"watermark": { "text": "जय श्री राम", "opacity": 0.6, "size": 28, "speed": 0.8 }
```

किसी एक वीडियो में वॉटरमार्क बंद करना हो:
```json
"watermark": false
```

यही सेटिंग `"settings": { "watermark": ... }` के अंदर लिखने से भी काम करती है।

### GitHub पर (फ़ोन से)
- **Actions → Make video → Run workflow** में `watermark` वाले ख़ाने में नाम लिखिए, या बंद करने के लिए `off` लिखिए।
- ख़ाली छोड़ेंगे तो `channel.config.json` वाला नाम आएगा।

---

## 🎵 बाक़ी सेटिंग

ये सारी सेटिंग `channel.config.json` के `settings` और `bgm` में, या कहानी की JSON में लिखी जा सकती हैं।

| सेटिंग | मतलब | डिफ़ॉल्ट |
|---|---|---|
| `settings.subtitles` | नीचे शब्द-दर-शब्द सबटाइटल | `true` |
| `settings.sceneGap` | दो सीन के बीच रुकने का समय (सेकंड) | `0.15` |
| `settings.lineGap` | संवाद की दो लाइनों के बीच का गैप (सेकंड) | `0.2` |
| `settings.debugSafeZone` | Instagram के बटनों वाली जगह लाल रंग में दिखाता है (सिर्फ़ जाँच के लिए) | `false` |
| `settings.keywords` | सबटाइटल में सुनहरे रंग में चमकने वाले शब्द | भगवान, धर्म, कर्म… |
| `settings.defaultTransition` | हर सीन बदलने का एक ही तरीका: `golden_flash`, `smoke_fade`, `light_wipe`, `cut` | न लिखें तो सीन के हिसाब से अपने-आप |
| `bgm.src` | पीछे बजने वाला संगीत (`public/` के अंदर का रास्ता) | `audio/bgm/tanpura_drone.mp3` |
| `bgm.volume` | संगीत की आवाज़ (0 से 1) | `0.5` |
| `bgm.duckTo` | बोलते समय संगीत कितना धीमा हो | `0.15` |

अपना संगीत लगाने के लिए MP3 फ़ाइल `public/audio/bgm/` में डालिए, फिर `"src": "audio/bgm/meri-dhun.mp3"` लिखिए।

## 🔊 आवाज़ की सेटिंग (`.env` फ़ाइल, सिर्फ़ PC पर)
`.env.example` को कॉपी करके उसका नाम `.env` रखिए:

| सेटिंग | मतलब |
|---|---|
| `VOICE_ENGINE` | `edge` (मुफ़्त), लोकल: `parler` (कथावाचक), `piper` (तेज़), `indicf5` (आवाज़ की नकल), `indictts` (AI4Bharat); `elevenlabs` या `none` |
| `EDGE_VOICE` / `EDGE_VOICE_FEMALE` | पुरुष और स्त्री आवाज़ (`hi-IN-MadhurNeural`, `hi-IN-SwaraNeural`) |
| `EDGE_RATE` | बोलने की गति, जैसे `-8%` (धीमा) या `+5%` (तेज़) |
| `EDGE_PITCH` | आवाज़ का भारीपन, जैसे `-2Hz` |

GitHub पर डिफ़ॉल्ट आवाज़ बदलनी हो: repo में **Settings → Secrets and variables → Actions → Variables** खोलिए, और `VOICE_ENGINE` नाम का variable बनाकर उसकी value `edge`, `parler`, `piper`, `indicf5`, `indictts` या `none` रखिए।

---

पूरा नमूना `story-template.json` में है।
