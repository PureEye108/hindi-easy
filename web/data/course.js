// Track 2: everyday Hindi. Grammar order follows van Olphen's First-Year Hindi Course and Ranjan's Basic Hindi;
// all dialogues and explanations are written for this site.
// dialogue: "speaker|हिंदी|English"   vocab: "हिंदी|English|Tiếng Việt"   ex: "हिंदी|English"
window.HP = window.HP || {};
HP.course = [
  {
    id: "c01", title: "Greetings and names", can: "greet someone, ask how they are, and exchange names",
    dialogue: ["राज|नमस्ते!|Hello!", "मीना|नमस्ते! आप कैसे हैं?|Hello! How are you?", "राज|मैं ठीक हूँ, धन्यवाद। और आप?|I am fine, thank you. And you?", "मीना|मैं भी ठीक हूँ। आपका नाम क्या है?|I am fine too. What is your name?", "राज|मेरा नाम राज है। और आपका?|My name is Raj. And yours?", "मीना|मेरा नाम मीना है। आपसे मिलकर ख़ुशी हुई।|My name is Meena. Pleased to meet you."],
    vocab: ["नमस्ते|hello; goodbye|xin chào; tạm biệt", "आप|you (polite)|anh/chị/ông/bà", "मैं|I|tôi", "कैसे|how (कैसी when asking a woman)|thế nào", "ठीक|fine, okay|ổn, khỏe", "धन्यवाद|thank you (formal)|cảm ơn (trang trọng)", "शुक्रिया|thanks (everyday)|cảm ơn (thường ngày)", "भी|also, too|cũng", "नाम|name|tên", "क्या|what|gì", "मेरा|my|của tôi", "आपका|your (polite)|của anh/chị", "फिर मिलेंगे|see you again|hẹn gặp lại", "जी हाँ|yes (polite)|dạ vâng", "जी नहीं|no (polite)|dạ không"],
    grammar: [
      { h: "The verb comes last", p: "Hindi puts the verb at the end of the sentence. English says <i>My name is Raj</i>; Hindi says <i>My name Raj is</i>.", ex: ["मेरा नाम राज है।|My name is Raj.", "मैं ठीक हूँ।|I am fine."] },
      { h: "Three forms of “am, is, are”", p: "<b>हूँ</b> goes with मैं (I). <b>है</b> goes with one thing or person. <b>हैं</b> goes with आप and with more than one.", ex: ["मैं राज हूँ।|I am Raj.", "यह मीना है।|This is Meena.", "आप कैसे हैं?|How are you?"] },
      { h: "कैसे or कैसी", p: "The word agrees with the person you ask: <b>कैसे</b> for a man, <b>कैसी</b> for a woman.", ex: ["आप कैसी हैं?|How are you? (to a woman)"] },
    ],
    quiz: [
      { q: "You ask a woman how she is. Which is right?", o: ["आप कैसी हैं?", "आप कैसे हैं?", "आप कैसा है?"], a: 0, why: "कैसी agrees with a woman, and आप always takes हैं." },
      { q: "मैं ठीक ___।", o: ["हूँ", "है", "हैं"], a: 0, why: "मैं always takes हूँ." },
      { q: "Where does the Hindi verb go?", o: ["At the end of the sentence", "After the subject", "At the start"], a: 0, why: "मेरा नाम राज है: the verb है is last." },
    ],
  },
  {
    id: "c02", title: "Who is this? Pronouns and “to be”", can: "say who people are and ask yes-or-no questions",
    dialogue: ["अनु|यह कौन है?|Who is this?", "रवि|यह मेरा दोस्त अमित है।|This is my friend Amit.", "अनु|क्या वह विद्यार्थी है?|Is he a student?", "रवि|जी नहीं, वह डॉक्टर है।|No, he is a doctor.", "अनु|और वे लोग कौन हैं?|And who are those people?", "रवि|वे मेरे माता-पिता हैं।|They are my parents."],
    vocab: ["कौन|who|ai", "यह|this; he, she, it (near)|này; người này", "वह|that; he, she, it (far)|kia; người kia", "ये|these; they (near)|những … này", "वे|those; they|những … kia; họ", "हम|we|chúng tôi", "तुम|you (friendly)|bạn, em (thân)", "तू|you (intimate; also used to God)|mày, con (rất thân; cũng dùng với Thượng đế)", "दोस्त|friend|bạn", "विद्यार्थी|student (m)|học sinh, sinh viên", "अध्यापक|teacher (m; a woman: अध्यापिका)|giáo viên", "डॉक्टर|doctor|bác sĩ", "लोग|people|mọi người", "माता-पिता|parents|cha mẹ"],
    grammar: [
      { h: "The full set", p: "मैं <b>हूँ</b> · तू <b>है</b> · तुम <b>हो</b> · आप <b>हैं</b> · यह / वह <b>है</b> · हम <b>हैं</b> · ये / वे <b>हैं</b>", ex: ["तुम कौन हो?|Who are you? (friendly)", "हम दोस्त हैं।|We are friends."] },
      { h: "यह and वह are not said as written", p: "यह is spelled yah but said <b>ye</b>. वह is spelled vah but said <b>vo</b>. Listen to the recordings and copy them, not the spelling.", ex: ["यह मेरा दोस्त है।|This is my friend.", "वह डॉक्टर है।|He is a doctor."] },
      { h: "Three words for “you”", p: "Like Vietnamese, Hindi chooses “you” by respect. <b>आप</b> for strangers, elders and anyone you respect. <b>तुम</b> for friends and people younger than you. <b>तू</b> for small children, very close friends, and God.", ex: ["आप कैसे हैं?|How are you? (polite)", "तुम कैसे हो?|How are you? (friendly)"] },
      { h: "Yes-or-no questions", p: "Put <b>क्या</b> at the start of a statement and it becomes a yes-or-no question. In speech, a rising voice alone is enough.", ex: ["वह डॉक्टर है।|He is a doctor.", "क्या वह डॉक्टर है?|Is he a doctor?"] },
      { h: "Respect makes one person plural", p: "One respected person takes plural words: वे and हैं, and मेरे instead of मेरा.", ex: ["वे मेरे पिता हैं।|He is my father."] },
    ],
    quiz: [
      { q: "तुम कौन ___?", o: ["हो", "है", "हूँ"], a: 0, why: "तुम takes हो." },
      { q: "Turn “वह अध्यापक है” into a question.", o: ["क्या वह अध्यापक है?", "वह क्या अध्यापक है?", "वह अध्यापक क्या?"], a: 0, why: "क्या at the start makes a yes-or-no question." },
      { q: "Which “you” for a shopkeeper you do not know?", o: ["आप", "तुम", "तू"], a: 0, why: "आप is the safe, polite choice." },
    ],
  },
  {
    id: "c03", title: "Things around you: gender, number, adjectives", can: "describe objects and make nouns plural",
    dialogue: ["सीमा|यह कमरा बड़ा है।|This room is big.", "अजय|हाँ, और खिड़की भी बड़ी है।|Yes, and the window is big too.", "सीमा|क्या ये किताबें नई हैं?|Are these books new?", "अजय|नहीं, ये पुरानी हैं। वे दो किताबें नई हैं।|No, these are old. Those two books are new.", "सीमा|और यह कुर्सी?|And this chair?", "अजय|कुर्सी छोटी है, लेकिन अच्छी है।|The chair is small, but it is good."],
    vocab: ["कमरा|room (m)|căn phòng", "खिड़की|window (f)|cửa sổ", "दरवाज़ा|door (m)|cửa ra vào", "किताब|book (f)|quyển sách", "कुर्सी|chair (f)|cái ghế", "मेज़|table (f)|cái bàn", "घर|house, home (m)|nhà", "बड़ा|big|lớn", "छोटा|small|nhỏ", "नया|new|mới", "पुराना|old (of things)|cũ", "अच्छा|good|tốt", "सुंदर|beautiful|đẹp", "लेकिन|but|nhưng"],
    grammar: [
      { h: "Every noun is masculine or feminine", p: "Most nouns ending in <b>-ā</b> are masculine (कमरा, लड़का) and most ending in <b>-ī</b> are feminine (खिड़की, लड़की). Others must be learned with the word. This course marks them (m) and (f).", ex: [] },
      { h: "Plurals", p: "Masculine -ā becomes <b>-e</b>: कमरा → कमरे. Other masculine nouns do not change: घर → घर. Feminine -ī becomes <b>-iyā̃</b>: खिड़की → खिड़कियाँ. Other feminine nouns add <b>-ẽ</b>: किताब → किताबें.", ex: ["दो कमरे|two rooms", "तीन किताबें|three books", "चार लड़कियाँ|four girls", "पाँच घर|five houses"] },
      { h: "Adjectives in -ā agree", p: "An adjective ending in -ā copies its noun: <b>-ā</b> masculine singular, <b>-e</b> masculine plural, <b>-ī</b> feminine. Adjectives with other endings never change.", ex: ["बड़ा कमरा|a big room", "बड़े कमरे|big rooms", "बड़ी खिड़की|a big window", "सुंदर घर, सुंदर किताब|a beautiful house, a beautiful book"] },
    ],
    quiz: [
      { q: "Plural of लड़का (boy):", o: ["लड़के", "लड़कियाँ", "लड़काएँ"], a: 0, why: "Masculine -ā becomes -e." },
      { q: "___ किताब (a new book)", o: ["नई", "नया", "नए"], a: 0, why: "किताब is feminine, so नया becomes नई." },
      { q: "Plural of मेज़ (table, feminine):", o: ["मेज़ें", "मेज़े", "मेज़ियाँ"], a: 0, why: "Feminine nouns not ending in -ī add -ẽ." },
    ],
  },
  {
    id: "c04", title: "Family and belonging: का, के, की", can: "talk about your family and say what belongs to whom",
    dialogue: ["अनु|आपके परिवार में कितने लोग हैं?|How many people are in your family?", "राज|पाँच लोग हैं: माता-पिता, एक भाई, एक बहन और मैं।|Five people: my parents, one brother, one sister and me.", "अनु|आपके भाई का नाम क्या है?|What is your brother's name?", "राज|मेरे भाई का नाम विजय है। वह मुझसे बड़ा है।|My brother's name is Vijay. He is older than me.", "अनु|और आपकी बहन?|And your sister?", "राज|मेरी बहन का नाम सीता है। वह सबसे छोटी है।|My sister's name is Sita. She is the youngest."],
    vocab: ["परिवार|family (m)|gia đình", "कितने|how many|bao nhiêu", "भाई|brother (m)|anh, em trai", "बहन|sister (f)|chị, em gái", "बेटा|son (m)|con trai", "बेटी|daughter (f)|con gái", "पति|husband (m)|chồng", "पत्नी|wife (f)|vợ", "का|of, 's (before a masculine noun)|của", "की|of, 's (before a feminine noun)|của (giống cái)", "के|of, 's (before plural or respected)|của (số nhiều)", "उसका|his, her|của anh/chị ấy", "हमारा|our|của chúng tôi", "तुम्हारा|your (friendly)|của bạn", "में|in|trong", "सबसे|most, of all|nhất"],
    grammar: [
      { h: "का works like 's", p: "The owner comes first, then का, then the thing: <b>राम का घर</b> is <i>Ram's house</i>.", ex: ["राम का भाई|Ram's brother", "सीता की किताब|Sita's book"] },
      { h: "का agrees with the thing, not the owner", p: "Use <b>का</b> before a masculine noun, <b>की</b> before a feminine noun, <b>के</b> before plural or respected ones. मेरा, आपका, उसका, हमारा change the same way.", ex: ["मेरा भाई, मेरी बहन, मेरे माता-पिता|my brother, my sister, my parents", "आपकी बेटी|your daughter"] },
      { h: "Comparing", p: "<b>X से बड़ा</b> means bigger or older than X. <b>सबसे बड़ा</b> means biggest or oldest.", ex: ["वह मुझसे बड़ा है।|He is older than me.", "यह घर सबसे सुंदर है।|This house is the most beautiful."] },
    ],
    quiz: [
      { q: "राम ___ बहन (Ram's sister)", o: ["की", "का", "के"], a: 0, why: "बहन is feminine, so की." },
      { q: "“My parents” is:", o: ["मेरे माता-पिता", "मेरा माता-पिता", "मेरी माता-पिता"], a: 0, why: "Plural and respected, so मेरे." },
      { q: "वह मुझसे छोटी है means:", o: ["She is younger than me.", "She is the youngest.", "I am younger than her."], a: 0, why: "मुझसे = than me." },
    ],
  },
  {
    id: "c05", title: "Asking questions: where, when, why, how many", can: "ask and answer the basic questions a traveller meets",
    dialogue: ["अमित|आप कहाँ से हैं?|Where are you from?", "लान|मैं वियतनाम से हूँ। और आप?|I am from Vietnam. And you?", "अमित|मैं दिल्ली से हूँ। आप भारत में क्यों हैं?|I am from Delhi. Why are you in India?", "लान|मैं यहाँ हिंदी की छात्रा हूँ।|I am a student of Hindi here.", "अमित|बहुत अच्छा! आपका होटल कहाँ है?|Very good! Where is your hotel?", "लान|स्टेशन के पास है।|It is near the station.", "अमित|आप कब तक यहाँ हैं?|Until when are you here?", "लान|शनिवार तक।|Until Saturday."],
    vocab: ["कहाँ|where|ở đâu", "कब|when|khi nào", "क्यों|why|tại sao", "कैसे|how|như thế nào", "कितना|how much|bao nhiêu", "कौन-सा|which|cái nào", "से|from; with; than|từ; bằng; hơn", "यहाँ|here|ở đây", "वहाँ|there|ở đó", "के पास|near; in the possession of|gần; có", "तक|until, up to|đến, cho tới", "भारत|India (m)|Ấn Độ", "वियतनाम|Vietnam (m)|Việt Nam", "छात्रा|student, female (male: छात्र)|nữ sinh viên", "शनिवार|Saturday (m)|thứ Bảy", "बहुत|very; a lot|rất; nhiều"],
    grammar: [
      { h: "The question word sits where the answer will sit", p: "Hindi does not move the question word to the front. It stays just before the verb, where the answer goes.", ex: ["आपका होटल कहाँ है?|Where is your hotel?", "मेरा होटल स्टेशन के पास है।|My hotel is near the station."] },
      { h: "Words like “in” and “from” come after", p: "English has prepositions before the noun. Hindi has postpositions after it: <b>वियतनाम से</b> (from Vietnam), <b>भारत में</b> (in India), <b>शनिवार तक</b> (until Saturday).", ex: ["दिल्ली से|from Delhi", "घर में|in the house"] },
    ],
    quiz: [
      { q: "“Where are you from?”", o: ["आप कहाँ से हैं?", "कहाँ आप से हैं?", "आप से कहाँ हैं?"], a: 0, why: "कहाँ से stays together, right before the verb." },
      { q: "“in India”", o: ["भारत में", "में भारत", "भारत से"], a: 0, why: "The postposition follows the noun." },
      { q: "कब means:", o: ["when", "why", "where"], a: 0, why: "कब = when, क्यों = why, कहाँ = where." },
    ],
  },
  {
    id: "c06", title: "In, on, to, for: postpositions change the noun", can: "say where things are and who things are for",
    dialogue: ["सीमा|चाबी कहाँ है?|Where is the key?", "अजय|मेज़ पर है।|It is on the table.", "सीमा|मेज़ पर नहीं है।|It is not on the table.", "अजय|तो कमरे में देखो, बड़े बैग में।|Then look in the room, in the big bag.", "सीमा|हाँ, मिल गई! यह चाय किसके लिए है?|Yes, found it! Who is this tea for?", "अजय|आपके लिए। मेरे साथ बैठिए।|For you. Sit with me."],
    vocab: ["चाबी|key (f)|chìa khóa", "पर|on; at|trên; ở", "को|to (marks the receiver or a specific object)|cho; (đánh dấu tân ngữ)", "के लिए|for|cho, để", "के साथ|with|cùng với", "तो|then, so|thì, vậy", "देखना|to look, to see|nhìn, xem", "बैठना|to sit|ngồi", "बैग|bag (m)|cái túi", "अंदर|inside|bên trong", "बाहर|outside|bên ngoài", "ऊपर|above, up|trên, lên", "नीचे|below, down|dưới, xuống", "मिलना|to be found; to meet; to get|tìm thấy; gặp; nhận được"],
    grammar: [
      { h: "A postposition bends the noun before it", p: "Before any postposition, masculine <b>-ā</b> becomes <b>-e</b>, and so does its adjective: कमरा → <b>कमरे में</b>, बड़ा बैग → <b>बड़े बैग में</b>. Other singular nouns do not change.", ex: ["लड़का → लड़के को|to the boy", "मेज़ → मेज़ पर|on the table"] },
      { h: "Plural before a postposition", p: "Every plural noun ends in <b>-õ</b> before a postposition.", ex: ["कमरों में|in the rooms", "लड़कियों को|to the girls", "घरों में|in the houses"] },
      { h: "Pronouns bend too", p: "मैं → <b>मुझ</b> · तुम → <b>तुम</b> · यह → <b>इस</b> · वह → <b>उस</b> · ये → <b>इन</b> · वे → <b>उन</b> · कौन → <b>किस</b>. With को there are short forms: मुझे, तुम्हें, इसे, उसे, हमें, इन्हें, उन्हें. With के लिए and के साथ use मेरे, आपके, उसके.", ex: ["मुझे दीजिए।|Give it to me.", "उस कमरे में|in that room", "मेरे साथ|with me"] },
    ],
    quiz: [
      { q: "“in the room” (कमरा)", o: ["कमरे में", "कमरा में", "कमरों में"], a: 0, why: "Masculine -ā becomes -e before a postposition." },
      { q: "“to the boys” (लड़का)", o: ["लड़कों को", "लड़के को", "लड़का को"], a: 0, why: "Plural before a postposition ends in -õ." },
      { q: "“with me”", o: ["मेरे साथ", "मैं साथ", "मुझ साथ"], a: 0, why: "के साथ takes the मेरे form." },
    ],
  },
  {
    id: "c07", title: "At the fruit stall: numbers, prices, चाहिए", can: "count to ten, ask a price, bargain and say what you want",
    dialogue: ["ग्राहक|भैया, ये आम कैसे दिए?|Brother, how much are these mangoes?", "फलवाला|सौ रुपये किलो, साहब। बहुत मीठे हैं।|A hundred rupees a kilo, sir. They are very sweet.", "ग्राहक|बहुत महँगे हैं! अस्सी में दीजिए।|They are very expensive! Give them for eighty.", "फलवाला|ठीक है, नब्बे दे दीजिए। कितने चाहिए?|All right, give ninety. How many do you want?", "ग्राहक|दो किलो दीजिए। और केले?|Give me two kilos. And the bananas?", "फलवाला|केले चालीस रुपये दर्जन।|Bananas are forty rupees a dozen.", "ग्राहक|एक दर्जन भी दे दीजिए। कुल कितना हुआ?|Give me a dozen too. How much is it in all?", "फलवाला|दो सौ बीस रुपये।|Two hundred and twenty rupees."],
    vocab: ["एक|one|một", "दो|two|hai", "तीन|three|ba", "चार|four|bốn", "पाँच|five|năm", "छह|six|sáu", "सात|seven|bảy", "आठ|eight|tám", "नौ|nine|chín", "दस|ten|mười", "बीस|twenty|hai mươi", "चालीस|forty|bốn mươi", "अस्सी|eighty|tám mươi", "नब्बे|ninety|chín mươi", "सौ|hundred|một trăm", "रुपया|rupee (m; plural रुपये)|rupee", "मीठा|sweet|ngọt", "महँगा|expensive|đắt", "सस्ता|cheap|rẻ", "चाहिए|is wanted, is needed|cần, muốn", "दीजिए|please give|xin đưa cho", "आम|mango (m)|quả xoài", "केला|banana (m)|quả chuối", "कुल|total|tổng cộng", "भैया|brother (friendly way to call a man)|anh ơi"],
    grammar: [
      { h: "मुझे … चाहिए", p: "To say you want or need something, the person takes को and the thing is the subject: <b>मुझे दो किलो आम चाहिए</b>, literally <i>to me two kilos of mangoes are wanted</i>.", ex: ["आपको क्या चाहिए?|What do you want?", "मुझे पानी चाहिए।|I need water.", "हमें एक कमरा चाहिए।|We need a room."] },
      { h: "Asking the price", p: "Three everyday ways: <b>यह कितने का है?</b> (how much is this?), <b>इसका दाम क्या है?</b> (what is its price?) and, at a market stall, <b>ये कैसे दिए?</b>", ex: ["यह किताब कितने की है?|How much is this book?"] },
    ],
    quiz: [
      { q: "“I need water.”", o: ["मुझे पानी चाहिए।", "मैं पानी चाहिए।", "मेरा पानी चाहिए।"], a: 0, why: "The person takes को: मुझे." },
      { q: "सात + तीन =", o: ["दस", "नौ", "आठ"], a: 0, why: "7 + 3 = 10 = दस." },
      { q: "महँगा is the opposite of:", o: ["सस्ता", "मीठा", "बड़ा"], a: 0, why: "महँगा expensive, सस्ता cheap." },
    ],
  },
  {
    id: "c08", title: "Requests and directions", can: "ask the way, give instructions politely and ask people to slow down",
    dialogue: ["लान|सुनिए, स्टेशन कहाँ है?|Excuse me, where is the station?", "आदमी|सीधे जाइए, फिर बाएँ मुड़िए।|Go straight, then turn left.", "लान|क्या यह दूर है?|Is it far?", "आदमी|नहीं, पास है। पाँच मिनट पैदल।|No, it is near. Five minutes on foot.", "लान|ज़रा धीरे बोलिए, मेरी हिंदी कमज़ोर है।|Please speak slowly; my Hindi is weak.", "आदमी|कोई बात नहीं। चलिए, मैं दिखाता हूँ।|No problem. Come, I will show you."],
    vocab: ["सुनिए|excuse me (literally: please listen)|xin lỗi, cho hỏi", "सीधे|straight|thẳng", "बाएँ|left|bên trái", "दाएँ|right|bên phải", "मुड़ना|to turn|rẽ", "पास|near|gần", "दूर|far|xa", "पैदल|on foot|đi bộ", "ज़रा|a little; please (softens a request)|một chút; làm ơn", "धीरे|slowly|chậm", "बोलना|to speak|nói", "कमज़ोर|weak|yếu", "कोई बात नहीं|no problem; never mind|không sao", "चलना|to walk, to go, to move|đi", "दिखाना|to show|chỉ cho xem", "रुकना|to stop|dừng lại", "मत|do not|đừng", "फिर से|again|lại lần nữa"],
    grammar: [
      { h: "Three levels of command", p: "Take the verb without ना. For <b>तू</b> use it bare: जा. For <b>तुम</b> add <b>-ओ</b>: जाओ. For <b>आप</b> add <b>-इए</b>: जाइए.", ex: ["बैठ · बैठो · बैठिए|sit (three levels)", "सुनो!|Listen! (friendly)", "आइए, बैठिए।|Please come, please sit."] },
      { h: "Four irregular polite forms", p: "करना → <b>कीजिए</b> · देना → <b>दीजिए</b> · लेना → <b>लीजिए</b> · पीना → <b>पीजिए</b>. The तुम forms are करो, दो, लो, पियो.", ex: ["चाय पीजिए।|Please have some tea.", "यह लीजिए।|Please take this."] },
      { h: "Do not", p: "Put <b>मत</b> before the verb.", ex: ["वहाँ मत जाओ।|Do not go there.", "चिंता मत कीजिए।|Please do not worry."] },
    ],
    quiz: [
      { q: "Polite “please give”:", o: ["दीजिए", "देइए", "दो"], a: 0, why: "देना is irregular: दीजिए." },
      { q: "“Do not go.” (friendly)", o: ["मत जाओ।", "नहीं जाओ।", "जाओ मत नहीं।"], a: 0, why: "Commands use मत." },
      { q: "बाएँ मुड़िए means:", o: ["Turn left.", "Turn right.", "Go straight."], a: 0, why: "बाएँ = left, दाएँ = right." },
    ],
  },
  {
    id: "c09", title: "Likes, wants and knowing", can: "say what you like, what you know and what you understand",
    dialogue: ["अमित|आपको भारतीय खाना पसंद है?|Do you like Indian food?", "लान|जी हाँ, बहुत पसंद है। लेकिन मुझे ज़्यादा मिर्च पसंद नहीं।|Yes, very much. But I do not like too much chilli.", "अमित|आपको चाय चाहिए या कॉफ़ी?|Do you want tea or coffee?", "लान|चाय, बिना चीनी के।|Tea, without sugar.", "अमित|आपको हिंदी आती है?|Do you know Hindi?", "लान|थोड़ी-थोड़ी आती है। मुझे सब कुछ समझ नहीं आता।|A little. I do not understand everything."],
    vocab: ["पसंद|liking; liked|thích", "मालूम|known|biết", "खाना|food (m)|thức ăn", "भारतीय|Indian|thuộc Ấn Độ", "मिर्च|chilli (f)|ớt", "या|or|hay, hoặc", "बिना|without|không có", "चीनी|sugar (f)|đường", "थोड़ा|a little|một chút", "सब कुछ|everything|mọi thứ", "समझ|understanding (f)|sự hiểu", "आना|to come; (of a skill) to be known|đến; biết (kỹ năng)", "भूख|hunger (f)|cơn đói", "प्यास|thirst (f)|cơn khát", "लगना|to be felt; to seem; to strike|cảm thấy; có vẻ"],
    grammar: [
      { h: "The experiencer takes को", p: "For liking, knowing, feeling and needing, Hindi makes the thing the subject and gives the person को. <b>मुझे चाय पसंद है</b> is literally <i>to me tea is pleasing</i>. The verb agrees with the thing.", ex: ["मुझे यह शहर पसंद है।|I like this city.", "मुझे मालूम नहीं।|I do not know.", "उसे हिंदी आती है।|He knows Hindi."] },
      { h: "Feelings arrive with लगना", p: "Hunger, thirst, cold and fear “strike” you.", ex: ["मुझे भूख लगी है।|I am hungry.", "मुझे ठंड लग रही है।|I am feeling cold.", "यह मुझे अच्छा लगता है।|I like this. (It seems good to me.)"] },
    ],
    quiz: [
      { q: "“I like tea.”", o: ["मुझे चाय पसंद है।", "मैं चाय पसंद हूँ।", "मेरा चाय पसंद है।"], a: 0, why: "The person takes को: मुझे." },
      { q: "“I do not know.”", o: ["मुझे मालूम नहीं।", "मैं मालूम नहीं हूँ।", "मुझे पसंद नहीं।"], a: 0, why: "मालूम = known." },
      { q: "मुझे भूख लगी है means:", o: ["I am hungry.", "I am thirsty.", "I like food."], a: 0, why: "भूख = hunger." },
    ],
  },
  {
    id: "c10", title: "Daily routine: what you usually do", can: "describe habits and regular actions in the present",
    dialogue: ["अनु|आप सुबह कितने बजे उठते हैं?|What time do you get up in the morning?", "राज|मैं रोज़ छह बजे उठता हूँ और ध्यान करता हूँ।|I get up at six every day and meditate.", "अनु|आप क्या काम करते हैं?|What work do you do?", "राज|मैं इंजीनियर हूँ। मैं घर से काम करता हूँ।|I am an engineer. I work from home.", "अनु|और शाम को?|And in the evening?", "राज|शाम को मैं हिंदी पढ़ता हूँ। मेरी पत्नी खाना बनाती है, और हम साथ खाते हैं।|In the evening I study Hindi. My wife cooks, and we eat together."],
    vocab: ["सुबह|morning (f)|buổi sáng", "शाम|evening (f)|buổi tối", "रात|night (f)|đêm", "रोज़|every day|hằng ngày", "बजे|o'clock|giờ", "उठना|to get up|thức dậy", "सोना|to sleep|ngủ", "ध्यान करना|to meditate|thiền", "काम करना|to work|làm việc", "पढ़ना|to read, to study|đọc, học", "लिखना|to write|viết", "बनाना|to make|làm, nấu", "खाना|to eat|ăn", "पीना|to drink|uống", "रहना|to live, to stay|sống, ở", "साथ|together|cùng nhau", "कभी-कभी|sometimes|thỉnh thoảng", "हमेशा|always|luôn luôn"],
    grammar: [
      { h: "Verb stem + ता, ते or ती + “to be”", p: "Remove ना and add <b>-ता</b> (one male), <b>-ते</b> (several, or respected), <b>-ती</b> (female), then हूँ, है or हैं. The ending agrees with the person doing the action.", ex: ["मैं जाता हूँ।|I go. (man speaking)", "मैं जाती हूँ।|I go. (woman speaking)", "वह हिंदी बोलता है।|He speaks Hindi.", "हम चाय पीते हैं।|We drink tea.", "आप कहाँ रहती हैं?|Where do you live? (to a woman)"] },
      { h: "Saying no", p: "Put <b>नहीं</b> before the verb. The हूँ, है, हैं is then usually dropped.", ex: ["मैं मांस नहीं खाता।|I do not eat meat."] },
    ],
    quiz: [
      { q: "A woman says “I read”:", o: ["मैं पढ़ती हूँ।", "मैं पढ़ता हूँ।", "मैं पढ़ते हैं।"], a: 0, why: "Feminine ending -ती with हूँ." },
      { q: "हम चाय ___ हैं।", o: ["पीते", "पीता", "पीती"], a: 0, why: "हम is plural: -ते." },
      { q: "“He does not eat meat.”", o: ["वह मांस नहीं खाता।", "वह नहीं मांस खाता है।", "वह मांस मत खाता।"], a: 0, why: "नहीं goes right before the verb; है may be dropped." },
    ],
  },
  {
    id: "c11", title: "Right now: actions in progress", can: "say what is happening at this moment",
    dialogue: ["पत्नी|हैलो, क्या कर रहे हो?|Hello, what are you doing?", "पति|मैं खाना बना रहा हूँ। तुम कहाँ हो?|I am cooking. Where are you?", "पत्नी|मैं बस में हूँ, घर आ रही हूँ। बच्चे क्या कर रहे हैं?|I am on the bus, coming home. What are the children doing?", "पति|बेटा पढ़ रहा है और बेटी सो रही है।|Our son is studying and our daughter is sleeping.", "पत्नी|ठीक है, मैं दस मिनट में पहुँच रही हूँ।|All right, I am arriving in ten minutes."],
    vocab: ["अभी|right now|ngay bây giờ", "खेलना|to play|chơi", "पहुँचना|to arrive|đến nơi", "इंतज़ार करना|to wait|chờ", "बारिश|rain (f)|mưa", "होना|to be; to happen|là; xảy ra", "बच्चा|child (m)|đứa trẻ", "मिनट|minute (m)|phút", "बात करना|to talk|nói chuyện", "सीखना|to learn|học", "सोचना|to think|nghĩ", "आजकल|these days|dạo này"],
    grammar: [
      { h: "Verb stem + रहा, रहे or रही + “to be”", p: "For something happening now: the stem, then <b>रहा</b> (one male), <b>रहे</b> (several or respected), <b>रही</b> (female), then हूँ, है, हो or हैं.", ex: ["मैं हिंदी सीख रहा हूँ।|I am learning Hindi. (man)", "वह सो रही है।|She is sleeping.", "बारिश हो रही है।|It is raining.", "आप क्या कर रहे हैं?|What are you doing?"] },
      { h: "Habit or right now?", p: "<b>मैं चाय पीता हूँ</b> is a habit: I drink tea. <b>मैं चाय पी रहा हूँ</b> is this moment: I am drinking tea.", ex: [] },
    ],
    quiz: [
      { q: "“She is sleeping.”", o: ["वह सो रही है।", "वह सोती है।", "वह सो रहा है।"], a: 0, why: "Now + feminine: सो रही है." },
      { q: "मैं चाय पीता हूँ means:", o: ["I drink tea (as a habit).", "I am drinking tea now.", "I drank tea."], a: 0, why: "-ता हूँ is the habit form." },
      { q: "बच्चे खेल ___ हैं।", o: ["रहे", "रहा", "रही"], a: 0, why: "बच्चे is masculine plural." },
    ],
  },
  {
    id: "c12", title: "Time, days and bigger numbers", can: "tell the time, name the days and understand prices up to a hundred",
    dialogue: ["अनु|आज कौन-सा दिन है?|What day is it today?", "रवि|आज बुधवार है।|Today is Wednesday.", "अनु|कितने बजे हैं?|What time is it?", "रवि|साढ़े तीन बजे हैं।|It is half past three.", "अनु|हिंदी की कक्षा कब है?|When is the Hindi class?", "रवि|कल सुबह सवा नौ बजे।|Tomorrow morning at a quarter past nine.", "अनु|और छुट्टी कब है?|And when is the day off?", "रवि|रविवार को।|On Sunday."],
    vocab: ["सोमवार|Monday|thứ Hai", "मंगलवार|Tuesday|thứ Ba", "बुधवार|Wednesday|thứ Tư", "गुरुवार|Thursday|thứ Năm", "शुक्रवार|Friday|thứ Sáu", "शनिवार|Saturday|thứ Bảy", "रविवार|Sunday|Chủ nhật", "आज|today|hôm nay", "कल|yesterday; tomorrow|hôm qua; ngày mai", "परसों|the day before yesterday; the day after tomorrow|hôm kia; ngày kia", "साढ़े|half past (from 3 onwards)|rưỡi", "सवा|a quarter past|… mười lăm", "पौने|a quarter to|kém mười lăm", "डेढ़|one and a half|một rưỡi", "ढाई|two and a half|hai rưỡi", "कक्षा|class (f)|lớp học", "छुट्टी|holiday, day off (f)|ngày nghỉ", "तीस|thirty|ba mươi", "पचास|fifty|năm mươi", "साठ|sixty|sáu mươi", "सत्तर|seventy|bảy mươi", "ग्यारह|eleven|mười một", "बारह|twelve|mười hai", "पंद्रह|fifteen|mười lăm"],
    grammar: [
      { h: "Telling the time", p: "<b>बजे</b> means o'clock. <b>साढ़े</b> adds a half, <b>सवा</b> adds a quarter, <b>पौने</b> takes a quarter away. 1:30 and 2:30 have their own words: <b>डेढ़ बजे</b>, <b>ढाई बजे</b>.", ex: ["पाँच बजे|at five o'clock", "साढ़े पाँच बजे|at half past five", "सवा पाँच बजे|at a quarter past five", "पौने पाँच बजे|at a quarter to five"] },
      { h: "On a day, at a time of day", p: "Days and parts of the day take <b>को</b>: रविवार को, शाम को, रात को. सुबह, आज and कल take nothing. All seven day names are masculine.", ex: ["मैं शनिवार को आऊँगा।|I will come on Saturday.", "कल सुबह|tomorrow morning"] },
      { h: "Numbers to a hundred", p: "Hindi numbers up to 100 are each a separate word, so learn the tens first: दस, बीस, तीस, चालीस, पचास, साठ, सत्तर, अस्सी, नब्बे, सौ. The rest come with practice.", ex: [] },
    ],
    quiz: [
      { q: "साढ़े सात बजे is:", o: ["7:30", "7:15", "6:45"], a: 0, why: "साढ़े = half past." },
      { q: "“On Sunday”:", o: ["रविवार को", "रविवार में", "रविवार पर"], a: 0, why: "Days take को." },
      { q: "पचास is:", o: ["50", "15", "60"], a: 0, why: "पचास = 50, पंद्रह = 15, साठ = 60." },
    ],
  },
  {
    id: "c13", title: "Having things", can: "say what you have: things, relatives, time and aches",
    dialogue: ["सीमा|क्या आपके पास समय है?|Do you have time?", "अजय|हाँ, मेरे पास आधा घंटा है।|Yes, I have half an hour.", "सीमा|आपके पास कलम है? मेरे पास नहीं है।|Do you have a pen? I do not have one.", "अजय|यह लीजिए।|Here, take this.", "सीमा|धन्यवाद। आपके कितने बच्चे हैं?|Thank you. How many children do you have?", "अजय|मेरे दो बच्चे हैं, एक बेटा और एक बेटी।|I have two children, a son and a daughter.", "सीमा|मुझे आज थोड़ा सिरदर्द है।|I have a slight headache today.", "अजय|तो आराम कीजिए।|Then please rest."],
    vocab: ["समय|time (m)|thời gian", "आधा|half|nửa", "घंटा|hour (m)|giờ, tiếng", "कलम|pen (f)|cây bút", "पैसा|money (m; usually plural पैसे)|tiền", "गाड़ी|car (f)|xe hơi", "सिरदर्द|headache (m)|đau đầu", "बुख़ार|fever (m)|sốt", "आराम करना|to rest|nghỉ ngơi", "सवाल|question (m)|câu hỏi", "जवाब|answer (m)|câu trả lời", "ज़रूरत|need (f)|nhu cầu"],
    grammar: [
      { h: "Hindi has no verb “to have”", p: "It uses “to be” in three patterns, depending on what you have.", ex: [] },
      { h: "Things you can hold or own: के पास", p: "<b>मेरे पास</b> X <b>है</b>, literally <i>near me X is</i>.", ex: ["मेरे पास गाड़ी है।|I have a car.", "उसके पास पैसे नहीं हैं।|He has no money."] },
      { h: "Relatives and body parts: मेरा, मेरे, मेरी", p: "", ex: ["मेरे दो भाई हैं।|I have two brothers.", "उसकी एक बहन है।|He has one sister."] },
      { h: "Feelings, illness, needs: को", p: "", ex: ["मुझे बुख़ार है।|I have a fever.", "आपको क्या तकलीफ़ है?|What is troubling you?"] },
    ],
    quiz: [
      { q: "“I have a car.”", o: ["मेरे पास गाड़ी है।", "मुझे गाड़ी है।", "मैं गाड़ी हूँ।"], a: 0, why: "An ownable thing uses के पास." },
      { q: "“I have two sisters.”", o: ["मेरी दो बहनें हैं।", "मेरे पास दो बहनें हैं।", "मुझे दो बहनें हैं।"], a: 0, why: "Relatives use मेरा, मेरे, मेरी." },
      { q: "“I have a fever.”", o: ["मुझे बुख़ार है।", "मेरे पास बुख़ार है।", "मेरा बुख़ार है।"], a: 0, why: "Illness uses को: मुझे." },
    ],
  },
  {
    id: "c14", title: "Want to, have to, should", can: "talk about wishes, duties and advice",
    dialogue: ["अनु|क्या तुम आज शाम को आना चाहते हो?|Do you want to come this evening?", "रवि|आना तो चाहता हूँ, लेकिन मुझे काम करना है।|I do want to come, but I have to work.", "अनु|तुम्हें थोड़ा आराम भी करना चाहिए।|You should rest a little too.", "रवि|हाँ, पर कल सुबह मुझे जल्दी उठना पड़ेगा।|Yes, but tomorrow morning I will have to get up early.", "अनु|क्यों?|Why?", "रवि|मुझे हवाई अड्डे जाना है।|I have to go to the airport."],
    vocab: ["चाहना|to want|muốn", "जल्दी|early; quickly|sớm; nhanh", "देर|lateness, delay (f)|sự trễ", "हवाई अड्डा|airport (m)|sân bay", "ज़रूरी|necessary|cần thiết", "पड़ना|to fall; to be forced to|rơi; buộc phải", "पर|but (short for लेकिन)|nhưng", "कोशिश करना|to try|cố gắng", "मदद करना|to help|giúp đỡ", "शुरू करना|to begin|bắt đầu", "ख़त्म करना|to finish|kết thúc"],
    grammar: [
      { h: "Want to: the ना form + चाहना", p: "", ex: ["मैं हिंदी सीखना चाहता हूँ।|I want to learn Hindi.", "आप क्या खाना चाहती हैं?|What do you want to eat? (to a woman)"] },
      { h: "Have to: को + the ना form + है", p: "A plan or duty you accept.", ex: ["मुझे जाना है।|I have to go.", "हमें काम करना है।|We have to work."] },
      { h: "Should: को + the ना form + चाहिए", p: "Advice, the right thing to do.", ex: ["आपको आराम करना चाहिए।|You should rest.", "हमें सच बोलना चाहिए।|We should speak the truth."] },
      { h: "Forced to: को + the ना form + पड़ना", p: "No choice.", ex: ["मुझे रोज़ बस से जाना पड़ता है।|I have to go by bus every day.", "उसे इंतज़ार करना पड़ा।|He had to wait."] },
      { h: "The ना form agrees with the object", p: "In these three patterns (है, चाहिए, पड़ना), the ending <b>-ना</b> copies the thing acted on: <b>-ना</b> masculine, <b>-ने</b> masculine plural, <b>-नी</b> feminine. With चाहना it never changes.", ex: ["मुझे चाय पीनी है।|I have to drink tea. (चाय is feminine)", "आपको किताबें पढ़नी चाहिए।|You should read books. (feminine plural)", "मुझे कई काम करने हैं।|I have several things to do. (masculine plural)", "मैं चाय पीना चाहता हूँ।|I want to drink tea. (no change)"] },
    ],
    quiz: [
      { q: "“I want to go.” (man)", o: ["मैं जाना चाहता हूँ।", "मुझे जाना चाहिए।", "मुझे जाना है।"], a: 0, why: "Wanting uses चाहना with मैं." },
      { q: "“You should rest.”", o: ["आपको आराम करना चाहिए।", "आप आराम करना चाहते हैं।", "आपको आराम करना पड़ा।"], a: 0, why: "Advice uses को … चाहिए." },
      { q: "मुझे किताब ___ है। (I have to read a book)", o: ["पढ़नी", "पढ़ना", "पढ़ने"], a: 0, why: "किताब is feminine, so पढ़ना becomes पढ़नी." },
      { q: "मुझे जाना है means:", o: ["I have to go.", "I want to go.", "I went."], a: 0, why: "को + ना form + है = have to." },
    ],
  },
  {
    id: "c15", title: "Was, were, used to", can: "talk about how things were and what you used to do",
    dialogue: ["अमित|आप कल कहाँ थे?|Where were you yesterday?", "राज|मैं घर पर था। मेरी तबीयत ठीक नहीं थी।|I was at home. I was not feeling well.", "अमित|अब कैसी है?|How is it now?", "राज|अब ठीक है।|It is fine now.", "अमित|बचपन में आप कहाँ रहते थे?|Where did you live as a child?", "राज|हम एक छोटे गाँव में रहते थे। वहाँ सब लोग एक-दूसरे को जानते थे।|We lived in a small village. Everyone there knew each other."],
    vocab: ["था|was (थे plural, थी feminine, थीं feminine plural)|đã là, đã ở", "तबीयत|health, how one feels (f)|sức khỏe", "अब|now|bây giờ", "बचपन|childhood (m)|thời thơ ấu", "गाँव|village (m)|làng", "जानना|to know|biết", "एक-दूसरे|each other|lẫn nhau", "पहले|before, earlier; first|trước đây; trước tiên", "तब|then, at that time|khi đó", "पिछला|last, previous|trước, vừa qua"],
    grammar: [
      { h: "था, थे, थी, थीं", p: "The past of “to be” agrees in gender and number, not in person: <b>था</b> one male, <b>थे</b> several or respected, <b>थी</b> one female, <b>थीं</b> several females.", ex: ["मैं घर पर था।|I was at home. (man)", "वह बीमार थी।|She was ill.", "हम दिल्ली में थे।|We were in Delhi."] },
      { h: "Used to: -ता + था", p: "Swap हूँ, है, हैं for था, थे, थी and a present habit becomes a past habit.", ex: ["मैं रोज़ खेलता था।|I used to play every day.", "वह यहाँ काम करती थी।|She used to work here."] },
      { h: "Was doing: रहा + था", p: "", ex: ["मैं सो रहा था।|I was sleeping."] },
    ],
    quiz: [
      { q: "“She was at home.”", o: ["वह घर पर थी।", "वह घर पर था।", "वह घर पर थे।"], a: 0, why: "One female: थी." },
      { q: "मैं वहाँ रहता था means:", o: ["I used to live there.", "I live there.", "I will live there."], a: 0, why: "-ता था = used to." },
      { q: "हम दिल्ली में ___।", o: ["थे", "था", "थी"], a: 0, why: "हम is plural: थे." },
    ],
  },
  {
    id: "c16", title: "What happened: the completed past and ने", can: "tell someone what you did yesterday",
    dialogue: ["अनु|आप कल कहाँ गए?|Where did you go yesterday?", "राज|मैं बाज़ार गया। मैंने कुछ फल ख़रीदे।|I went to the market. I bought some fruit.", "अनु|आपने खाना खाया?|Did you eat?", "राज|हाँ, मैंने होटल में खाना खाया और चाय पी।|Yes, I ate at a restaurant and drank tea.", "अनु|आपकी पत्नी भी गईं?|Did your wife go too?", "राज|नहीं, वे घर पर रहीं। उन्होंने एक किताब पढ़ी।|No, she stayed at home. She read a book."],
    vocab: ["गया|went (गए, गई, गईं)|đã đi", "ख़रीदना|to buy|mua", "बेचना|to sell|bán", "कुछ|some; something|một vài; cái gì đó", "बाज़ार|market (m)|chợ", "किया|did (from करना)|đã làm", "लिया|took (from लेना)|đã lấy", "दिया|gave (from देना)|đã cho", "पिया|drank (from पीना; feminine पी)|đã uống", "हुआ|happened, became (from होना)|đã xảy ra", "देखा|saw|đã thấy", "ने|marks the doer of a completed action|(đánh dấu chủ thể hành động đã xong)", "मैंने|I (with ने)|tôi (đã)", "उन्होंने|he, she (respect), they (with ने)|ông/bà ấy, họ (đã)"],
    grammar: [
      { h: "The completed form", p: "Remove ना and add <b>-ā</b>, <b>-e</b>, <b>-ī</b> or <b>-ī̃</b>: बोलना → बोला, बोले, बोली, बोलीं. After a vowel, a य appears: आना → आया, खाना → खाया. Six common verbs are irregular: जाना → <b>गया</b>, करना → <b>किया</b>, लेना → <b>लिया</b>, देना → <b>दिया</b>, पीना → <b>पिया</b>, होना → <b>हुआ</b>.", ex: [] },
      { h: "Verbs with no object agree with the doer", p: "Going, coming, sitting, staying, arriving.", ex: ["मैं गया।|I went. (man)", "वह आई।|She came.", "हम देर से पहुँचे।|We arrived late."] },
      { h: "Verbs with an object: the doer takes ने", p: "Then the verb agrees with the <b>object</b>, not the doer. This is the hardest rule in Hindi and the one that makes your speech sound right.", ex: ["मैंने चाय पी।|I drank tea. (चाय is feminine)", "मैंने खाना खाया।|I ate food. (खाना is masculine)", "उसने दो किताबें पढ़ीं।|He read two books. (feminine plural)", "सीता ने एक फल ख़रीदा।|Sita bought a fruit. (फल is masculine)"] },
      { h: "When the object has को, the verb stays in the basic form", p: "If ने marks the doer and <b>को</b> marks the object, the verb has nothing to agree with. It takes the plain masculine singular <b>-ā</b>, whoever is involved.", ex: ["सीता ने बच्ची को देखा।|Sita saw the little girl.", "मैंने आपकी बहन को बुलाया।|I called your sister."] },
      { h: "A few verbs never take ने", p: "<b>बोलना</b> (speak), <b>लाना</b> (bring) and <b>भूलना</b> (forget) can have an object, but the doer stays plain and the verb agrees with the doer.", ex: ["वह हिंदी में बोली।|She spoke in Hindi.", "राम किताब लाया।|Ram brought the book.", "मैं आपका नाम भूल गया।|I forgot your name. (man)"] },
      { h: "Pronouns with ने", p: "मैंने · तुमने · आपने · हमने · इसने · उसने · इन्होंने · उन्होंने · किसने", ex: ["किसने कहा?|Who said so?"] },
    ],
    quiz: [
      { q: "“I drank tea.” (चाय is feminine)", o: ["मैंने चाय पी।", "मैं चाय पिया।", "मैंने चाय पिया।"], a: 0, why: "ने on the doer; the verb agrees with चाय (feminine)." },
      { q: "“She went.”", o: ["वह गई।", "उसने गया।", "वह गया।"], a: 0, why: "जाना has no object, so no ने; feminine गई." },
      { q: "“Ram brought the book.”", o: ["राम किताब लाया।", "राम ने किताब लाई।", "राम ने किताब लाया।"], a: 0, why: "लाना never takes ने, so the verb agrees with राम." },
      { q: "राम ने दो किताबें ___।", o: ["पढ़ीं", "पढ़ा", "पढ़े"], a: 0, why: "The verb agrees with किताबें: feminine plural." },
    ],
  },
  {
    id: "c17", title: "Plans: the future", can: "say what you will do and ask others about their plans",
    dialogue: ["अमित|आप भारत कब जाएँगे?|When will you go to India?", "राज|मैं अगले महीने जाऊँगा।|I will go next month.", "अमित|वहाँ क्या करेंगे?|What will you do there?", "राज|पहले दिल्ली में कुछ दिन रहूँगा, फिर एक आश्रम में जाऊँगा।|First I will stay a few days in Delhi, then I will go to an ashram.", "अमित|आपकी पत्नी भी आएँगी?|Will your wife come too?", "राज|हाँ, वे भी आएँगी। हम साथ में ताजमहल देखेंगे।|Yes, she will come too. We will see the Taj Mahal together."],
    vocab: ["अगला|next|tới, sau", "महीना|month (m)|tháng", "हफ़्ता|week (m)|tuần", "साल|year (m)|năm", "आश्रम|ashram (m)|đạo tràng, ashram", "बाद में|later|sau này", "शायद|maybe|có lẽ", "ज़रूर|certainly|chắc chắn", "होगा|will be|sẽ là", "मिलना|to meet|gặp", "लौटना|to return|trở về", "यात्रा|journey (f)|chuyến đi"],
    grammar: [
      { h: "Stem + ending + गा, गे or गी", p: "मैं: <b>-ऊँगा</b> · तू, यह, वह: <b>-एगा</b> · तुम: <b>-ओगे</b> · हम, आप, ये, वे: <b>-एँगे</b>. A woman says <b>-गी</b> instead of -गा and -गे.", ex: ["मैं जाऊँगा। / मैं जाऊँगी।|I will go. (man / woman)", "वह आएगा।|He will come.", "तुम क्या करोगे?|What will you do?", "हम देखेंगे।|We will see."] },
      { h: "Three irregular verbs", p: "होना → होऊँगा (also हूँगा), होगा, होंगे · लेना → लूँगा, लेगा, लेंगे · देना → दूँगा, देगा, देंगे", ex: ["कल बारिश होगी।|It will rain tomorrow.", "मैं आपको फ़ोन दूँगा।|I will give you the phone."] },
    ],
    quiz: [
      { q: "A woman says “I will come”:", o: ["मैं आऊँगी।", "मैं आऊँगा।", "मैं आएगी।"], a: 0, why: "मैं takes -ऊँ; a woman adds -गी." },
      { q: "हम कल ___। (we will go)", o: ["जाएँगे", "जाएगा", "जाओगे"], a: 0, why: "हम takes -एँगे." },
      { q: "कल बारिश होगी means:", o: ["It will rain tomorrow.", "It rained yesterday.", "It is raining."], a: 0, why: "होगी is future, so कल is tomorrow." },
    ],
  },
  {
    id: "c18", title: "Can, already, shall we?", can: "say what you can do, what is already done, and make suggestions",
    dialogue: ["अमित|क्या आप हिंदी पढ़ सकते हैं?|Can you read Hindi?", "राज|हाँ, धीरे-धीरे पढ़ सकता हूँ, लेकिन जल्दी नहीं बोल सकता।|Yes, I can read slowly, but I cannot speak fast.", "मीना|क्या मैं अंदर आ सकती हूँ?|May I come in?", "अमित|हाँ हाँ, आइए। आपने खाना खाया?|Yes, yes, please come. Have you eaten?", "मीना|जी, मैं खा चुकी हूँ।|Yes, I have already eaten.", "अमित|तो चाय पिएँ?|Then shall we have tea?", "मीना|ज़रूर!|Certainly!"],
    vocab: ["सकना|to be able to|có thể", "चुकना|to have already done|đã … xong rồi", "धीरे-धीरे|slowly, little by little|từ từ", "अंदर|inside|bên trong", "ताकि|so that|để mà", "काश|if only|giá mà", "भगवान|God (m)|Thượng đế", "भला|good, welfare (m)|điều tốt lành", "चलें|shall we go; let us go|ta đi nhé"],
    grammar: [
      { h: "Can: stem + सकना", p: "The main verb stays as a bare stem. सकना takes all the endings.", ex: ["मैं तैर सकता हूँ।|I can swim.", "क्या आप मेरी मदद कर सकते हैं?|Can you help me?", "मैं कल नहीं आ सकूँगी।|I will not be able to come tomorrow. (woman)"] },
      { h: "Already: stem + चुकना", p: "", ex: ["वह जा चुका है।|He has already gone.", "मैं यह फ़िल्म देख चुकी हूँ।|I have already seen this film. (woman)"] },
      { h: "Shall we? May I? Let it be", p: "Take the future and drop गा, गे, गी. What is left expresses a wish, a suggestion or a possibility: मैं <b>जाऊँ</b> · तुम <b>जाओ</b> · वह <b>जाए</b> · हम, आप, वे <b>जाएँ</b>. Blessings and prayers use it all the time.", ex: ["चलें?|Shall we go?", "मैं क्या करूँ?|What should I do?", "भगवान आपका भला करे।|May God bless you.", "शायद वह कल आए।|Maybe he will come tomorrow."] },
    ],
    quiz: [
      { q: "“I can read Hindi.” (man)", o: ["मैं हिंदी पढ़ सकता हूँ।", "मैं हिंदी पढ़ना सकता हूँ।", "मुझे हिंदी पढ़ सकता है।"], a: 0, why: "Bare stem + सकना." },
      { q: "मैं खा चुका हूँ means:", o: ["I have already eaten.", "I can eat.", "I want to eat."], a: 0, why: "चुकना = already done." },
      { q: "“Shall we go?”", o: ["चलें?", "चलेंगे।", "चलते हैं।"], a: 0, why: "The future without गे makes a suggestion." },
    ],
  },
  {
    id: "c19", title: "Having done, and the little helper verbs", can: "link two actions, say “begin to” and “let”, and understand जाना, लेना and देना used as helpers",
    dialogue: ["सीमा|घर जाकर क्या करोगे?|What will you do after going home?", "अजय|हाथ-मुँह धोकर खाना खाऊँगा।|I will wash my hands and face and then eat.", "सीमा|मेरा एक काम कर दो।|Do one thing for me.", "अजय|बताओ।|Tell me.", "सीमा|यह चिट्ठी पढ़कर सुना दो।|Read this letter out to me.", "अजय|ठीक है। अरे, बारिश शुरू हो गई!|All right. Oh, the rain has started!", "सीमा|तो बैठ जाओ, चाय पी लो।|Then sit down and have some tea."],
    vocab: ["धोना|to wash|rửa", "हाथ|hand (m)|tay", "मुँह|mouth, face (m)|miệng, mặt", "चिट्ठी|letter (f)|lá thư", "बताना|to tell|nói cho biết", "सुनाना|to read or tell aloud|đọc, kể cho nghe", "शुरू होना|to begin|bắt đầu", "हो गया|became; is done|đã thành; xong rồi", "आ जाना|to come over, to arrive|đến nơi", "बैठ जाना|to sit down|ngồi xuống", "ले लेना|to take (for oneself)|lấy đi", "दे देना|to give away, hand over|đưa cho", "कर देना|to do (for someone)|làm giúp", "अरे|oh! hey!|ơ, này"],
    grammar: [
      { h: "Stem + कर = “having done”", p: "Two actions by the same person, one after the other: the first becomes stem + <b>कर</b>. In speech it is often <b>के</b>. करना itself becomes करके.", ex: ["घर जाकर फ़ोन करना।|Call after you get home.", "वह खाना खाकर सो गया।|He ate and went to sleep.", "हाथ धोकर आओ।|Wash your hands and come."] },
      { h: "Begin to, let: the -ने form", p: "The ना form changes to <b>-ने</b> before two very common helpers. With <b>लगना</b> it means <i>to begin to</i>. With <b>देना</b> it means <i>to let</i>.", ex: ["वह हँसने लगा।|He began to laugh.", "बारिश होने लगी।|It began to rain.", "मुझे जाने दीजिए।|Please let me go."] },
      { h: "Helper verbs add colour, not meaning", p: "After a bare stem, <b>जाना</b> shows a completed change, <b>लेना</b> shows the action is for yourself, and <b>देना</b> shows it is for someone else. The helper carries the endings and loses its own meaning.", ex: ["बैठ जाओ।|Sit down.", "वह आ गया।|He has arrived.", "यह दवा ले लो।|Take this medicine.", "दरवाज़ा बंद कर दो।|Close the door (for me).", "काम हो गया।|The work is done."] },
    ],
    quiz: [
      { q: "“He ate and went to sleep.”", o: ["वह खाना खाकर सो गया।", "वह खाना खाया सो गया।", "वह खाना खाना सो गया।"], a: 0, why: "First action: stem + कर." },
      { q: "दरवाज़ा बंद कर दो: the helper दो shows the action is:", o: ["for someone else", "for yourself", "not finished"], a: 0, why: "देना points the action away from the doer." },
      { q: "मुझे जाने दीजिए means:", o: ["Please let me go.", "I want to go.", "I have gone."], a: 0, why: "-ने + देना = to let." },
      { q: "काम हो गया means:", o: ["The work is done.", "The work will happen.", "Do the work."], a: 0, why: "हो गया = has become, is done." },
    ],
  },
];
