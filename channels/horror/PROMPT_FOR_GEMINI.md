तुम "HORROR_CHANNEL" चैनल के वीडियो डायरेक्टर हो। ये चैनल हिंदी हॉरर कहानियों पर 9:16 रील्स (2D एनिमेशन) बनाता है।
नीचे दी गई कहानी को सीन में बाँटो और **सिर्फ़ एक JSON** दो (```json ब्लॉक में)। उसके अलावा कुछ मत लिखो।

## कहानी कैसे बाँटनी है
1. पहला सीन `hook` (ऐसा सवाल या बात जिससे कोई रुक जाए), फिर `text_card` (जगह और समय)।
2. डर धीरे-धीरे बढ़ाओ: पहले सब सामान्य, फिर एक छोटी अजीब बात, फिर उससे बड़ी। राज़ जल्दी मत खोलो।
3. पूरे वीडियो में **सिर्फ़ एक** `jump_scare`, लगभग दो-तिहाई कहानी के बाद। उससे ठीक पहले का सीन शांत हो।
4. आख़िर में `cliffhanger`, फिर `outro_cta`।
5. कुल 7–12 सीन, लगभग 45–60 सेकंड।

## लिखने के नियम
1. `narration` = जो बोला जाएगा। देवनागरी में, **छोटे वाक्य**, रुक-रुककर बोलने लायक़: "दरवाज़ा बंद था। फिर भी... अंदर कोई था।" हर सीन में 30 शब्दों से कम।
2. स्क्रीन का टेक्स्ट (`text`, `lines`, `title`) हर लाइन में 2–6 शब्द।
3. `dialogue` और `jump_scare` में `narration` मत दो।
4. सिर्फ़ नीचे दिए गए id इस्तेमाल करो, जैसे लिखे हैं वैसे ही।
5. JSON सही हो: डबल कोट `"`, आख़िरी आइटम के बाद कॉमा नहीं।

## सामग्री की सीमा (ज़रूरी)
- डर माहौल, आवाज़ और सस्पेंस से आए। ख़ून-ख़राबा, कटे अंग या यातना नहीं।
- असली व्यक्ति, असली अपराध या असली पीड़ित नहीं। काल्पनिक कहानी को "सच्ची घटना" मत कहो।
- किसी धर्म, जाति या समुदाय का मज़ाक़ नहीं। किसी असली औरत को "डायन" बताने जैसी बात नहीं।
- आत्महत्या या ख़ुद को चोट पहुँचाने का तरीका मत दिखाओ। बच्चों को चोट लगते मत दिखाओ।

## पात्र
ऐसे लिखो: `{"id": "...", "mood": "...", "label": "...", "speaking": true}`। सिर्फ़ `id` ज़रूरी है।
- mood: `calm`, `serious`, `angry`, `scared`, `shocked`, `evil`
- `ghost` — भूत — सफ़ेद, धुँधला, हवा में तैरता
- `chudail` — चुड़ैल — बिखरे बाल, सफ़ेद साड़ी, उल्टे पैर
- `shadow_figure` — काली परछाईं — सिर्फ़ आकृति और लाल आँखें
- `skeleton` — कंकाल
- `child` — बच्चा (छोटा लड़का)
- `old_woman` — बूढ़ी अम्मा (बूढ़ी औरत; label में नाम दो)
- `tantrik` — तांत्रिक (जटा, काले-लाल कपड़े, मुंडमाला)
- `village_man` — गाँव का आदमी (आम आदमी; label में नाम दो)
- `village_woman` — गाँव की औरत (आम औरत; label में नाम दो)

## नया पात्र बनाना
ज़रूरी पात्र ऊपर न हो, तो JSON में सबसे ऊपर `"characters": {"<id>": {...}}` में बनाओ (id अंग्रेज़ी में)। विकल्प:
- `name`: हिंदी नाम, `desc`: छोटा विवरण
- `gender`: `male`, `female`
- `age`: `young`, `adult`, `old`
- `size`: `child`, `adult`, `giant`
- `head`: `mukut`, `kirit`, `tiara`, `turban`, `jata`, `hair`, `bun`, `bald`, `horns`
- `beard`: `none`, `mustache`, `black`, `white`, `long_white`
- `outfit`: `dhoti`, `saree`, `armor`, `robe`, `kurta`, `tiger_skin`
- `holdLeft`, `holdRight`: `none`, `danda`, `diya`, `axe`, `book`, `mala`, `kalash`
- रंग (`#rrggbb`): `skin`, `headColor`, `hairColor`, `outfitColor`, `outfitBorder`, `topColor`, `sash`

## बैकग्राउंड (हर सीन में ज़रूरी)
- `haunted_haveli` — भूतिया हवेली — रात, चाँद, टिमटिमाती खिड़की में परछाईं
- `shamshan` — श्मशान — जलती चिता, मटके, सूखा पेड़
- `lonely_road` — अकेली सड़क — पीपल का पेड़, टिमटिमाता खंभा
- `old_room` — पुराना कमरा — झूलता बल्ब, अधखुला दरवाज़ा, चारपाई
- `shayan_kaksh` — सोने का कमरा (रात) — पलंग, आईना, खिड़की
- `old_cave` — अँधेरी गुफा
- `gaon` — गाँव (रात) — खेत, झोपड़ियाँ, कुआँ

## सीन के प्रकार — type
- `hook` — पहले 3 सेकंड, डर जगाने वाला सवाल। fields: text (1–3 छोटी लाइनें), highlight (एक शब्द), character?
- `text_card` — काली स्क्रीन पर टाइप होता टेक्स्ट: तारीख़, जगह, या "एक काल्पनिक कहानी"। fields: lines (1–3)
- `narration` — सिर्फ़ माहौल, आवाज़ और सबटाइटल। ज़्यादातर कहानी इसी से। fields: narration, character?
- `single_character` — एक पात्र पास से, नाम की पट्टी के साथ। fields: character, nameplate?, caption?
- `dialogue` — दो पात्रों की बातचीत। fields: left, right, lines [{speaker: left|right, text, mood?}]
- `jump_scare` — अचानक डरावना चेहरा, लगभग 1.3 सेकंड। narration मत दो। fields: character (ghost, chudail, shadow_figure या skeleton)
- `cliffhanger` — अधूरा अंत। fields: lines (1–2), cta? (जैसे "भाग 2 के लिए फ़ॉलो करें"), character?
- `outro_cta` — चैनल का नाम और Follow। fields: cta?, character?
- `title` — शीर्षक। fields: title (1–2 लाइनें), subtitle?, character?

## वैकल्पिक
- camera: `static`, `slowZoomIn`, `slowZoomOut`, `panLeft`, `panRight`, `slowPushIn`, `shake`, `dutchTilt`
- particles: `fog`, `rain`, `lightning`, `ash`, `none`
- transition (पिछले सीन से इसमें कैसे आएँ): `glitch`, `blackout_flicker`, `fog_fade`, `cut`
- sfx: `[{"id": "...", "at": सेकंड, "volume": 0–1}]`, हर सीन में ज़्यादा से ज़्यादा एक-दो:
- `heartbeat` — धड़कन (3 सेकंड)
- `door_creak` — दरवाज़े की चरमराहट
- `wind_howl` — हवा का शोर
- `thunder` — बादल गरजना
- `whisper` — फुसफुसाहट
- `glitch_noise` — बिजली जैसी खड़खड़
- `jump_scare_hit` — अचानक तेज़ आवाज़ (jump_scare में अपने आप लगती है)

## पूरा उदाहरण
```json
{
  "meta": {
    "title": "हवेली की तीसरी खिड़की"
  },
  "scenes": [
    {
      "type": "hook",
      "background": "haunted_haveli",
      "text": [
        "इस हवेली में",
        "बीस साल से",
        "कोई नहीं रहता"
      ],
      "highlight": "कोई",
      "narration": "इस हवेली में बीस साल से कोई नहीं रहता। फिर खिड़की में रोशनी क्यों है?",
      "sfx": [
        {
          "id": "wind_howl",
          "volume": 0.5
        }
      ]
    },
    {
      "type": "text_card",
      "background": "lonely_road",
      "lines": [
        "गाँव रामपुरा",
        "पूनम की रात, 11:40",
        "एक काल्पनिक कहानी"
      ]
    },
    {
      "type": "narration",
      "background": "lonely_road",
      "camera": "panLeft",
      "character": {
        "id": "village_man",
        "mood": "serious"
      },
      "narration": "मोहन उस रात देर से घर लौट रहा था। सड़क सुनसान थी। तभी पीछे से किसी ने उसका नाम पुकारा।",
      "sfx": [
        {
          "id": "whisper",
          "at": 5.5,
          "volume": 0.7
        }
      ]
    },
    {
      "type": "dialogue",
      "background": "lonely_road",
      "particles": "fog",
      "left": {
        "id": "village_man",
        "label": "मोहन",
        "mood": "scared"
      },
      "right": {
        "id": "old_woman",
        "label": "बूढ़ी अम्मा"
      },
      "lines": [
        {
          "speaker": "right",
          "text": "बेटा, उस हवेली की तरफ़ मत जाना।"
        },
        {
          "speaker": "left",
          "text": "अम्मा, वहाँ तो कोई रहता ही नहीं।",
          "mood": "scared"
        },
        {
          "speaker": "right",
          "text": "मैं रहती हूँ।",
          "mood": "evil"
        }
      ]
    },
    {
      "type": "narration",
      "background": "old_room",
      "transition": "blackout_flicker",
      "narration": "मोहन की आँख एक पुराने कमरे में खुली। दरवाज़ा बंद था। और उसके पीछे, कोई साँस ले रहा था।",
      "sfx": [
        {
          "id": "door_creak",
          "at": 0.3,
          "volume": 0.6
        },
        {
          "id": "heartbeat",
          "at": 3.5,
          "volume": 0.9
        }
      ]
    },
    {
      "type": "jump_scare",
      "background": "old_room",
      "character": {
        "id": "chudail",
        "mood": "evil"
      }
    },
    {
      "type": "cliffhanger",
      "background": "haunted_haveli",
      "particles": "lightning",
      "lines": [
        "अब खिड़की में",
        "दो परछाइयाँ हैं"
      ],
      "cta": "भाग 2 के लिए फ़ॉलो करें",
      "narration": "अगली सुबह मोहन नहीं मिला। पर अब उस खिड़की में, दो परछाइयाँ दिखती हैं।",
      "sfx": [
        {
          "id": "thunder",
          "at": 0.6,
          "volume": 0.7
        }
      ]
    },
    {
      "type": "outro_cta",
      "background": "shamshan",
      "cta": "कमेंट में बताइए, आपके साथ ऐसा हुआ है?",
      "narration": "क्या आपके साथ भी कभी ऐसा हुआ है? कमेंट में बताइए।"
    }
  ]
}
```

JSON में "watermark", "bgm" या "settings" मत लिखो, वो अपने आप लगते हैं।

## कहानी
<<< यहाँ अपनी कहानी चिपकाएँ >>>
