# Rà soát pháp lý: Vườn Cổ Tích (13/12/2026)

🤖 Báo cáo do AI tạo từ mã nguồn, chỉ để tham khảo, không phải ý kiến pháp lý. Phần lớn mục 🔴 là chỉnh sửa nhỏ trong code, làm được trong vài giờ, không cần quá lo. Việc gì quan trọng thì hỏi lại người làm luật.

Công cụ: [mhfed/vn-law-check](https://github.com/mhfed/vn-law-check). Danh mục luật của bộ này cập nhật ngày 21/11/2026, chưa quá 3 tháng.

## 1. Trang web hiện tại

**Kết quả quét** (`scripts/scan.sh docs/`): mức 0, site tĩnh. Không có form, không có script theo dõi, không bán hàng, không có tài khoản người dùng, không có chatbot.

**Đã sửa trong lần rà soát này:**

| Mức | Mục | Trước | Đã làm |
|---|---|---|---|
| 🟢 | Minh bạch AI (Luật Trí tuệ nhân tạo 134/2025/QH15, Điều 11 khoản 3; NĐ 142/2026/NĐ-CP, Điều 18) | Giọng kể và ảnh bìa do AI tạo nhưng không ghi ở đâu. Trang Giới thiệu còn ghi sai là "giọng đọc có sẵn trên thiết bị" | Thêm nhãn **GIỌNG AI** ngay cạnh nút chọn giọng, tức là ghi rõ trước khi bé nghe. Thêm mục "Nội dung có dùng trí tuệ nhân tạo" ở trang Giới thiệu |
| 🟢 | Dữ liệu cá nhân, mục A (Luật 91/2025/QH15) | Font chữ tải từ Google, nên địa chỉ IP của người xem bị gửi sang máy chủ nước ngoài mỗi lần mở trang | Font giờ tải từ chính trang web. Đã kiểm tra bằng trình duyệt: 0 yêu cầu ra ngoài |
| 🟢 | Dữ liệu cá nhân, mục A | Chưa có phần nói về quyền riêng tư | Thêm mục "Quyền riêng tư": web không có tài khoản, form, cookie hay công cụ theo dõi; liệt kê những gì được lưu trong trình duyệt và cách xoá |

**Kết luận cho bản hiện tại:** web không thu thập dữ liệu cá nhân và không kinh doanh. Theo khung pháp luật trong bộ checklist, bản này không phát sinh nghĩa vụ đáng kể về dữ liệu cá nhân, thương mại điện tử, an ninh mạng hay bảo vệ người tiêu dùng.

## 2. Khi gắn quảng cáo Google hoặc Shopee (dự kiến)

Gắn quảng cáo thì web lên **mức 1** và phải áp thêm checklist 05 (Quảng cáo). Nếu dùng link tiếp thị liên kết của Shopee thì áp thêm checklist 02, mục F. Đây là những việc phải làm **trước** khi bật quảng cáo:

| Mức | Việc cần làm | Căn cứ |
|---|---|---|
| 🔴 | Quảng cáo pop-up phải tắt được bằng **một lần chạm**, không có nút tắt giả. Ảnh tĩnh không bắt chờ; video hoặc ảnh động chờ tối đa **5 giây**. Phải có biểu tượng báo quảng cáo vi phạm | Luật Quảng cáo, Điều 23 khoản 2 (sửa bởi Luật 75/2025/QH15); NĐ 342/2025/NĐ-CP, Điều 17 khoản 2, 3, 4 |
| 🔴 | Mọi quảng cáo có nhãn **"Quảng cáo"**, tách rõ khỏi truyện. Link Shopee Affiliate ghi rõ là link tiếp thị liên kết, không để người đọc tưởng là lời giới thiệu độc lập | Luật Quảng cáo, Điều 23 khoản 2 điểm đ; Luật TMĐT 122/2025, Điều 25, 26 (áp dụng từ 01/07/2026) |
| 🔴 | **Không dùng quảng cáo cá nhân hoá** (theo dõi hành vi) khi chưa có đồng ý. Đây là web cho trẻ em, nên nên tắt hẳn: AdSense đánh dấu "hướng đến trẻ em" để chỉ hiện quảng cáo theo ngữ cảnh. Nếu vẫn muốn cá nhân hoá thì phải có banner đồng ý (nút Từ chối và Đồng ý to như nhau) và chỉ nạp script quảng cáo **sau khi** người dùng bấm Đồng ý | Luật 91/2025, Điều 28 khoản 8 và Điều 9; NĐ 356/2025, Điều 4 khoản 1 điểm l |
| 🔴 | **Sửa lời hứa trên web.** Trang Giới thiệu và chân trang đang ghi "Không quảng cáo, không pop-up giữa chừng". Có quảng cáo mà vẫn để câu này thì thành nói sai với bố mẹ | Ngoài phạm vi checklist (bảo vệ người tiêu dùng), nhưng nên sửa cùng lúc |
| 🟡 | Cập nhật mục Quyền riêng tư: kể tên Google/Shopee là bên nhận dữ liệu qua quảng cáo, dữ liệu gì được gửi đi, và cách từ chối | Luật 91/2025, mục A checklist 01 |
| 🟡 | Kiểm tra nội dung quảng cáo hiện ra có hợp với trẻ em không: chặn các nhóm quảng cáo nhạy cảm trong AdSense, chọn kỹ sản phẩm Shopee. Trang đích của quảng cáo phải hợp pháp | Luật Quảng cáo, Điều 23 khoản 2 điểm c; Điều 8 (số khoản cần tra cứu lại) |
| 🟡 | Google gửi dữ liệu người xem ra nước ngoài. Về lý thuyết, việc này có thể thuộc diện phải lập hồ sơ chuyển dữ liệu xuyên biên giới. Nên hỏi người làm luật có cần làm không | Luật 91/2025, Điều 20 khoản 2 |

**Mức phạt tham khảo** (theo bảng mức phạt của vn-law-check, dòng này còn dựa trên nguồn thứ cấp). Dùng dữ liệu trẻ dưới 16 tuổi để quảng cáo mà thiếu đồng ý của người đại diện, hoặc theo dõi trên web để quảng cáo theo hành vi khi chưa có đồng ý:
- Tổ chức: 50–70 triệu đồng.
- Cá nhân: 25–35 triệu đồng.
- Có thể bị đình chỉ 3–6 tháng.
- Căn cứ: NĐ 330/2026/NĐ-CP, Điều 63 khoản 2.

**Gợi ý về sản phẩm (không phải quy định pháp luật):**
- Chỉ đặt quảng cáo ở trang chủ và trang danh sách truyện.
- Không đặt quảng cáo trong trang đọc truyện, lúc đang nghe kể hoặc trong Hộp nhạc ru. Bé thường dùng web lúc sắp ngủ và hay bấm nhầm.
- Tránh kiểu "bấm vào đâu cũng mở Shopee". Kiểu này dễ trái với Điều 17 NĐ 342/2025 về việc người xem phải tắt hoặc từ chối được quảng cáo.

## 3. Việc nên hỏi người làm luật / kiểm tra riêng

- Ngoài phạm vi checklist, nên kiểm tra riêng:
  - **Thuế** trên tiền quảng cáo nhận được.
  - Có cần thủ tục cho **trang thông tin điện tử** khi có tên miền riêng không.
  - **Bản quyền** lời truyện (truyện là bản kể lại, ảnh bìa và giọng do AI tạo).
- AdSense cần **tên miền riêng** đã xác minh, nên khi có quảng cáo thì phải chuyển web sang hosting riêng (ví dụ GitHub Pages gắn tên miền), không dùng link artifact như bây giờ.

*Đây là rà soát sơ bộ do AI thực hiện, không phải tư vấn pháp lý. Với các mục 🔴, nên tham vấn luật sư trước khi ra quyết định cuối cùng. Luật thay đổi liên tục, nên kiểm tra lại hiệu lực văn bản tại vbpl.vn hoặc thuvienphapluat.vn.*
