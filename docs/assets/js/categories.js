/* Danh mục, độ tuổi, chủ đề */
window.CATEGORIES = [
  { slug: "thai-giao", name: "Thai giáo – Bé trong bụng mẹ", en: "Pregnancy: for baby in the womb", short: "Thai giáo", emoji: "🤰", color: 5,
    desc: "Lời ru, câu chuyện dịu dàng để mẹ đọc cho bé nghe từ khi còn trong bụng." },
  { slug: "truyen-co-tich-viet-nam", name: "Cổ tích Việt Nam", en: "Vietnamese fairy tales", short: "Cổ tích Việt Nam", emoji: "🏯", color: 1,
    desc: "Truyện cổ tích, truyền thuyết của ông cha ta — giữ đúng cốt truyện gốc, chỉ kể nhẹ những chi tiết đáng sợ." },
  { slug: "truyen-co-tich-the-gioi", name: "Cổ tích Thế giới", en: "World fairy tales", short: "Cổ tích Thế giới", emoji: "🏰", color: 3,
    desc: "Truyện của Andersen, anh em Grimm, Perrault, Nghìn lẻ một đêm… kể lại nhẹ nhàng cho bé." },
  { slug: "truyen-ngu-ngon", name: "Truyện ngụ ngôn", en: "Fables", short: "Ngụ ngôn", emoji: "🦊", color: 2,
    desc: "Truyện ngắn, mỗi truyện là một bài học về cách cư xử." },
  { slug: "chuyen-ke-be-nghe", name: "Chuyện kể bé nghe", en: "Bedtime stories", short: "Chuyện kể bé nghe", emoji: "🧸", color: 4,
    desc: "Chuyện ngắn gần gũi giúp bé hình thành thói quen tốt." },
  { slug: "tho-thieu-nhi", name: "Thơ & đồng dao", en: "Poems & nursery rhymes", short: "Thơ & đồng dao", emoji: "🎵", color: 6,
    desc: "Đồng dao, bài thơ ngắn vui tươi, dễ thuộc." },
  { slug: "10-van-cau-hoi-vi-sao", name: "Bé hỏi vì sao", en: "Why questions", short: "Bé hỏi vì sao", emoji: "❓", color: 3,
    desc: "Giải đáp những câu hỏi \"vì sao\" về thiên nhiên và vũ trụ." },
  { slug: "cam-nang-cha-me", name: "Cẩm nang cha mẹ", en: "For parents", short: "Cẩm nang cha mẹ", emoji: "👨‍👩‍👧", color: 4,
    desc: "Kinh nghiệm đọc truyện cùng con và chọn truyện theo độ tuổi." }
];

/* Cổ tích "trong nước" và "nước ngoài" */
window.ORIGIN_GROUPS = {
  "trong-nuoc": { name: "Truyện trong nước", emoji: "🇻🇳", cats: ["truyen-co-tich-viet-nam"] },
  "nuoc-ngoai": { name: "Truyện nước ngoài", emoji: "🌍", cats: ["truyen-co-tich-the-gioi"] }
};

window.AGES = [
  { id: "bau", name: "Trong bụng mẹ", short: "Bé trong bụng", emoji: "🤰", color: 5 },
  { id: "0-2", name: "0–2 tuổi", short: "0–2 tuổi", emoji: "👶", color: 4 },
  { id: "3-4", name: "3–4 tuổi", short: "3–4 tuổi", emoji: "🧒", color: 2 },
  { id: "5-6", name: "5–6 tuổi", short: "5–6 tuổi", emoji: "👧", color: 3 }
];

window.TOPICS = [
  { id: "ngu-ngon", name: "Dễ ngủ", emoji: "🌙" },
  { id: "gia-dinh", name: "Gia đình & tình thân", emoji: "👨‍👩‍👧" },
  { id: "tot-bung", name: "Lòng tốt & sẻ chia", emoji: "💛" },
  { id: "dung-cam", name: "Dũng cảm", emoji: "🦁" },
  { id: "that-tha", name: "Thật thà", emoji: "🤝" },
  { id: "cham-chi", name: "Chăm chỉ", emoji: "🐝" },
  { id: "thoi-quen", name: "Thói quen tốt", emoji: "🪥" },
  { id: "con-vat", name: "Con vật", emoji: "🐾" },
  { id: "kham-pha", name: "Khám phá", emoji: "🔭" },
  { id: "que-huong", name: "Quê hương & lịch sử", emoji: "🏞️" }
];

window.GAMES = [
  { slug: "be-hoc-toan", name: "Bé học Toán", emoji: "🔢", color: 2, desc: "Cộng trừ trong phạm vi 10, 20 — trả lời đúng nhận sao." },
  { slug: "lat-the", name: "Game lật thẻ", emoji: "🃏", color: 3, desc: "Ghép cặp hình giống nhau — rèn trí nhớ." },
  { slug: "chu-cai", name: "Bé học chữ cái", emoji: "🔤", color: 1, desc: "29 chữ cái tiếng Việt, chạm để nghe đọc." },
  { slug: "oan-tu-ti", name: "Oẳn tù tì", emoji: "✊", color: 5, desc: "Búa – bao – kéo, thi cùng bạn Máy." }
];
