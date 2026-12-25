// Sound pairs for the listening trainer, and the shared rule for what text a play button speaks.
window.HP = window.HP || {};
HP.sayText = (t) => {
  t = String(t);
  if (t.includes("→")) t = t.split("→").pop();
  return t.split(/[=/]/)[0].replace(/\s*·\s*/g, ", ").trim();
};
// words: "देवनागरी|English|Tiếng Việt"
HP.pairs = [
  { id: "k", title: "क and ख", tip: "ख has a strong puff of air, क has none.", vi: "ख là क cộng bật hơi, giống như th là t bật hơi.", pairs: [["काना|one-eyed|chột mắt", "खाना|food; to eat|thức ăn; ăn"], ["कल|yesterday, tomorrow|hôm qua, ngày mai", "खल|villain|kẻ ác"]] },
  { id: "g", title: "ग and घ", tip: "घ is ग with a breathy h let out at the same time.", vi: "घ là ग kèm hơi thở.", pairs: [["गोल|round|tròn", "घोल|solution, mixture|dung dịch"], ["गिरना|to fall|ngã", "घिरना|to be surrounded|bị bao vây"]] },
  { id: "c", title: "च and छ", tip: "छ has the puff.", vi: "छ là ch bật hơi.", pairs: [["चल|walk!|đi!", "छल|deceit|sự lừa dối"], ["चाल|gait, move|dáng đi, nước đi", "छाल|bark of a tree|vỏ cây"]] },
  { id: "t", title: "त and थ", tip: "Exactly Vietnamese t and th.", vi: "Đúng là t và th tiếng Việt.", pairs: [["ताली|clapping|vỗ tay", "थाली|metal plate|mâm, đĩa kim loại"], ["सात|seven|bảy", "साथ|with, together|cùng"]] },
  { id: "tt", title: "त and ट", tip: "त: tongue on the teeth. ट: tongue curled back to the roof of the mouth.", vi: "त: lưỡi chạm răng. ट: lưỡi cong lên vòm.", pairs: [["ताल|rhythm; pond|nhịp; ao", "टाल|put off!|trì hoãn"], ["पता|address; known|địa chỉ; biết", "पटा|persuaded|thuyết phục được"]] },
  { id: "tth", title: "थ and ठ", tip: "Both have the puff. ठ is made with the curled tongue.", vi: "Cả hai đều bật hơi; ठ cong lưỡi.", pairs: [["साथ|with, together|cùng", "साठ|sixty|sáu mươi"]] },
  { id: "dd", title: "द and ड", tip: "द: tongue on the teeth. ड: tongue curled back.", vi: "द: lưỡi chạm răng. ड: lưỡi cong.", pairs: [["दाल|lentils|đậu lăng", "डाल|branch|cành cây"]] },
  { id: "d", title: "द and ध", tip: "ध is breathy.", vi: "ध kèm hơi thở.", pairs: [["दान|gift, charity|của bố thí", "धान|rice plant|cây lúa"], ["दो|two|hai", "धो|wash!|rửa đi"]] },
  { id: "ddh", title: "ड and ढ", tip: "ढ is breathy.", vi: "ढ kèm hơi thở.", pairs: [["डाल|branch|cành cây", "ढाल|shield; slope|cái khiên; dốc"]] },
  { id: "p", title: "प and फ", tip: "फ has the puff. It is not the Vietnamese ph.", vi: "फ là p bật hơi, không phải ph tiếng Việt.", pairs: [["पल|moment|khoảnh khắc", "फल|fruit|trái cây"]] },
  { id: "b", title: "ब and भ", tip: "भ is breathy.", vi: "भ kèm hơi thở.", pairs: [["बात|talk, matter|chuyện", "भात|cooked rice|cơm"], ["बालू|sand|cát", "भालू|bear|con gấu"]] },
  { id: "rr", title: "ड़ and ढ़", tip: "Both are a flap of the curled tongue; ढ़ adds breath.", vi: "Cả hai búng lưỡi; ढ़ thêm hơi thở.", pairs: [["पड़ना|to fall|rơi", "पढ़ना|to read, to study|đọc, học"]] },
  { id: "len", title: "Short and long vowels", tip: "Hold the long vowel about twice as long.", vi: "Nguyên âm dài kéo gấp đôi.", pairs: [["कम|less, few|ít", "काम|work|công việc"], ["दिन|day|ngày", "दीन|poor, humble|nghèo khổ"], ["सुना|heard|đã nghe", "सूना|deserted|vắng vẻ"], ["मिल|meet!; mill|gặp; nhà máy", "मील|mile|dặm"]] },
  { id: "e", title: "ए / ऐ and ओ / औ", tip: "ए is closed like ê, ऐ is open like e. ओ is closed like ô, औ is open like o.", vi: "ए = ê, ऐ = e; ओ = ô, औ = o.", pairs: [["बेल|vine|dây leo", "बैल|ox|con bò đực"], ["ओर|direction, side|phía", "और|and; more|và; thêm"], ["मेला|fair|hội chợ", "मैला|dirty|bẩn"]] },
  { id: "dbl", title: "Single and double consonants", tip: "Hold a double consonant before you release it.", vi: "Phụ âm đôi: giữ lại một chút rồi mới bật.", pairs: [["पता|address; known|địa chỉ; biết", "पत्ता|leaf|chiếc lá"], ["बचा|was saved, was left|còn lại", "बच्चा|child|đứa trẻ"]] },
  { id: "nas", title: "Nasal vowels", tip: "Let the vowel go through the nose. Do not close it with an n.", vi: "Đưa nguyên âm qua mũi, không khép bằng n.", pairs: [["है|is|là (số ít)", "हैं|are|là (số nhiều)"], ["पूछ|ask!|hỏi đi", "पूँछ|tail|cái đuôi"]] },
];
