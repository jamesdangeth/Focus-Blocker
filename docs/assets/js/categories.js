/* Cấu trúc danh mục — theo menu của trang mẫu */
window.CATEGORIES = [
  /* Đọc truyện */
  { slug: "truyen-co-tich-viet-nam", name: "Truyện cổ tích Việt Nam", short: "Cổ tích Việt Nam", emoji: "🏯", color: 1, group: "doc",
    desc: "Những câu chuyện cổ tích, truyền thuyết của ông cha ta, nuôi dưỡng tâm hồn bé qua bao thế hệ." },
  { slug: "truyen-co-tich-the-gioi", name: "Truyện cổ tích Thế Giới", short: "Cổ tích Thế Giới", emoji: "🏰", color: 3, group: "doc",
    desc: "Truyện cổ Grimm, Andersen, Nghìn lẻ một đêm… những câu chuyện thần tiên khắp năm châu." },
  { slug: "truyen-ngu-ngon", name: "Truyện ngụ ngôn", short: "Ngụ ngôn", emoji: "🦊", color: 2, group: "doc",
    desc: "Truyện ngắn, ý nghĩa sâu, mỗi truyện là một bài học quý về cách cư xử." },
  { slug: "truyen-cuoi", name: "Truyện cười", short: "Truyện cười", emoji: "😂", color: 5, group: "doc",
    desc: "Những mẩu chuyện vui dân gian và chuyện cười trong sáng cho cả nhà." },
  { slug: "chuyen-ke-be-nghe", name: "Chuyện kể bé nghe", short: "Chuyện kể bé nghe", emoji: "🧸", color: 4, group: "doc",
    desc: "Chuyện ngắn gần gũi giúp bé hình thành thói quen tốt và biết yêu thương." },
  { slug: "bi-an-ky-la", name: "Bí ẩn - Kỳ lạ", short: "Bí ẩn - Kỳ lạ", emoji: "🔮", color: 6, group: "doc",
    desc: "Những bí ẩn nổi tiếng thế giới và lời giải thích của khoa học." },
  { slug: "10-van-cau-hoi-vi-sao", name: "10 vạn câu hỏi vì sao", short: "10 vạn câu hỏi vì sao", emoji: "❓", color: 3, group: "doc",
    desc: "Giải đáp những câu hỏi \"vì sao\" của bé về thiên nhiên, vũ trụ và cuộc sống." },
  { slug: "qua-tang-cuoc-song", name: "Quà tặng cuộc sống", short: "Quà tặng cuộc sống", emoji: "🎁", color: 1, group: "doc",
    desc: "Những câu chuyện nhỏ chứa đựng bài học lớn về tình người và cuộc sống." },
  { slug: "tho-thieu-nhi", name: "Thơ thiếu nhi", short: "Thơ thiếu nhi", emoji: "🎵", color: 2, group: "doc",
    desc: "Đồng dao và những bài thơ ngắn vui tươi, dễ thuộc cho bé." },
  { slug: "cam-nang-cha-me", name: "Cẩm nang cha mẹ", short: "Cẩm nang cha mẹ", emoji: "👨‍👩‍👧", color: 4, group: "doc",
    desc: "Kinh nghiệm nuôi dạy con, đọc truyện cùng con và giúp con học tốt." },

  /* Nghe kể chuyện */
  { slug: "nghe-ke-chuyen-co-tich-viet-nam", name: "Nghe kể chuyện cổ tích Việt Nam", short: "Nghe cổ tích Việt Nam", emoji: "🎧", color: 1, group: "nghe",
    source: "truyen-co-tich-viet-nam", desc: "Bấm nghe — giọng đọc kể chuyện cổ tích Việt Nam cho bé." },
  { slug: "nghe-ke-chuyen-co-tich-the-gioi", name: "Nghe kể chuyện cổ tích Thế Giới", short: "Nghe cổ tích Thế Giới", emoji: "🎧", color: 3, group: "nghe",
    source: "truyen-co-tich-the-gioi", desc: "Bấm nghe — giọng đọc kể chuyện cổ tích thế giới." },
  { slug: "nghe-ke-chuyen-co-tich-tieng-anh", name: "Nghe kể chuyện cổ tích Tiếng Anh", short: "Nghe cổ tích Tiếng Anh", emoji: "🇬🇧", color: 6, group: "nghe",
    desc: "Truyện cổ tích bằng tiếng Anh đơn giản, có giọng đọc — bé vừa nghe truyện vừa học tiếng Anh." },
  { slug: "nhac-ru-be-ngu-tieng-on-trang", name: "Nhạc ru bé ngủ & Tiếng ồn trắng", short: "Nhạc ru & Tiếng ồn trắng", emoji: "🌙", color: 5, group: "nghe",
    special: "sounds", desc: "Tiếng ồn trắng, tiếng mưa, sóng biển và nhạc ru êm dịu giúp bé ngủ ngon." }
];

/* Thứ tự các khối trên trang chủ (giống trang mẫu) */
window.HOME_SECTIONS = [
  "truyen-co-tich-viet-nam", "truyen-co-tich-the-gioi",
  "nghe-ke-chuyen-co-tich-viet-nam", "nghe-ke-chuyen-co-tich-the-gioi",
  "truyen-ngu-ngon", "truyen-cuoi", "chuyen-ke-be-nghe",
  "bi-an-ky-la", "10-van-cau-hoi-vi-sao", "qua-tang-cuoc-song",
  "nghe-ke-chuyen-co-tich-tieng-anh", "tho-thieu-nhi",
  "nhac-ru-be-ngu-tieng-on-trang", "cam-nang-cha-me"
];

window.GAMES = [
  { slug: "be-hoc-toan", name: "Bé học Toán", emoji: "🔢", color: 2, desc: "Cộng trừ trong phạm vi 10, 20 — trả lời đúng nhận sao." },
  { slug: "lat-the", name: "Game lật thẻ", emoji: "🃏", color: 3, desc: "Ghép cặp hình giống nhau — rèn trí nhớ." },
  { slug: "chu-cai", name: "Bé học chữ cái", emoji: "🔤", color: 1, desc: "29 chữ cái tiếng Việt, chạm để nghe đọc." },
  { slug: "oan-tu-ti", name: "Oẳn tù tì", emoji: "✊", color: 5, desc: "Búa – bao – kéo, thi cùng bạn Máy." }
];
