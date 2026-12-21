# सनातन सार V4.2.1

V4.2 की अलग कॉपी पर बनाया गया वॉयस अपडेट। सामान्य आउटपुट 1080×1920 और 30 fps है। पुराने JSON में कोई बदलाव ज़रूरी नहीं है।

## इस रिलीज़ में बदलाव

- लोकल बैच में `--refresh-voice` के बाद नई WAV सीधे जाँची जाती है। नए बैच के सफल होने तक पुरानी ऑडियो फ़ाइलें बची रहती हैं।
- कैश में लाइन, इंजन, वॉयस सेटिंग, संबंधित environment variables और IndicF5 reference का हैश शामिल है। खराब metadata या बदली ऑडियो से पुनर्निर्माण होता है। V4.2 का पुराना कैश पहली बार फिर बनेगा। उसी पथ पर बदले मॉडल के लिए मैनुअल रिफ्रेश करें।
- चैनल और कहानी के लिए अलग narrator, पात्र की ID से प्रोफ़ाइल और सीन या संवाद में override जोड़े हैं।
- लोकल WAV के शब्दों की टाइमिंग, वैकल्पिक Whisper alignment, संवाद में बोले जा रहे शब्द का रंग और शुरुआत की चुप्पी का समायोजन जोड़ा गया है।
- `--voice-only` से रेंडर किए बिना ऑडियो जाँच सकते हैं। `RENDER_SCALE=0.5` से हल्का प्रीव्यू बनता है।

## Windows पर पहली जाँच

अलग फ़ोल्डर में ZIP खोलें। Node.js 20, Python 3.11 और FFmpeg के साथ प्रोजेक्ट की root में PowerShell खोलें। पुराने प्रोजेक्ट के ऊपर फ़ाइलें न डालें।

```powershell
npm ci
python -m pip install -r pipeline/requirements-piper.txt
npm test
npm run typecheck
npm run make -- examples/voice-profiles.json --check
npm run make -- examples/voice-profiles.json --voice piper --voice-only --refresh-voice
```

ऑडियो `public/generated/voice-profiles/piper/` में मिलेगा। पहली बार मॉडल के लिए इंटरनेट चाहिए। अपने PC के लिए पहले कम रेज़ोल्यूशन पर एक साथ एक फ्रेम रेंडर करें।

```powershell
$env:RENDER_CONCURRENCY="1"
$env:RENDER_SCALE="0.5"
npm run make -- examples/voice-profiles.json --voice piper
Remove-Item Env:RENDER_SCALE
```

वीडियो `out/voice-profiles.mp4` में मिलेगा। रेज़ोल्यूशन वापस सामान्य करने के बाद वही make कमांड दोहराने पर पुराना MP4 बदल जाएगा। अलग नाम के लिए `--out out/full.mp4` लगाएँ।

## आवाज़ कैसे चुनें

`channel.config.json` में डिफ़ॉल्ट और कहानी की `settings` में वीडियो के लिए विकल्प रखें। कहानी में उसी नाम की प्रोफ़ाइल पूरी चैनल प्रोफ़ाइल को बदलती है। उदाहरण के लिए `examples/voice-profiles.json` देखें।

```json
{
  "settings": {
    "narrator": "didi",
    "voiceProfiles": {
      "didi": {"gender":"female","slow":1.04,"rate":"-6%"},
      "rishi": {"gender":"male","slow":1.15,"rate":"-12%","pitch":"-4Hz"}
    }
  }
}
```

संवाद में पात्र की ID लागू होती है। किसी एक लाइन या narration वाले सीन में `"voiceProfile":"didi"` या `"voiceProfile":{"slow":1.2}` लिखें। एक ही कथावाचक के लिए `"narrator":"female"` भी चलेगा। एक बार में एक ही इंजन चलता है।

| इंजन | प्रोफ़ाइल के विकल्प |
|---|---|
| Edge | edgeVoice, rate, pitch |
| Piper | piper में Hugging Face मॉडल का पथ बिना .onnx के, slow में समय का गुणक |
| Parler | description में कथावाचन शैली |
| IndicF5 | reference में अपनी अनुमति वाली WAV और TXT जोड़ी का साझा नाम, बिना एक्सटेंशन के, public/voices में |
| Indic-TTS | speaker में मॉडल का वक्ता नाम |
| ElevenLabs | voiceId, अलग से API key चाहिए और शुल्क लग सकता है |

Piper में बड़ा slow मान आवाज़ को धीमा करता है। अलग प्रोफ़ाइल में एक ही मॉडल लगाने पर आवाज़ की पहचान एक जैसी रह सकती है। किसी भी प्रोफ़ाइल या JSON में API key न डालें।

## शब्दों की टाइमिंग

सामान्य लोकल मोड WAV के ठहराव और शब्दों की लंबाई से अनुमान लगाता है। अधिक सटीक मिलान के लिए वैकल्पिक कमांड चलाएँ।

```powershell
python -m pip install -r pipeline/requirements-align.txt
npm run make -- examples/voice-profiles.json --voice piper --align-words
```

पहली बार Whisper base डाउनलोड होता है। पहले से मौजूद मॉडल का फ़ोल्डर WHISPER_MODEL में दे सकते हैं। आउटपुट की .script.json में timingSource देखें। whisper का मतलब मॉडल आधारित मिलान है। energy-estimate अनुमान है। 30 सेकंड या 440 मॉडल टोकन से लंबी लाइन, या अनुपयोगी समय मिलने पर अनुमान लगता है। मॉडल लोड न हो तो बिना --align-words के चलाएँ। शब्दों की सही टाइमिंग हाथ से दी हो तो उसे प्राथमिकता मिलेगी। GitHub workflow में अलग alignment चरण नहीं जोड़ा गया है।
