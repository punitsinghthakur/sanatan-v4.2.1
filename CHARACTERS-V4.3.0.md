# पात्रों की लाइब्रेरी

पशु-पक्षी कहानी के अपने पात्र हैं। जैसे `{"type":"single_character","background":"kailash","character":{"id":"nandi"}}`। संवाद के लिए `left` और `right` पर भी यही प्रारूप रखें। `custom/fauna.json` में हर ID के साथ नाम, आकृति, मुख्य रंग, दूसरा रंग और वैकल्पिक आवाज़ का लिंग है। मुख, पंख, पूँछ या शरीर की हल्की गति प्रजाति पर निर्भर है। चलने, दौड़ने या उड़ने के अलग एक्शन इस संस्करण में शामिल नहीं हैं।

`custom/legends.json` में पौराणिक पात्रों की वेशभूषा और आयुध हैं। `companion` से चुने हुए पात्रों के साथ एक छोटा जीव दिखता है। किसी विशेष कथा की परंपरा के अनुसार नाम और रूप की समीक्षा करें। ये शैलीबद्ध प्रतीकात्मक चित्र हैं। एक ही आकृति परिवार में रंग, आभूषण और विवरण साझा हो सकते हैं।

- दशावतार के लिए matsya, kurma, varaha, narasimha, vamana, parshuram, ram, krishna, buddha, kalki। अलग परंपरा में balram भी उपलब्ध है।
- नवग्रह के लिए surya, chandra, mangal, budh, brihaspati, shukra, shani, rahu, ketu।
- दशमहाविद्या के लिए kali, tara, tripura_sundari, bhuvaneshwari, tripura_bhairavi, chhinnamasta, dhumavati, baglamukhi, matangi, kamala।
- पुरी के लिए jagannath, balarama_puri और subhadra_puri। महाभारत के लिए balram और subhadra।
- खाटू श्याम के लिए khatu_shyam और योद्धा रूप के लिए barbarik।

सभी चित्र देखने के लिए Remotion Studio में CharacterGallery का page शून्य से शुरू होता है। सभी PNG और नामों की सूची बनाने के लिए प्रोजेक्ट की जड़ में `node pipeline/character-gallery.mjs` चलाएँ। Gallery की PNG गिनती 1 से शुरू होती है। नया नमूना `stories/character-showcase.json` है। पुरानी कहानी की IDs और Indic-TTS डिफ़ॉल्ट बने हुए हैं।
