# HƯỚNG DẪN CHIẾU & XUẤT VIDEO SLIDE CƯỚI MÀN HÌNH LED 16:9

Dự án slide cưới cao cấp được thiết kế và lập trình bằng **HTML5 / CSS3 / JavaScript**, tái tạo chuẩn 100% phong cách, hiệu ứng ánh sáng, chuyển động và font chữ nghệ thuật từ video mẫu `Download.mp4`, đồng thời sử dụng hoàn toàn **ảnh gốc độ nét cao từ thư mục `images/`** của bạn.

---

## 1. Tính Năng Mới: Nút Tải / Xuất Video MP4 Siêu Tốc (Offline Fast Render)

Khác với các công cụ thông thường dùng quay màn hình (Screen Recording) chậm chạp và dễ giật lag theo thời gian thực (video 60s phải đợi đúng 60s), dự án tích hợp **Engine Canvas Offline + WebCodecs (Tăng tốc phần cứng GPU) + MP4Muxer**:

- ⚡ **Tốc độ siêu tốc**: Render từng khung hình trực tiếp bằng GPU, đạt **100 - 200+ FPS** (nhanh gấp **4x đến 10x** thời gian thực). Toàn bộ video dài gần 1 phút chỉ mất khoảng **10 - 15 giây** để xuất xong!
- 🎬 **Không cần quay màn hình**: Không lo chuột hay cửa sổ khác che màn hình, không bị phụ thuộc vào độ phân giải màn hình máy tính của bạn.
- 📺 **Các chế độ xuất video (Presets)**:
  - **1080p Full HD (1920x1080)**: Chuẩn nét cao cho màn hình LED sân khấu và TV lớn (Khuyên dùng).
  - **720p HD (1280x720)**: Xuất cực nhanh, dung lượng file nhẹ phù hợp gửi qua Zalo/Facebook.
  - **2K Quad HD (2560x1440)**: Siêu nét cao cấp cho màn hình LED cỡ đại.
  - **30 FPS / 60 FPS**: Tùy chọn độ mượt mà.
  - **Kèm nhạc nền / Không nhạc**: Tự động ghép bài nhạc `music.mp3` nguyên bản.
  - **Cá nhân hóa theo tên khách mời**: Tùy chọn in tên từng vị khách lên video (Slide 1 và Outro).

### Cách tải video về:
1. Nhấp vào nút **Tải Video** (icon mũi tên tải xuống có viền vàng kim) ở góc dưới bên phải thanh điều khiển (hoặc nhấn phím **`E`** trên bàn phím).
2. Chọn độ phân giải (1080p, 720p hoặc 2K) và FPS mong muốn.
3. Bấm **"Bắt Đầu Xuất Video MP4"**. Quá trình render GPU kèm màn hình Live Preview và thanh tiến trình sẽ chạy trong tích tắc và tự động tải file `.mp4` về máy bạn!

---

## 2. Tính Năng Cá Nhân Hóa Tên Khách Mời Qua URL Parameter

Bạn có thể truyền tên khách mời trực tiếp qua đường dẫn URL mà không cần sửa code:
- Cú pháp: `http://localhost:8899/?guest=Tên+Khách` hoặc mở file `index.html?guest=Tên+Khách`
  - Ví dụ: `http://localhost:8899/?guest=Anh+Hoàng`
  - Ví dụ: `http://localhost:8899/?guest=Gia+Đình+Bác+Ba`
- Khi có tham số `guest`:
  - **Slide 1**: Xuất hiện huy hiệu sang trọng: `KÍNH MỜI: [TÊN KHÁCH]`.
  - **Slide Outro**: Xuất hiện dòng cảm ơn chân thành: `TRÂN TRỌNG CẢM ƠN [TÊN KHÁCH] ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI`.
- Bạn cũng có thể mở bảng **Cài Đặt (phím S)**, nhập tên khách vào ô Khách Mời và bấm nút **"Copy Link"** để gửi ngay cho khách!

---

## 3. Cách Mở Trình Chiếu

Bạn có thể mở slide theo 2 cách:

### Cách 1: Mở trực tiếp bằng file (Offline 100% - Khuyên dùng)
- Vào thư mục `slide-cuoi-1`, nhấp đúp trực tiếp vào file **`index.html`** để mở bằng bất kỳ trình duyệt nào (Chrome, Edge, Cốc Cốc, Safari, Firefox,...).
- Bấm vào thanh thông báo hoặc bất kỳ đâu trên màn hình để bật nhạc nền và bắt đầu trình chiếu.
- Nhấn phím **`F`** để phóng to **Toàn màn hình 16:9 tràn viền LED sân khấu**.

### Cách 2: Mở qua máy chủ nội bộ (Local Server)
- File `server.js` đang chạy nền sẵn tại địa chỉ:
  👉 **`http://localhost:8899/`**
- Server hỗ trợ sẵn FFmpeg để ghép âm thanh gốc 320kbps cực nhanh khi xuất video.

---

## 4. Các Phím Tắt Sân Khấu (Kỹ Thuật Viên / MC)

| Phím Tắt | Chức Năng |
| :--- | :--- |
| **`E`** hoặc **`D`** | **Mở bảng Xuất / Tải Video MP4** siêu tốc |
| **`F`** hoặc **`F11`** | **Bật / Tắt Toàn Màn Hình (Fullscreen)** chuẩn 16:9 tràn viền LED |
| **`Space`** (Phím cách) | **Dừng (Pause) / Tiếp tục (Play)** chuyển slide và nhạc nền |
| **`→`** / **`←`** | Chuyển ngay sang **Slide kế tiếp** hoặc quay lại **Slide trước** |
| **`M`** | **Tắt / Bật tiếng** nhạc nền nhanh |
| **`S`** | **Mở bảng Cài Đặt (Settings)**: Đổi tên Cô Dâu - Chú Rể, Tên Khách Mời, Ngày cưới, Chọn ảnh nền Slide 1 |
| **`R`** | Khởi động lại về **Slide 1 (Intro)** kèm hiệu ứng lóe sáng ban đầu |
| **`Esc`** | Đóng bảng cài đặt / bảng xuất video / Thoát toàn màn hình |

> **Tự động ẩn chuột & thanh điều khiển**: Sau 3 giây không chạm chuột, thanh điều khiển và con trỏ chuột sẽ tự động ẩn hoàn toàn để màn hình LED luôn sạch đẹp và tinh tế như một thước phim điện ảnh.
