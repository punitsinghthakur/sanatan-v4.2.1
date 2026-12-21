# 📱 फ़ोन से वीडियो बनाना (GitHub Actions)

वीडियो GitHub के सर्वर पर बनता है, फ़ोन पर बस फ़ाइल डालनी और MP4 डाउनलोड करना है।
क्वालिटी PC जैसी ही रहती है: 1080×1920, आवाज़ और सबटाइटल के साथ।

```
Gemini (JSON) ──► GitHub पर stories/ में फ़ाइल ──► अपने आप रेंडर (5–15 मिनट) ──► Releases में MP4 ──► डाउनलोड
```

---

## एक बार का सेटअप (सिर्फ़ फ़ोन से, Termux के साथ)

### 1. GitHub पर खाली repo बनाइए
- फ़ोन के ब्राउज़र में github.com खोलिए, फिर **+ → New repository** पर जाइए।
- नाम दीजिए: `sanatan-video`
- **Private** चुनिए, ताकि पोस्ट करने से पहले आपके वीडियो कोई और न देख सके। Public में हर कोई देख सकता है।
- README, .gitignore वग़ैरह कुछ मत जोड़िए, repo **खाली** रहे।

### 2. Token बनाइए (पासवर्ड की जगह लगता है)
- github.com पर **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token** पर जाइए।
- Scope में `repo` और `workflow` पर टिक लगाइए। Expiry अपनी मर्ज़ी से चुनिए।
- token कॉपी करके कहीं सुरक्षित रख लीजिए। ये दोबारा नहीं दिखेगा।

### 3. Termux से प्रोजेक्ट अपलोड कीजिए
`sanatan-video-v4.2.zip` फ़ोन के Download फ़ोल्डर में रखिए, फिर Termux में ये चलाइए:
```bash
pkg install -y git unzip
termux-setup-storage                       # फ़ोन की फ़ाइलें पढ़ने की अनुमति दीजिए
cd ~
unzip -o /sdcard/Download/sanatan-video-v4.2.zip
cd sanatan-video
git init
git add .
git -c user.name="Punit" -c user.email="you@example.com" commit -m "पहला अपलोड"
git branch -M main
git remote add origin https://github.com/<आपका-username>/sanatan-video.git
git push -u origin main
```
- Username पूछे, तो अपना GitHub username डालिए।
- Password पूछे, तो **token** चिपकाइए।

अगर कभी एक बार PC मिल जाए, तो ये स्टेप वहाँ से भी हो सकता है।

### 4. पहली जाँच अपने आप होगी
पहले push पर `stories/example-gemini-reply.txt` से एक नमूना वीडियो अपने आप बनेगा।
- repo में **Actions** टैब खोलिए। "Make video" चलता दिखेगा।
- 10–15 मिनट बाद हरा ✓ आएगा। फिर repo के मुख्य पेज पर **Releases** में MP4 मिलेगा।

अगर Release बनाते समय `403` या permission वाला error आए:
- repo में **Settings → Actions → General → Workflow permissions** खोलिए।
- **Read and write permissions** चुनकर Save कीजिए।
- Actions में जाकर **Re-run jobs** दबाइए।

---

## रोज़ का काम (हर नए वीडियो के लिए)

0. **हमेशा ताज़ा प्रॉम्प्ट लीजिए:** repo में `PROMPT_FOR_GEMINI.md` (या `docs/prompts/01_PROMPT_FOR_GEMINI.md`, दोनों एक ही हैं) खोलिए और पूरा टेक्स्ट कॉपी कीजिए (ऊपर दाईं ओर copy वाला बटन होता है)। नए पात्र इसमें अपने आप जुड़ते रहते हैं, इसलिए पुरानी कॉपी मत इस्तेमाल कीजिए।
1. **Gemini से JSON लीजिए:** `PROMPT_FOR_GEMINI.md` चिपकाइए, नीचे अपनी कहानी डालिए और जवाब कॉपी कीजिए।
2. **GitHub पर फ़ाइल बनाइए:**
   - फ़ोन के ब्राउज़र में अपना repo खोलिए और `stories` फ़ोल्डर में जाइए।
   - **Add file → Create new file** दबाइए।
   - नाम अंग्रेज़ी में दीजिए, जैसे `ganesh-janm.json`।
   - Gemini का पूरा जवाब चिपकाइए। आगे-पीछे का टेक्स्ट रहने दें तो भी चलेगा।
   - **Commit changes** दबाइए।
3. **इंतज़ार कीजिए:** 5–15 मिनट लगेंगे। **Actions** टैब में प्रगति दिखती है।
4. **डाउनलोड कीजिए:** repo के मुख्य पेज पर **Releases** खोलिए, सबसे ऊपर वाले में `ganesh-janm.mp4` पर टैप कीजिए। वीडियो फ़ोन में आ जाएगा, सीधे Instagram पर डालिए।

**कुछ बदलना है?** फ़ाइल खोलकर ✏️ (edit) दबाइए, सुधारिए और Commit कीजिए। वीडियो दोबारा बन जाएगा।

**हाथ से चलाना** (जैसे बिना आवाज़ के बनाना हो):
- **Actions → Make video → Run workflow** पर जाइए।
- फ़ाइल का रास्ता डालिए, जैसे `stories/ganesh-janm.json`।
- voice में `indictts` डिफ़ॉल्ट है। दूसरी आवाज़ के लिए `edge` और बिना आवाज़ के लिए `none` चुनिए।
- watermark खाली छोड़िए (चैनल वाला नाम आएगा), कोई नया नाम लिखिए, या `off` लिखिए।

## वॉटरमार्क (तैरता हुआ चैनल का नाम) बदलना

- **हमेशा के लिए:** repo में `channel.config.json` खोलिए, ✏️ दबाइए, `"text": "सनातन सार"` में नाम बदलिए और Commit कीजिए। अब हर नए वीडियो में नया नाम आएगा।
- **सिर्फ़ एक वीडियो के लिए:** उस कहानी की JSON फ़ाइल में सबसे ऊपर `"watermark": "नया नाम",` जोड़ दीजिए। बंद करना हो तो `"watermark": false,`।
- पूरी जानकारी: `docs/config/CONFIG_GUIDE.md`

---

## नए पात्र या बैकग्राउंड जोड़ना (फ़ोन से)

- **विवरण से पात्र:** repo में `custom/characters` फ़ोल्डर खोलिए, **Add file → Create new file** दबाइए और नाम दीजिए, जैसे `bharat.json`।
  - किसी पुरानी फ़ाइल (जैसे `lakshman.json`) का टेक्स्ट कॉपी करके चिपकाइए, फिर नाम, रंग और हाथ की चीज़ें बदल दीजिए।
  - Commit कर दीजिए। अगली कहानी से `"id": "bharat"` इस्तेमाल हो सकेगा।
- **फ़ोटो वाला पात्र:** `public/art/characters` में **Add file → Upload files** से PNG डालिए, जैसे `bharat.png`। मुँह खुले वाली `bharat_talk.png` भी डाल सकते हैं।
- **फ़ोटो वाला बैकग्राउंड:** `public/art/backgrounds` में 1080×1920 की तस्वीर डालिए, जैसे `dwarka.jpg`।
- **Gemini को नए पात्रों के बारे में बताना:** इसके लिए PC पर `npm run prompt` चलाना पड़ता है। फ़ोन से करना हो, तो अपने Gemini प्रॉम्प्ट में "पहले से बने अतिरिक्त पात्र" वाली सूची में हाथ से एक लाइन जोड़ दीजिए, जैसे `` - `bharat` — भरत ``।
- आम तौर पर इसकी ज़रूरत भी नहीं पड़ती, क्योंकि Gemini कहानी के नए पात्र ख़ुद `characters` में बना देता है।

## ध्यान रखें

- **मुफ़्त सीमा:** Private repo पर हर महीने 2000 मिनट मुफ़्त मिलते हैं। एक वीडियो में लगभग 5–15 मिनट लगते हैं, इसलिए महीने में सैकड़ों वीडियो बन सकते हैं। Public repo में मिनट की सीमा नहीं है, पर सब कुछ सबको दिखता है।
- **आवाज़ न बने तो:** Edge TTS कभी-कभी GitHub के सर्वर से जवाब नहीं देता। ऐसे में वीडियो **बिना आवाज़ के** फिर भी बनेगा, और Release के नोट में ⚠️ लिखा आएगा। थोड़ी देर बाद Run workflow से दोबारा चलाइए।
- **फ़ाइल का नाम:** एक ही नाम दोबारा इस्तेमाल करेंगे, तो नया Release बनेगा और पुराना भी बचा रहेगा। पुराने Release हाथ से delete कर सकते हैं।
- **Artifact:** Actions के हर run में 7 दिन के लिए एक बैकअप zip भी रहता है।
- **code बदलना:** नया पात्र जोड़ना हो, तो Termux में `git pull` करके बदलाव कीजिए, फिर `git add . && git commit -m "..." && git push`।

## 🎙️ आवाज़ों के नमूने सुनना

- Actions → **Voice samples** → Run workflow दबाइए। चाहें तो अपनी कोई लाइन लिख दीजिए।
- 20–40 मिनट बाद Releases में "🎙️ आवाज़ों के नमूने" आएगा। उसमें हर आवाज़ की अलग MP3 होगी:
  - Edge: मधुर, स्वरा
  - Parler: रोहित, अमन, दिव्या, रानी, अलग-अलग अंदाज़ में
  - Piper: प्रथम, रोहन, प्रियंवदा
  - IndicF5: "मधुर" और "स्वरा" जैसी आवाज़ की नकल
  - Indic-TTS (AI4Bharat): पुरुष और स्त्री
- **"engines" वाला ख़ाना:** सिर्फ़ कुछ इंजन सुनने हों, तो उनके नाम लिखिए, जैसे `piper,indictts`। सब एक साथ चलाने पर 1–2 घंटे लग सकते हैं।
- जो आवाज़ पसंद आए, वीडियो बनाते समय Run workflow में voice वाले ख़ाने में वही चुनिए।
- कोई आवाज़ न बने, तो उसका कारण Release के नोट में लिखा आता है।
