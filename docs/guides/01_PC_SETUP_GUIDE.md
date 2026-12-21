# 💻 PC (Windows) पर सेटअप और वीडियो बनाना

ये सेटअप एक बार करना होता है, 20 से 30 मिनट लगते हैं। Linux या Mac पर भी यही स्टेप हैं।

---

## 1. ज़रूरी सॉफ़्टवेयर इंस्टॉल कीजिए

| क्या | कहाँ से | ध्यान दें |
|---|---|---|
| **Node.js** (LTS, 20 या नया) | nodejs.org | इंस्टॉल के बाद PC या टर्मिनल एक बार दोबारा खोलिए |
| **Python 3.11** (Parler के लिए 3.10 या 3.11 ही रखें, 3.13/3.14 पर Parler नहीं चलता) | python.org | इंस्टॉल करते समय **"Add Python to PATH"** पर ज़रूर टिक लगाइए |
| **Google Chrome** | google.com/chrome | वीडियो रेंडर करने में काम आता है |
| **Git** (GitHub पर अपलोड के लिए) | git-scm.com | सारी सेटिंग डिफ़ॉल्ट रहने दीजिए |
| VS Code (वैकल्पिक) | code.visualstudio.com | JSON आराम से सुधारने के लिए |

जाँचने के लिए **Command Prompt** (या PowerShell) खोलकर ये चलाइए:
```bat
node -v
npm -v
python --version
git --version
```
चारों के आगे वर्ज़न नंबर दिखना चाहिए।

## 2. प्रोजेक्ट खोलिए

1. zip फ़ाइल पर राइट क्लिक करके **Extract All** चुनिए, जैसे `D:\sanatan-video` में।
2. उस फ़ोल्डर में जाइए जिसमें `package.json` है। Address bar में `cmd` लिखकर Enter दबाइए, तो वहीं टर्मिनल खुल जाएगा।
3. ये चलाइए (पहली बार 3 से 5 मिनट लगेंगे):
   ```bat
   npm install
   py -3.11 -m venv .venv
   .venv\Scripts\activate.bat
   python -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
   python -m pip install -r pipeline/requirements-indictts.txt
   ```

## 3. जाँच कीजिए कि सब चल रहा है

```bat
npm run studio
```
ब्राउज़र में Remotion Studio खुलेगा, जिसमें नमूने वाला वीडियो चलकर दिखेगा। बंद करने के लिए टर्मिनल में `Ctrl + C` दबाइए।

अगर Chrome से जुड़ा error आए, तो `.env.example` को कॉपी करके उसका नाम `.env` रखिए, और उसमें ये लाइन लिखिए:
```
BROWSER_EXECUTABLE=C:\Program Files\Google\Chrome\Application\chrome.exe
```

## 4. वीडियो बनाइए

1. `docs/prompts/01_PROMPT_FOR_GEMINI.md` का पूरा टेक्स्ट Gemini में चिपकाइए। सबसे नीचे अपनी कहानी या विषय लिखिए। नमूने `02_GEMINI_REQUEST_TEMPLATES.md` में हैं।
2. Gemini का जवाब `stories\meri-kahani.json` में सेव कीजिए। फ़ाइल का नाम अंग्रेज़ी में रखिए।
3. वीडियो बनाइए:
   ```bat
   npm run make -- stories\meri-kahani.json
   ```
4. तैयार वीडियो `out\meri-kahani.mp4` में मिलेगा।

### काम के विकल्प

| कमांड में जोड़िए | असर |
|---|---|
| `--no-voice` | बिना आवाज़ के जल्दी बनेगा, जाँचने के लिए अच्छा है |
| `--check` | सिर्फ़ JSON जाँचता है, वीडियो नहीं बनाता |
| `--watermark "मेरा नाम"` | इस वीडियो में तैरता नाम बदल देता है |
| `--watermark off` | इस वीडियो में वॉटरमार्क नहीं आएगा |
| `--safe-zone` | Instagram के बटनों वाली जगह लाल रंग में दिखाता है |
| `--voice parler` | लोकल कथावाचक आवाज़ (पहले `pip install -r pipeline/requirements-parler.txt` चलाना होगा, और ये धीमा है) |
| `--voice piper` | तेज़ लोकल आवाज़ (`pip install -r pipeline/requirements-piper.txt`) |
| `--voice indicf5` | आवाज़ की नकल वाली लोकल आवाज़, GPU के बिना बहुत धीमी (`requirements-indicf5.txt`) |
| `--voice indictts` | AI4Bharat की लोकल आवाज़ (`requirements-indictts.txt`) |
| `--refresh-voice` | आवाज़ दोबारा बनाता है (पुरानी cache नहीं लेता) |
| `--out out\naam.mp4` | आउटपुट फ़ाइल का नाम बदलता है |

उदाहरण:
```bat
npm run make -- stories\meri-kahani.json --watermark "जय श्री राम"
```

### कुछ सुधारना हो तो
हर रन के बाद साफ़ की हुई JSON `out\meri-kahani.script.json` में सेव होती है। उसे सुधारिए और दोबारा चलाइए:
```bat
npm run make -- out\meri-kahani.script.json
```

### आवाज़ के बारे में
- **डिफ़ॉल्ट Indic-TTS** के लिए पहली बार लगभग 1.52 GB डाउनलोड होगा। हर नए CMD में `.venv\Scripts\activate.bat` चलाएँ।
- **वैकल्पिक Edge (`--voice edge`):** इसके लिए इंटरनेट चाहिए, कोई मॉडल डाउनलोड नहीं करना पड़ता।
- **Parler कथावाचक मॉडल (`--voice parler`):** ये मॉडल zip में नहीं है, क्योंकि ये लगभग 3.5 GB का है। पहले `pip install -r pipeline/requirements-parler.txt` चलाइए। फिर पहली बार `--voice parler` चलाने पर मॉडल अपने आप डाउनलोड होकर PC में सेव हो जाता है, और उसके बाद बिना इंटरनेट के चलता है।
- `node_modules` (300–400 MB) भी zip में नहीं होता। वो `npm install` चलाने पर अपने आप आ जाता है।
- आवाज़ से जुड़ी पूरी जानकारी `README.md` के "कथावाचक आवाज़" वाले हिस्से में है।

## 5. दूसरी काम की कमांड

| कमांड | काम |
|---|---|
| `npm run prompt` | Gemini वाला प्रॉम्प्ट दोबारा बनाता है, नए पात्र जोड़ने के बाद चलाइए |
| `npm run gallery` | सारे पात्र, बैकग्राउंड और चित्रों की तस्वीरें `out\` में बनाता है |
| `npm run assets` | `custom/` और `public/art/` में नई फ़ाइलें स्कैन करता है |
| `npm run typecheck` | code में ग़लती जाँचता है (code बदलने के बाद) |

## 6. वॉटरमार्क या चैनल का नाम बदलना

root में रखी `channel.config.json` फ़ाइल Notepad या VS Code में खोलिए:
```json
"watermark": {
  "enabled": true,
  "text": "सनातन सार",
  ...
}
```
`text` बदलकर फ़ाइल सेव कीजिए। अब हर नए वीडियो में नया नाम आएगा। ज़्यादा जानकारी `docs/config/CONFIG_GUIDE.md` में है।

## 7. GitHub पर अपलोड (ताकि फ़ोन से भी वीडियो बने)

### पहली बार
1. github.com पर **New repository** बनाइए, नाम `sanatan-video` रखिए, **Private** चुनिए और बाक़ी सब ख़ाली छोड़िए।
2. प्रोजेक्ट फ़ोल्डर में टर्मिनल खोलकर ये चलाइए:
   ```bat
   git init
   git add .
   git commit -m "पहला अपलोड"
   git branch -M main
   git remote add origin https://github.com/<username>/sanatan-video.git
   git push -u origin main
   ```
   लॉगिन माँगे तो ब्राउज़र में GitHub लॉगिन कर दीजिए।
3. repo में **Settings → Actions → General → Workflow permissions → Read and write permissions** चुनकर Save कीजिए।

### नया वर्ज़न आने पर (अपडेट)
1. नया zip किसी **अलग** फ़ोल्डर में extract कीजिए।
2. उसकी सारी फ़ाइलें पुराने प्रोजेक्ट फ़ोल्डर में कॉपी करके **Replace** कर दीजिए। आपकी अपनी `stories\` और `custom\characters\` की फ़ाइलें बची रहेंगी, क्योंकि नए zip में उन नामों की फ़ाइलें नहीं होतीं।
3. ये चलाइए:
   ```bat
   npm install
   git add .
   git commit -m "नया वर्ज़न"
   git push
   ```

बिना Git के भी अपडेट हो सकता है: GitHub वेबसाइट पर **Add file → Upload files** से फ़ोल्डर ड्रैग करके डाल दीजिए। `node_modules` और `out` फ़ोल्डर अपलोड मत कीजिए।

## 8. दिक़्क़तें

| दिक़्क़त | हल |
|---|---|
| `'node' is not recognized` | Node.js इंस्टॉल करके टर्मिनल दोबारा खोलिए |
| `'python' is not recognized` | Python दोबारा इंस्टॉल कीजिए और "Add to PATH" पर टिक लगाइए |
| `आवाज़ नहीं बन पाई` | इंटरनेट जाँचिए और `pip install --upgrade edge-tts` चलाइए |
| हिंदी अक्षर टूटे दिखें | `public\fonts\` फ़ोल्डर पूरा है या नहीं, जाँचिए |
| फ़्रेम टूटे या टाइल जैसे दिखें | `.env` में `RENDER_CONCURRENCY=1` या `RENDER_GL=angle` लिखिए |
| रेंडर बहुत धीमा | `.env` में `RENDER_CONCURRENCY=2` लिखिए। 1 मिनट के वीडियो में 3 से 8 मिनट लगना सामान्य है |
| `JSON में ग़लती है` | Gemini से कहिए: "यह JSON ठीक करके दोबारा दो" |
