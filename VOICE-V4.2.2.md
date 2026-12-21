# V4.2.2 हिंदी वॉयस फ़िक्स

## फ़ोन से टेस्ट

GitHub में Actions → Voice samples → Run workflow खोलें। V4.2.2 फ़ाइलों वाली branch चुनें। पहले engines में केवल `indictts` डालें। इसमें Hugging Face टोकन की ज़रूरत नहीं है। MP3 फ़ाइलें Releases और Actions के Artifacts में मिलेंगी। पहली बार लगभग 1.52 GB का सार्वजनिक मॉडल GitHub runner डाउनलोड करता है।

### Parler और IndicF5

अपने Hugging Face खाते से [Indic Parler](https://huggingface.co/ai4bharat/indic-parler-tts) और [IndicF5](https://huggingface.co/ai4bharat/IndicF5) के लिए शर्तें पढ़ें और सहमत हों तो एक्सेस लें। उसी खाते के [Read token](https://huggingface.co/settings/tokens) को अपनी GitHub repository में Settings → Secrets and variables → Actions → New repository secret में `HF_TOKEN` नाम से सेव करें। टोकन को कोड, चैट या workflow input में न डालें। IndicF5 में केवल अनुमति वाली आवाज़ इस्तेमाल करें।

फिर engines में `parler,indicf5,indictts` लिखें। किसी एक इंजन की अनुमति या इंस्टॉलेशन फ़ेल होने पर भी बाकी सैंपल बनते हैं। रिपोर्ट में कारण दिखता है और पूरा रन असफल चिह्नित होता है। दोबारा चलाने पर पहले की रिलीज़ नहीं बदलती। Make video में चुनी आवाज़ न मिलने पर पुरानी वैकल्पिक आवाज़ की व्यवस्था बनी है और रन में त्रुटि दिखती है।

## Windows पर Indic-TTS

Python 3.11 के नए environment में चलाएँ। FFmpeg को PATH में रखें। हर इंजन के लिए अलग environment बनाएँ। ऑडियो टेस्ट को Node.js की ज़रूरत नहीं है।

```powershell
py -3.11 -m venv .venv-indictts
.\.venv-indictts\Scripts\python.exe -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
.\.venv-indictts\Scripts\python.exe -m pip install -r pipeline/requirements-indictts.txt
$env:ONLY="indictts"
.\.venv-indictts\Scripts\python.exe pipeline/voice_samples.py out/indictts
```

## बदलाव और जाँच

- Torch और TorchAudio 2.6.0 CPU, Transformers 4.46.1 और NumPy 1.26.4 को एक साथ जाँचा। IndicF5 के लिए PyArrow 20.0.0 चुना। दोनों workflows एक ही इंस्टॉलर चलाते हैं।
- Indic-TTS में हिंदी पूर्णविराम को बोलने के लिए मॉडल के अनुरूप बदला। सबटाइटल का टेक्स्ट नहीं बदला। डिफ़ॉल्ट मॉडल के डाउनलोड की SHA-256 जाँच जोड़ी।
- MP3 को FFmpeg से खोलकर जाँचा जाता है। खाली या साइलेंट फ़ाइल को सफलता नहीं माना जाता।
- Linux CPU पर असली Indic-TTS हिंदी मॉडल से पुरुष और महिला की MP3 बनीं। दोनों की अवधि लगभग 12.4 और 12.7 सेकंड है। इस जाँच से बोलने की स्वाभाविकता तय नहीं होती।
- Parler और IndicF5 के Python imports और dependency checks पास हुए। स्थानीय Git में TLS त्रुटि के कारण सोर्स के लिए GitHub के commit ZIP इस्तेमाल किए। Parler में उसी रन का audiotools सोर्स स्थानीय रूप से इंस्टॉल किया। दोनों gated मॉडल का वास्तविक ऑडियो एक्सेस के बिना जाँचा नहीं गया।
- पाँच Python और छह Node टेस्ट पास। दोनों workflows actionlint से जाँचे। Windows और GitHub hosted run का परीक्षण बाकी है। पुराने Edge और Piper सैंपल इस रिलीज़ में दोबारा नहीं बनाए गए।
