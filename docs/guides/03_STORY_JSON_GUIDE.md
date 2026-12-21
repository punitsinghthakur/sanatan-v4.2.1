# 📝 कहानी की JSON: आसान भाषा में

Gemini से जो JSON आती है, उसे हाथ से थोड़ा-बहुत सुधारना हो, तो ये गाइड काम आएगी।

## ढाँचा

```json
{
  "watermark": "सनातन सार",
  "meta":     { "title": "वीडियो का नाम" },
  "settings": { "subtitles": true },
  "characters": { },
  "scenes": [ { ... }, { ... } ]
}
```

| हिस्सा | ज़रूरी? | काम |
|---|---|---|
| `watermark` | नहीं | सिर्फ़ इस वीडियो का तैरता नाम। न लिखें तो `channel.config.json` वाला नाम आएगा। बंद करने के लिए `false` लिखिए |
| `meta.title` | हाँ | वीडियो का नाम |
| `settings` | नहीं | सबटाइटल, गैप वग़ैरह (`docs/config/CONFIG_GUIDE.md` देखिए) |
| `characters` | नहीं | कहानी के लिए नए पात्र। Gemini ख़ुद बनाता है, और ये अगली बार के लिए अपने आप सेव हो जाते हैं |
| `scenes` | हाँ | एक के बाद एक सीन |

## हर सीन में आम चीज़ें

| field | मतलब | उदाहरण |
|---|---|---|
| `type` | सीन किस तरह का है | `hook`, `dialogue`, `mistake_card`… |
| `background` | पीछे का दृश्य | `temple`, `kailash`, `rasoi`, `dukan` |
| `narration` | कथावाचक क्या बोलेगा | `"एक बार की बात है…"` |
| `camera` | कैमरा कैसे चले | `slowZoomIn`, `panLeft`, `static` |
| `particles` | हवा में उड़ती चीज़ें | `golden_dust`, `incense_smoke`, `snow` |
| `transition` | पिछले सीन से इसमें कैसे आएँ | `golden_flash`, `smoke_fade`, `light_wipe`, `cut` |
| `sfx` | आवाज़ के असर | `[{"id": "shankh", "at": 0.5}]` |

## सीन के प्रकार

| type | क्या दिखता है | मुख्य fields |
|---|---|---|
| `hook` | शुरुआत में बड़े चौंकाने वाले शब्द | `text` (लाइनें), `highlight` |
| `title` | नाम वाला पर्दा | `title` |
| `single_character` | एक पात्र और उसके नाम की पट्टी | `character`, `nameplate` |
| `dialogue` | दो पात्रों की बातचीत | `left`, `right`, `lines` |
| `vs_battle` | आमने-सामने टक्कर | `left`, `right` |
| `mistake_card` | "गलती #1" वाला कार्ड, ✗ या ✓ के साथ | `number`, `title`, `detail`, `icon`, `verdict` |
| `dos_donts` | क्या करें और क्या न करें की सूची | `dos`, `donts` |
| `shloka_card` | संस्कृत श्लोक और उसका अर्थ | `shloka`, `meaning`, `source` |
| `moral_takeaway` | आज की सीख | `lines` |
| `outro_cta` | फ़ॉलो वाला कार्ड | `cta` |

सारे पात्र, बैकग्राउंड और चित्रों की पूरी सूची `catalog.json` में और Gemini वाले प्रॉम्प्ट में है। तस्वीरों में देखना हो, तो PC पर `npm run gallery` चलाइए।

## पात्र (character)

```json
{"id": "hanuman", "mood": "blessing", "label": "बजरंगबली"}
```
- `mood`: `calm`, `angry`, `serious` या `blessing`
- `label`: नाम की पट्टी पर अलग नाम लिखना हो तो

## आम ग़लतियाँ

- आख़िरी आइटम के बाद `,` मत लगाइए। वैसे पाइपलाइन ये ख़ुद ठीक कर देती है।
- हिंदी के लिए सीधे `"…"` वाले quotes ही इस्तेमाल कीजिए, “ ” वाले टेढ़े quotes नहीं।
- ग़लत `id` लिखने पर पाइपलाइन सबसे मिलता-जुलता नाम चुन लेती है और चेतावनी दिखाती है।
