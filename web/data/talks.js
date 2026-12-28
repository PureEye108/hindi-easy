// Track 3: the Hindi of talks, bhajans and old poetry.
// The example sentences in t01-t03 are written for this site. t04 and t05 quote works that are long out of copyright.
window.HP = window.HP || {};
HP.talks = [
  {
    id: "t01", title: "Words of the inner life", can: "recognise the core Sanskrit-based words that fill spiritual talks",
    lineLabel: "Read and listen",
    dialogue: ["|आत्मा शांत है।|The Spirit is at peace.", "|ध्यान में मन शांत हो जाता है।|In meditation the mind becomes quiet.", "|सत्य एक है।|Truth is one.", "|प्रेम ही परमात्मा है।|Love itself is God.", "|माँ की कृपा से सब कुछ होता है।|Everything happens by the Mother's grace.", "|अपने हृदय में देखो।|Look into your own heart."],
    vocab: ["आत्मा|Spirit, the Self (f)|chân ngã, linh hồn", "परमात्मा|God, the supreme Spirit (m)|Thượng đế, Đại ngã", "ध्यान|meditation; attention (m)|thiền; sự chú tâm", "मन|mind (m)|tâm trí", "शांति|peace (f)|sự bình an", "शांत|peaceful, quiet|bình an, yên lặng", "सत्य|truth (m)|chân lý", "प्रेम|love (m)|tình thương", "कृपा|grace (f)|ân sủng", "हृदय|heart (m)|trái tim", "ज्ञान|knowledge (m)|tri thức, trí tuệ", "भक्ति|devotion (f)|lòng sùng kính", "आनंद|joy, bliss (m)|niềm an lạc", "शक्ति|power, energy (f)|năng lượng, quyền năng", "चित्त|mind, attention (m)|tâm trí, sự chú tâm", "गुरु|teacher, guru (m)|bậc thầy", "भगवान|God (m)|Thượng đế", "ही|only, itself (adds emphasis)|chính, chỉ", "अपना|one's own|của chính mình", "सहज|natural, spontaneous, born with you|tự nhiên, bẩm sinh"],
    grammar: [
      { h: "Sanskrit words keep Sanskrit spelling", p: "Talks on spiritual subjects use many words taken straight from Sanskrit. They are spelled the Sanskrit way, with joined letters, but said the Hindi way: the final a is silent. योग is <i>yog</i>, धर्म is <i>dharm</i>, ध्यान is <i>dhyān</i>.", ex: ["योग|yoga (said yog)", "राम|Rama (said rām)"] },
      { h: "Three small words that carry the feeling", p: "<b>ही</b> narrows: only this, this itself. <b>भी</b> adds: this too. <b>तो</b> sets something up as the topic: as for this. They come right after the word they colour.", ex: ["प्रेम ही सत्य है।|Love alone is truth.", "वह भी आएगा।|He too will come.", "मैं तो जाऊँगा।|As for me, I will go."] },
      { h: "अपना points back to the doer", p: "Use अपना, not मेरा or उसका, when the owner is the same person who does the action.", ex: ["मैं अपना काम करता हूँ।|I do my (own) work.", "अपने हृदय में देखो।|Look into your (own) heart."] },
    ],
    quiz: [
      { q: "योग is said:", o: ["yog", "yoga", "yogā"], a: 0, why: "Hindi drops the final a." },
      { q: "प्रेम ही सत्य है means:", o: ["Love alone is truth.", "Love is also truth.", "Is love truth?"], a: 0, why: "ही narrows to “only, itself”." },
      { q: "“She does her own work.”", o: ["वह अपना काम करती है।", "वह उसका काम करती है।", "वह मेरा काम करती है।"], a: 0, why: "Same owner and doer: अपना." },
    ],
  },
  {
    id: "t02", title: "How bhajans speak", can: "follow the way devotional songs address God and the old word forms they use",
    lineLabel: "Read and listen",
    dialogue: ["|हे माँ, मेरे घर आओ।|O Mother, come to my home.", "|तू ही मेरा सहारा है।|You alone are my support.", "|तेरे बिना मैं कुछ नहीं।|Without you I am nothing.", "|हमें शक्ति दो, माँ।|Give us strength, Mother.", "|सब पर कृपा करो।|Have grace on all.", "|तेरी जय हो!|Victory to you!"],
    vocab: ["हे|O! (calling)|ôi, hỡi", "जय|victory, glory, hail (f)|vinh quang, chiến thắng", "तेरा|your (intimate)|của Người, của con (rất thân)", "तुझे|to you (intimate)|cho Người", "बिना|without (old form: बिन)|không có", "सहारा|support (m)|chỗ dựa", "दया|mercy, compassion (f)|lòng từ bi", "चरण|feet (of the revered) (m)|bàn chân (bậc tôn kính)", "शरण|refuge, shelter (f)|nơi nương tựa", "भजन|devotional song (m)|bài hát sùng kính", "आरती|song of praise with lamps (f)|bài tán ca dâng đèn", "पूजा|worship (f)|lễ cúng, sự thờ phụng", "प्रणाम|respectful greeting (m)|lời chào kính", "दर्शन|sight of the divine or a revered person (m)|được chiêm bái", "जग|the world (m; also जगत)|thế gian", "सदा|always|mãi mãi", "मोहे|to me (old form of मुझे)|cho tôi (từ cổ)", "मोरा|my (old form of मेरा)|của tôi (từ cổ)", "नाहीं|not (old form of नहीं)|không (từ cổ)"],
    grammar: [
      { h: "God is addressed as तू", p: "In everyday life तू is for small children and the closest friends. In prayer and song it expresses closeness, not disrespect. So bhajans use तू, तेरा, तुझे and the bare command form.", ex: ["तू ही है।|You alone are.", "मुझे अपनी शरण में ले।|Take me into your refuge."] },
      { h: "Old and village forms", p: "Many bhajans come from older Hindi, Braj or Awadhi. A few changes cover most of what you will meet: <b>मोहे</b> = मुझे, <b>तोहे</b> = तुझे, <b>मोरा</b> = मेरा, <b>बिन</b> = बिना, <b>नाहीं</b> = नहीं, <b>कछु</b> = कुछ, and verbs ending in <b>-ए</b> or <b>-त</b> where modern Hindi has -ता है.", ex: ["तुम बिन|without you", "मोहे दर्शन दो।|Grant me your sight."] },
      { h: "Song bends word order", p: "For rhythm and rhyme, the verb can move and small words can drop. Find the verb and the doer first; the rest falls into place.", ex: ["आओ माँ मेरे घर|Come, Mother, to my home"] },
    ],
    quiz: [
      { q: "मोहे is an old form of:", o: ["मुझे", "मेरा", "मैं"], a: 0, why: "मोहे = मुझे, to me." },
      { q: "Why do bhajans say तू to God?", o: ["It shows closeness.", "It is rude on purpose.", "It is the plural form."], a: 0, why: "तू is the intimate form." },
      { q: "तेरे बिना means:", o: ["without you", "with you", "for you"], a: 0, why: "बिना = without." },
    ],
  },
  {
    id: "t03", title: "Following a talk", can: "catch the connecting words that hold a spoken talk together",
    lineLabel: "Read and listen",
    dialogue: ["|तो आज हम ध्यान के बारे में बात करेंगे।|So today we will talk about meditation.", "|देखिए, मन हमेशा भागता रहता है।|You see, the mind keeps running all the time.", "|इसलिए पहले शांत होकर बैठिए।|So first become quiet and sit.", "|जैसे पानी शांत होता है, वैसे ही मन भी शांत हो जाता है।|Just as water becomes still, so the mind too becomes still.", "|यानी कुछ करना नहीं है, बस देखना है।|That is, there is nothing to do; you only have to watch.", "|क्योंकि जो कुछ होता है, अपने आप होता है।|Because whatever happens, happens by itself."],
    vocab: ["तो|so, well then|vậy thì", "के बारे में|about|về", "देखिए|you see (literally: please look)|quý vị thấy đó", "हमेशा|always|luôn luôn", "भागना|to run|chạy", "इसलिए|therefore, so|vì vậy", "क्योंकि|because|bởi vì", "जैसे|just as, like|giống như", "वैसे|in that way, so|cũng như vậy", "यानी|that is, in other words|tức là", "मतलब|meaning; I mean (m)|nghĩa là", "बस|just, only; enough|chỉ; đủ rồi", "अपने आप|by itself|tự nó", "जो कुछ|whatever|bất cứ điều gì", "अगर|if|nếu", "मगर|but|nhưng", "समझे?|understood?|hiểu chưa?", "असल में|actually, in reality|thật ra"],
    grammar: [
      { h: "Keeps on: -ता + रहना", p: "The -ता form followed by रहना means the action goes on and on.", ex: ["मन भागता रहता है।|The mind keeps running.", "वह बोलती रही।|She kept on speaking."] },
      { h: "जो … वह: the Hindi relative sentence", p: "Hindi says the describing part first with <b>जो</b>, then picks it up again with <b>वह</b>. English: <i>the one who seeks, finds</i>. Hindi: <i>who seeks, he finds</i>.", ex: ["जो खोजता है, वह पाता है।|He who seeks, finds.", "जो कुछ होता है, अच्छे के लिए होता है।|Whatever happens, happens for the good."] },
      { h: "If … then", p: "<b>अगर</b> … <b>तो</b> …. The अगर is often left out; तो stays.", ex: ["अगर आप चाहें तो आइए।|Come if you wish.", "ध्यान करोगे तो शांति मिलेगी।|If you meditate, you will find peace."] },
    ],
    quiz: [
      { q: "इसलिए means:", o: ["therefore", "because", "but"], a: 0, why: "इसलिए = therefore, क्योंकि = because." },
      { q: "मन भागता रहता है means:", o: ["The mind keeps running.", "The mind ran once.", "The mind will stay."], a: 0, why: "-ता रहना = keeps on." },
      { q: "जो खोजता है, वह पाता है:", o: ["He who seeks, finds.", "He seeks what he finds.", "Seek and you lose."], a: 0, why: "जो … वह is the relative pattern." },
    ],
  },
  {
    id: "t04", title: "Kabir: three couplets", can: "read three famous couplets by the poet-saint Kabir (15th century) word by word",
    lineLabel: "Read slowly",
    dialogue: ["|ऐसी वाणी बोलिए, मन का आपा खोय।|Speak such words that the mind loses its ego.", "|औरन को शीतल करे, आपहु शीतल होय॥|They cool others, and you become cool yourself.", "|धीरे-धीरे रे मना, धीरे सब कुछ होय।|Slowly, slowly, O mind; everything happens slowly.", "|माली सींचे सौ घड़ा, ऋतु आए फल होय॥|The gardener may pour a hundred pots, but fruit comes only in its season.", "|बुरा जो देखन मैं चला, बुरा न मिलिया कोय।|I set out to look for the bad one and found none.", "|जो दिल खोजा आपना, मुझसे बुरा न कोय॥|When I searched my own heart, no one was worse than me."],
    vocab: ["वाणी|speech, words (f)|lời nói", "आपा|ego, sense of self (m)|cái tôi", "खोना|to lose|đánh mất", "शीतल|cool, soothing|mát dịu", "औरन|others (old form of औरों)|người khác (từ cổ)", "आपहु|oneself too (old form of आप भी)|chính mình cũng (từ cổ)", "होय|becomes, happens (old form of होता है)|trở thành (từ cổ)", "रे मना|O mind! (old form of हे मन)|hỡi tâm trí (từ cổ)", "माली|gardener (m)|người làm vườn", "सींचना|to water|tưới", "घड़ा|clay pot (m)|cái vò đất", "ऋतु|season (f)|mùa", "बुरा|bad|xấu", "देखन|to see (old form of देखने)|để xem (từ cổ)", "मिलिया|was found (old form of मिला)|đã tìm thấy (từ cổ)", "कोय|anyone (old form of कोई)|ai (từ cổ)", "दिल|heart (m)|trái tim", "खोजना|to search|tìm kiếm"],
    grammar: [
      { h: "What a doha is", p: "A <b>दोहा</b> is a two-line rhymed couplet. Each line pauses in the middle. Kabir's language is a mixed old Hindi that ordinary people could understand, which is why these lines are still quoted in daily speech and in talks.", ex: [] },
      { h: "Reading the old endings", p: "<b>-य</b> at the end of a verb (होय, खोय) is the modern होता है or हो, खोए. <b>-न</b> on a noun or verb (औरन, देखन) is the modern plural or the ने form: औरों, देखने. <b>-हु</b> means भी.", ex: ["सब कुछ होय = सब कुछ होता है|everything happens", "औरन को = औरों को|to others"] },
    ],
    quiz: [
      { q: "होय is the old form of:", o: ["होता है", "था", "होगा"], a: 0, why: "होय = होता है or हो." },
      { q: "In the gardener couplet, what brings the fruit?", o: ["The season", "A hundred pots of water", "The gardener's hurry"], a: 0, why: "ऋतु आए फल होय: when the season comes, fruit comes." },
      { q: "शीतल means:", o: ["cool, soothing", "sharp", "loud"], a: 0, why: "शीतल = cool." },
    ],
  },
  {
    id: "t05", title: "An aarti, word by word: ॐ जय जगदीश हरे", can: "read and understand the opening of the best-known Hindi aarti, written around 1870",
    lineLabel: "Read slowly",
    dialogue: ["|ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे।|Om, glory to you, Lord of the universe; Master, glory to you, Lord of the universe.", "|भक्त जनों के संकट, क्षण में दूर करे॥|You remove the troubles of your devotees in a moment.", "|जो ध्यावे फल पावे, दुःख बिनसे मन का।|Whoever meditates on you receives the fruit; the sorrow of the mind is destroyed.", "|सुख सम्पत्ति घर आवे, कष्ट मिटे तन का॥|Happiness and plenty come home; the suffering of the body is wiped away."],
    vocab: ["जगदीश|Lord of the universe (जगत world + ईश lord)|Chúa tể vũ trụ", "हरे|O Hari! (a name of God)|ôi Hari (danh hiệu Thượng đế)", "स्वामी|master, lord (m)|chủ, đấng tôn chủ", "भक्त|devotee (m)|tín đồ, người sùng kính", "जन|people (m)|người, dân", "संकट|trouble, danger (m)|hoạn nạn", "क्षण|moment (m)|khoảnh khắc", "दूर करना|to remove|xua tan", "ध्यावे|meditates on (old form of ध्यान करे)|quán tưởng (từ cổ)", "पावे|receives (old form of पाए)|nhận được (từ cổ)", "दुःख|sorrow (m)|khổ đau", "बिनसे|is destroyed (old form)|tiêu tan (từ cổ)", "सुख|happiness (m)|hạnh phúc", "सम्पत्ति|wealth, plenty (f)|của cải, sung túc", "आवे|comes (old form of आए)|đến (từ cổ)", "कष्ट|suffering (m)|đau đớn", "मिटना|to be wiped away|bị xóa đi", "तन|body (m)|thân thể"],
    grammar: [
      { h: "The -ए and -वे endings are wishes and timeless truths", p: "करे, आवे, पावे, मिटे are the form you met in “Shall we?”: the future without गा. In prayers it states what always happens or what one hopes for.", ex: ["दूर करे|(he) removes; may he remove", "घर आवे|comes home; may it come home"] },
      { h: "Possessor after the thing", p: "Everyday Hindi says मन का दुःख (the mind's sorrow). Song turns it round for the rhyme: <b>दुःख … मन का</b>, <b>कष्ट … तन का</b>. मन का and तन का rhyme.", ex: ["मन का दुःख|the sorrow of the mind", "तन का कष्ट|the suffering of the body"] },
    ],
    quiz: [
      { q: "जगदीश is made of जगत + ईश and means:", o: ["Lord of the universe", "light of the world", "the whole world"], a: 0, why: "जगत = world, ईश = lord." },
      { q: "क्षण में means:", o: ["in a moment", "in the mind", "in the house"], a: 0, why: "क्षण = moment." },
      { q: "Which pair rhymes at the line ends?", o: ["मन का / तन का", "सुख / दुःख", "जन / संकट"], a: 0, why: "The last words of the two lines: मन का, तन का." },
    ],
  },
];
