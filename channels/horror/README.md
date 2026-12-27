# हॉरर चैनल

इंजन वही है जो सनातन चैनल का है। इस फ़ोल्डर में सिर्फ़ वो चीज़ें हैं जो हॉरर को अलग बनाती हैं।

## वीडियो बनाना

1. `channels/horror/PROMPT_FOR_GEMINI.md` का पूरा टेक्स्ट Gemini में चिपकाइए और नीचे अपनी कहानी डालिए।
2. Gemini का जवाब `stories/horror/` में सेव कीजिए, जैसे `stories/horror/kuan.json`।
3. चलाइए:
   ```
   npm run make -- stories/horror/kuan.json
   ```

`stories/horror/` की हर फ़ाइल अपने आप हॉरर चैनल की मानी जाती है। फ़ाइल कहीं और हो तो `--channel horror` लगाइए। बाकी विकल्प (`--check`, `--safe-zone`, `--no-voice`, `--voice`) पहले जैसे हैं।

**फ़ोन से:** GitHub पर `stories/horror/` में फ़ाइल डालिए, वीडियो Releases में आएगा।

## चैनल का नाम बदलना

`channel.json` में तीन जगह: `channel.name`, `channel.handle` और `watermark.text`। फिर `npm run prompt:horror` चलाइए।

## इस फ़ोल्डर में क्या है

| फ़ाइल | काम |
|---|---|
| `channel.json` | नाम, वॉटरमार्क, BGM, कथावाचक और हर भूत की आवाज़, ग़लत नामों के सही नाम |
| `catalog.json` | कौन से पात्र, बैकग्राउंड, सीन और ध्वनियाँ मान्य हैं |
| `characters/*.json` | विवरण से बने पात्र। Gemini के बनाए नए पात्र भी यहीं सेव होते हैं |
| `prompt.template.md` | Gemini प्रॉम्प्ट का साँचा। बदलाव इसी में करें, `PROMPT_FOR_GEMINI.md` में नहीं |
| `example.json` | प्रॉम्प्ट में दिखने वाला नमूना |
| `make_audio.py` | placeholder ध्वनियाँ बनाता है |

भूत, चुड़ैल, परछाईं, कंकाल और बैकग्राउंड का code `src/library/horror/` में है, और सीन `src/scenes/horror.tsx` में।

## असली ध्वनियाँ लगाना

अभी की सारी ध्वनियाँ code से बनी placeholder हैं। रॉयल्टी-फ़्री रिकॉर्डिंग इन्हीं नामों से रख दीजिए:

- BGM: `public/audio/bgm/horror_drone.mp3`
- SFX (`public/audio/sfx/`): `heartbeat`, `door_creak`, `wind_howl`, `thunder`, `whisper`, `glitch_noise`, `jump_scare_hit` (सब `.mp3`)

`make_audio.py` पहले से रखी फ़ाइल नहीं बदलता, जब तक `--force` न लगाएँ।

## अपनी तस्वीर वाला बैकग्राउंड या पात्र

तस्वीर `public/art/backgrounds/` या `public/art/characters/` में रखिए, और उसी नाम की `.json` में चैनल लिखिए। इसके बिना तस्वीर सनातन चैनल की मानी जाएगी:

```json
{"name": "पुराना कुआँ", "particles": "fog", "channel": "horror"}
```

फिर `npm run prompt:horror` चलाइए, ताकि Gemini को भी पता चले।

## jump_scare के बारे में

- उससे पहले आवाज़ 0.7 सेकंड और BGM 1 सेकंड अपने आप रुक जाते हैं।
- सफ़ेद चमक जान-बूझकर एक ही बार है। बार-बार की तेज़ चमक मिर्गी के मरीज़ों के लिए ख़तरनाक हो सकती है।
