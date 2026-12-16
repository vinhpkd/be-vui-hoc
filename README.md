# Bé Vui Học — Trò chơi Toán & Tiếng Việt tiểu học

Web chạy được trên máy tính và điện thoại, cài được như app (PWA), chơi được cả khi không có mạng.

## Chạy thử
- Mở `index.html` bằng trình duyệt là chơi được ngay.
- Để cài lên điện thoại như app: đưa cả thư mục lên một web host miễn phí (GitHub Pages, Netlify, Vercel…), mở link trên điện thoại → "Thêm vào màn hình chính".
- Sau này muốn có app trên CH Play / App Store: đóng gói chính thư mục này bằng Capacitor (không phải viết lại).

## 25 chế độ chơi
**Toán (11):** Tính nhanh · Tính nhẩm (bấm số) · Đúng hay Sai (60 giây) · So sánh số · Đếm hình · Dãy số · Xem đồng hồ · Nối phép tính · Toán có lời văn · Luyện đề thi · Hình học & đo lường
**Tiếng Việt (14):** Đọc hiểu · Luyện từ và câu (lớp 3-5) · Đánh vần · Dấu thanh · Âm đầu còn thiếu · Điền chữ đúng · Chọn từ viết đúng · Kiểu câu · Phân loại từ · Sắp xếp câu · Giải câu đố · Thành ngữ, tục ngữ · Trái nghĩa, đồng nghĩa · Nối hình với chữ

8 trò Toán đầu tự sinh câu hỏi mới mỗi lượt theo chương trình từng lớp (lớp 1: cộng trừ trong 10 và trong 100 không nhớ; lớp 2: có nhớ trong 100, bảng nhân chia 2, 5; lớp 3: bảng nhân chia 2–9, số đến 1000; lớp 4: số lớn, phân số cùng mẫu; lớp 5: số thập phân). Các trò còn lại lấy từ ngân hàng câu hỏi.

## Ngân hàng câu hỏi
- `data/data.js` (khoảng 300 câu), `data/bo-sung.js` (khoảng 860 câu, `node tools/sinh-cau-hoi.mjs`) và `data/bo-sung-2.js` (khoảng 1 230 câu, `node tools/sinh-cau-hoi-2.mjs`, bổ sung lớp 3-5) — tổng gần 2 400 câu và 35 bài đọc hiểu (lớp 1-5). Mỗi lượt chơi bốc ngẫu nhiên 10 câu, ưu tiên câu người chơi đó chưa gặp; chơi hết mới quay vòng lại. Câu có ghi "Nguồn: Đề HK1…" được lấy từ đề thi bạn gửi (đáp án đã kiểm tra lại); câu không ghi nguồn là câu soạn thêm bám theo chương trình.
- Thêm câu mới không cần biết lập trình: điền vào `mau-du-lieu.csv` (mở bằng Excel/Google Sheets, lưu dạng CSV UTF-8), rồi chạy `node tools/csv-sang-data.mjs mau-du-lieu.csv` → câu hỏi được ghi vào `data/them.js`.

### Các cột trong file CSV
| Cột | Ý nghĩa |
|---|---|
| che_do | mã trò chơi: on-thi, loi-van, hinh-hoc, doc-hieu, danh-van, dau-thanh, am-dau, dien-chu, chinh-ta, kieu-cau, phan-loai, sap-xep-cau, cau-do, thanh-ngu, trai-nghia |
| lop | 1–5, hoặc khoảng như `2-3` |
| cau_hoi | lời câu hỏi |
| chu_lon | chữ/phép tính hiện to (xuống dòng viết `\n`) |
| hinh | emoji minh hoạ |
| dap_an | đáp án đúng |
| dap_an_sai | các đáp án sai, cách nhau bởi `\|` |
| lua_chon_co_dinh | (tuỳ chọn) các lựa chọn giữ nguyên thứ tự, cách nhau bởi `\|` |
| sap_xep | (trò Sắp xếp) các mảnh theo đúng thứ tự, cách nhau bởi `\|` |
| giai_thich | lời giải thích hiện khi bé trả lời sai |
| ma_bai_doc | (trò Đọc hiểu) mã bài đọc trong `data/data.js` |
| nguon | nguồn câu hỏi |

## Người chơi và bảng xếp hạng
- Lần đầu mở web, bé nhập tên và chọn lớp. Bấm nút 👤 tên ở góc trên để đổi người chơi (có danh sách tên đã chơi trên máy).
- Sao, lịch sử câu đã gặp được lưu riêng cho từng người chơi.
- Mỗi lượt chơi cộng điểm = số câu đúng × 10 + số sao × 5. Bảng xếp hạng 🏆 xem theo từng môn và từng lớp.
- Bảng xếp hạng lưu trên từng máy (trình duyệt). Muốn bảng chung cho nhiều máy cần thêm dịch vụ lưu trữ như Firebase; chỗ cần thay đã ghi chú trong `js/app.js` (đối tượng `Board`).

## Cấu trúc thư mục
```
index.html            trang chính
css/style.css         giao diện
js/modes.js           danh sách trò chơi + bộ sinh câu hỏi Toán
js/app.js             bộ máy trò chơi (chấm điểm, sao, âm thanh, đọc to)
data/data.js          ngân hàng câu hỏi chính
data/bo-sung*.js      câu hỏi soạn thêm (sinh từ tools/*.mjs)
data/them.js          câu hỏi thêm từ CSV
sw.js, manifest       cho phép cài như app và chơi offline
```
