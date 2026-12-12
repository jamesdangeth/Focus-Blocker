/* Độ tuổi & chủ đề cho từng truyện.
   ages: "bau" (trong bụng mẹ), "0-2", "3-4", "5-6"
   topics: xem window.TOPICS trong categories.js
   cat: (tùy chọn) chuyển truyện sang chuyên mục khác
   soft: ghi chú cho bố mẹ về chi tiết đã được kể nhẹ đi */
window.META = {
  /* Cổ tích Việt Nam */
  "truyen-co-tich-tam-cam":        { ages: ["5-6"], topics: ["tot-bung", "gia-dinh"],
    soft: "Giữ đủ các tình tiết gốc (bống, gà bới xương, chim sẻ nhặt thóc, chiếc giày, vàng anh, xoan đào, khung cửi, quả thị, miếng trầu). Đã làm nhẹ: không tả cảnh giết bống, chặt cây và đoạn kết trả thù; câu khung cửi \"chị khoét mắt ra\" đổi thành \"chị chẳng chịu đâu\"." },
  "truyen-co-tich-cay-khe":        { ages: ["3-4", "5-6"], topics: ["tot-bung", "that-tha"] },
  "son-tinh-thuy-tinh":            { ages: ["5-6"], topics: ["que-huong", "dung-cam"] },
  "thanh-giong":                   { ages: ["5-6"], topics: ["que-huong", "dung-cam"] },
  "nang-tien-oc":                  { ages: ["3-4", "5-6"], topics: ["tot-bung", "gia-dinh", "ngu-ngon"] },
  "su-tich-ho-ba-be":              { ages: ["5-6"], topics: ["tot-bung"],
    soft: "Bản gốc kể nước lũ nhấn chìm cả làng; bản này nhấn vào việc hai mẹ con chèo thuyền đón mọi người lên an toàn." },
  "tu-thuc-gap-tien":              { ages: ["5-6"], topics: ["gia-dinh"] },
  "ba-luoi-riu":                   { ages: ["3-4", "5-6"], topics: ["that-tha"] },
  "su-tich-dua-hau":               { ages: ["3-4", "5-6"], topics: ["cham-chi", "que-huong"] },
  "banh-chung-banh-giay":          { ages: ["3-4", "5-6"], topics: ["que-huong", "gia-dinh"] },
  "su-tich-chu-cuoi-cung-trang":   { ages: ["3-4", "5-6"], topics: ["ngu-ngon", "que-huong"] },
  "su-tich-cay-vu-sua":            { ages: ["3-4", "5-6"], topics: ["gia-dinh"] },
  "coc-kien-troi":                 { ages: ["3-4", "5-6"], topics: ["dung-cam", "con-vat"] },

  /* Cổ tích Thế giới */
  "co-be-quang-khan-do":           { ages: ["3-4", "5-6"], topics: ["thoi-quen", "gia-dinh"] },
  "aladdin-va-cay-den-than":       { ages: ["5-6"], topics: ["dung-cam", "tot-bung"] },
  "chu-meo-di-hia":                { ages: ["5-6"], topics: ["con-vat", "dung-cam"] },
  "chu-tho-may-nho-tho-can-dam":   { ages: ["5-6"], topics: ["dung-cam"] },
  "co-be-ban-diem":                { ages: ["5-6"], topics: ["tot-bung", "gia-dinh"],
    soft: "Truyện có kết buồn. Bản này kể nhẹ nhàng là bà đưa em đến nơi ấm áp, không nhắc đến cái chết. Bố mẹ nên đọc cùng bé." },
  "ong-lao-danh-ca-va-con-ca-vang":{ ages: ["3-4", "5-6"], topics: ["tot-bung", "con-vat"] },
  "cay-but-than":                  { ages: ["3-4", "5-6"], topics: ["cham-chi", "tot-bung"] },
  "co-be-lo-lem":                  { ages: ["3-4", "5-6"], topics: ["tot-bung", "ngu-ngon"] },
  "vit-con-xau-xi":                { ages: ["3-4", "5-6"], topics: ["con-vat", "tot-bung"] },
  "ba-chu-lon-con":                { ages: ["0-2", "3-4", "5-6"], topics: ["cham-chi", "con-vat"] },
  "nguoi-dep-ngu-trong-rung":      { ages: ["3-4", "5-6"], topics: ["ngu-ngon"] },
  "cong-chua-va-hat-dau":          { ages: ["3-4", "5-6"], topics: ["ngu-ngon"] },

  /* Ngụ ngôn */
  "chan-tay-tai-mat-mieng":        { ages: ["3-4", "5-6"], topics: ["thoi-quen", "gia-dinh"] },
  "chu-cho-tham-an-va-cai-bong":   { ages: ["0-2", "3-4"], topics: ["con-vat", "thoi-quen"] },
  "meo-lai-hoan-meo":              { ages: ["5-6"], topics: ["con-vat"] },
  "deo-cay-giua-duong":            { ages: ["5-6"], topics: ["cham-chi"] },
  "rua-va-tho":                    { ages: ["0-2", "3-4", "5-6"], topics: ["con-vat", "cham-chi"] },
  "ech-ngoi-day-gieng":            { ages: ["5-6"], topics: ["con-vat", "kham-pha"] },
  "thay-boi-xem-voi":              { ages: ["5-6"], topics: ["kham-pha"] },

  /* Chuyện kể bé nghe */
  "ngua-trang-khong-nghe-loi-me":  { ages: ["0-2", "3-4"], topics: ["thoi-quen", "gia-dinh", "con-vat"] },
  "mot-giac-mo":                   { ages: ["0-2", "3-4"], topics: ["thoi-quen", "ngu-ngon"] },
  "gau-con-chia-qua":              { ages: ["0-2", "3-4"], topics: ["gia-dinh", "tot-bung", "con-vat", "ngu-ngon"] },
  "doi-ban-tho-va-soc":            { ages: ["0-2", "3-4"], topics: ["tot-bung", "con-vat", "ngu-ngon"] },
  "bai-toan-qua-tao":              { ages: ["3-4", "5-6"], topics: ["tot-bung"], cat: "chuyen-ke-be-nghe" },
  "ca-co-biet-boi-khong":          { ages: ["0-2", "3-4"], topics: ["con-vat", "kham-pha"], cat: "chuyen-ke-be-nghe" },
  "bac-ho-la-the-day":             { ages: ["5-6"], topics: ["que-huong"] },
  "nep-song-gian-di-cua-bac-ho":   { ages: ["5-6"], topics: ["que-huong", "thoi-quen"] },

  /* Thơ & đồng dao */
  "con-meo-ma-treo-cay-cau":       { ages: ["0-2", "3-4"], topics: ["con-vat"] },
  "dung-dang-dung-de":             { ages: ["0-2", "3-4"], topics: ["gia-dinh"] },
  "keo-cua-lua-xe":                { ages: ["0-2", "3-4"], topics: ["gia-dinh"] },
  "ong-trang-tron":                { ages: ["bau", "0-2", "3-4"], topics: ["ngu-ngon", "kham-pha"] },
  "be-yeu-mua-he":                 { ages: ["0-2", "3-4", "5-6"], topics: ["gia-dinh", "que-huong"] },
  "chu-ga-trong":                  { ages: ["0-2", "3-4"], topics: ["thoi-quen", "con-vat"] },

  /* Bé hỏi vì sao */
  "vi-sao-chim-canh-cut-song-o-nam-cuc": { ages: ["3-4", "5-6"], topics: ["kham-pha", "con-vat"] },
  "tai-sao-dom-dom-phat-sang":     { ages: ["3-4", "5-6"], topics: ["kham-pha", "con-vat", "ngu-ngon"] },
  "mat-troi-co-chuyen-dong-khong": { ages: ["5-6"], topics: ["kham-pha"] },
  "vi-sao-bau-troi-mau-xanh":      { ages: ["3-4", "5-6"], topics: ["kham-pha"] },
  "vi-sao-co-cau-vong":            { ages: ["3-4", "5-6"], topics: ["kham-pha"] },
  "vi-sao-nuoc-bien-man":          { ages: ["5-6"], topics: ["kham-pha"] },

  /* Thai giáo */
  "thai-giao-loi-ru-cua-me":       { ages: ["bau", "0-2"], topics: ["gia-dinh", "ngu-ngon"] },
  "thai-giao-hat-mam-nho":         { ages: ["bau"], topics: ["gia-dinh", "ngu-ngon"] },
  "thai-giao-ca-voi-me":           { ages: ["bau", "0-2"], topics: ["gia-dinh", "con-vat", "ngu-ngon"] },
  "thai-giao-bau-troi-dem":        { ages: ["bau", "0-2"], topics: ["ngu-ngon"] },

  /* Cẩm nang cha mẹ */
  "doc-truyen-truoc-gio-ngu":      { ages: ["bau", "0-2", "3-4", "5-6"], topics: [], parents: true },
  "chon-truyen-theo-do-tuoi":      { ages: ["bau", "0-2", "3-4", "5-6"], topics: [], parents: true },
  "giup-be-yeu-toan":              { ages: ["5-6"], topics: [], parents: true }
};
