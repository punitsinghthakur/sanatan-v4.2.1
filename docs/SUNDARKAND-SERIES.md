# सुंदरकांड — 2D भावार्थ श्रृंखला

- स्रोत: गोस्वामी तुलसीदास की रामचरितमानस, सुंदरकांड। मूल चौपाई जहाँ उपयोग की जाए वहीं उसका सरल हिंदी अर्थ बताया जाएगा। यह मुख्य प्रसंगों का क्रमिक भावार्थ है, छंद-दर-छंद संपूर्ण पाठ नहीं।
- लक्ष्य: प्रति भाग लगभग 120 सेकंड, 1080×1920, 30 fps, हिंदी narration (भाग 02–03: Mithi Tiny Satvik), 2D पात्र और उपयुक्त पृष्ठभूमियाँ। कोई चैनल नाम/हैंडल या डिफ़ॉल्ट वॉटरमार्क नहीं।
- एक बार में एक कहानी JSON जोड़ें; GitHub Actions का Make video उसे रेंडर करेगा। भाग 01 में बिना संगीत के कथावाचन रखा है। V4.3.2 से reference के समान voice-first auto pacing है। 0.23 सेकंड से लंबी internal quiet pauses कम होंगी; 0.19 सेकंड scene lead/tail तथा 0.24 सेकंड dialogue gap। वास्तविक अवधि auto है, 120 सेकंड के लिए कृत्रिम silence नहीं जोड़ेंगे। Audio QA report में final duration और pause statistics देखें।

| भाग | विषय | स्थिति |
|---|---|---|
| 01 | मंगलाचरण का उल्लेख, जामवंत की प्रेरणा, हनुमान जी का संकल्प | JSON तैयार |
| 02 | पर्वत से प्रस्थान और मैनाक पर्वत | JSON तैयार • Mithi Tiny trial |
| 03 | सुरसा की परीक्षा | JSON तैयार • Mithi Tiny, reviewed portrait AI background |
| 04 | सिंहिका और लंका के दर्शन | नियोजित |
| 05 | लंकिनी और लंका में प्रवेश | नियोजित |
| 06 | विभीषण से भेंट | नियोजित |
| 07 | अशोक वाटिका में सीता माता | नियोजित |
| 08 | श्रीराम की मुद्रिका और परिचय | नियोजित |
| 09 | सीता माता का संदेश और हनुमान जी का आश्वासन | नियोजित |
| 10 | अशोक वाटिका और रावण के दरबार तक | नियोजित |
| 11 | रावण को धर्म और नीति का संदेश | नियोजित |
| 12 | लंका दहन और सीता माता की पुनः भेंट | नियोजित |
| 13 | समुद्र पार लौटना और मधुवन | नियोजित |
| 14 | श्रीराम को सीता माता का संदेश, हनुमान जी की भक्ति | नियोजित |
| 15 | लंका की तैयारी, विभीषण का परामर्श और शरणागति | नियोजित |
| 16 | श्रीराम और समुद्र का प्रसंग, सेतु का संकेत | नियोजित |

भाग 01 के रेंडर और समीक्षा के बाद अगले भाग का JSON बनाया जाए। पुरानी रिलीज़ और horror-channel शाखा को अपरिवर्तित रखना है।

भाग 02 में `settings.voiceEngine: "mithi"` का चयन है, जिससे push workflow केवल इस कहानी में Mithi उपयोग करेगा। दूसरे भागों पर Indic-TTS default सुरक्षित है। इस भाग में leap/flight motion का सीमित दृश्य परीक्षण भी है। यह भावार्थ वीडियो है; मैनाक का मानवीय रूप प्रतीकात्मक है।

V4.3.4: Part 03 reuses the reviewed golden-sky 9:16 AI background from the independent draft/import workflow; existing samudra/aakash illustrations are used for ocean/flight. Two drafts were withheld at visual review (signature-like mark; unwanted figure). Surasa's human-like divine figure and size transform are symbolic; no new skeletal mouth rig. The Awadhi verse is displayed and explained in Hindi rather than spoken verbatim.

V4.3.4 Part 01 remastered: separate `stories/sundarkand-part-01-remastered.json`, preserving the original narration, verses, ten-scene 120-second storyboard and original release. All scenes use four explicitly reviewed portrait AI backgrounds (coast, cliffs, forest and existing golden sky); Mithi Tiny Satvik opt-in and original pacing. Part 04 remains planned.
