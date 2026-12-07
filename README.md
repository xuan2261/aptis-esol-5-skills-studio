# Aptis ESOL 5-Skills Master Studio (v4.5 · Zero → B2 Interactive Mastery & PWA · Sync Cẩm nang v28)

Ứng dụng luyện thi web **đầy đủ lộ trình từ Mất gốc (A0/A1) lên B2 → C1 Aptis ESOL General**, chạy **100% offline / Zero-CDN** (hỗ trợ cài **PWA Offline**), đồng bộ trực tiếp theo **Cẩm nang ôn thi Aptis ESOL 2025–2026 v28 (Đợt 26 — 05/12/2026)** và **Sổ tay bài tập BT1–BT450**.

## Tổng hợp tính năng trọng tâm (v4.0 → v4.5)

1. **Chế độ Kép (`🌱 Xây Nền` vs `🎯 Thực Chiến`), X-Quang 6 phút & Daily Autopilot:**
   - **🌱 Xây Nền (Zero → B1):** Thu gọn giao diện còn **6 tab trọng tâm**, ẩn mật ngữ BT427–450 và cảnh báo hành chính, tự động mở tốc độ nghe `0.75x`.
   - **🎯 Thực Chiến (B2 → C1):** Giữ nguyên vẹn toàn bộ **9 phân hệ luyện đề v3.6** cộng thêm 3 tab nền tảng và nối trực tiếp Sổ Lỗi.
   - **X-Quang 6 phút (20 câu · 4 trụ)** kèm **Máy tính ETA trung thực** và **Daily Autopilot** 3 nhịp (`20p Streak Floor` / `60–90p Target B2` / `5p Cứu chuỗi`).
2. **🎙️ IPA & Tai nghe (`44 âm BrE · 16 âm P0 · Phonics X-Ray · 15 đoạn Nối âm`):**
   - Bảng 44 âm Underhill Anh–Anh, SVG Mặt cắt khẩu hình & Hình thang Nguyên âm, **156 clip MP3 BrE thật** (`audio/ipa/`), **20 cặp tối thiểu HVPT A/B** (≥83% mới đạt), **15 trích đoạn nối âm Greenhouse ↔ Jungle** phủ đủ Mock 1–2–3 (`0.75x → 0.9x → 1.0x`), Ping-Pong ghi âm A/B, **10 Quy tắc Phonics-to-IPA + 15 thẻ Phonics X-Ray** & Quiz 10 câu.
3. **🧬 Ngữ pháp DAG (`36 nút Pareto 4 tầng` + Phòng Thực hành v4.5):**
   - Đồ thị tiên quyết 4 tầng (*T0 A0 → T3 B2*) có **Fog-of-War** & **Blindfold Toggle**, Lưới thì **2D (`6 Thì Mất Gốc` ↔ `12 Thì`)**, **Sentence Alchemy `A1→B2` + Bảng ghép EPI 4 cấp Fading**, **12 bẫy Việt–Anh** & **4 Cây Quyết Định 3 Giây**.
   - **Sub-tab Thực hành v4.5:** **18 bài Sentence Lego** (ghép câu POS màu, hỗ trợ bàn phím `←`/`→` & kéo-thả), **12 câu Clause X-Ray**, và **24 câu Speed Gate 30s** tự động ghi lỗi vào Sổ Lỗi.
4. **🧠 Sơ đồ Từ vựng (`1.350+ từ A1 → C1` + FSRS-Lite + Chuỗi 4 Bước):**
   - Phủ IPA BrE cho **150/150 nút B2–C1**, **30 Thang Từ (`A1→C1`)**, **1.202 từ mỏ neo NGSL/Oxford A1–B2** (kèm **240 từ Productive Nói·Viết**), **7+6 Hub Collocations** (cảnh báo *anti-collocation* `✕`), **25 Tiền tố/Hậu tố Vàng + 12 Cây Họ Từ**, **24 Bộ Từ Dễ Nhầm**, động cơ chống quên **FSRS-5 Lite**, và **Chuỗi 4 Bước Nhớ Sâu Active Recall** (Nghe → Cloze → POS → Viết câu Output).
5. **🔍 Ngăn kéo Tra nhanh (Study Companion), 🩹 Sổ Lỗi & PWA Offline:**
   - **🔍 Tra nhanh (`#btn-study-companion`):** Tra tức thì 1.350+ từ, 36 nút ngữ pháp và 44 âm IPA mọi lúc — **tự động khóa khi bấm giờ thi thật** để đảm bảo công bằng.
   - **🩹 Sổ Lỗi (Mistake Graveyard):** Nối **20/20 chủ điểm Core Grammar**, **4 dạng Core Vocab**, **Speed Gate 30s** và **4 nút gắn nguyên nhân Listening** về nút kiến thức gốc (`🔴 Bleeding → 🟡 Bandaged → 🟢 Healed`).
   - **📲 PWA Offline (`manifest.webmanifest` + `sw.js`):** Cài đặt như App độc lập trên máy tính/điện thoại và cache toàn bộ tài liệu + audio offline, triệt để tránh mất dữ liệu Safari 7 ngày.

## Cấu trúc thư mục

> **Lưu ý khi chạy offline:** Giữ nguyên các thư mục `css/`, `js/`, `data/`, `icons/`, `apps/`, `audio/`, `docs/` cùng `manifest.webmanifest` và `sw.js` nằm cạnh `index.html`.

- **`index.html`** (~543 KB): Khung ứng dụng chính, 3 bộ đề Core/Reading/Listening, Drills & Bản đồ Kiến thức.
- **`css/foundation.css`**, **`js/*.js`**, **`data/*.js`**: Giao diện và toàn bộ mô-đun v4.0 + v4.5 nạp qua Classic Script (`<script src>`), chạy mượt cả `file://`, Windows `start_aptis.bat`, macOS/Linux `start_aptis.sh` và GitHub Pages.
- **`manifest.webmanifest`**, **`sw.js`**, **`icons/`**: Cấu hình PWA Offline (`icon-192.png`, `icon-512.png`).
- **`audio/`**: 60 tệp MP3 Listening Anh–Anh (`en-GB`) + **`audio/ipa/`** (156 clip MP3 BrE chuẩn phòng thu).
- **`apps/`**: 2 ứng dụng Speaking v2 và Writing v2 (đã tích hợp Dual-Mirror đồng bộ dữ liệu trang chủ).
- **`docs/Aptis_ESOL_Thuc_Chien_v28.pdf`**: Bản tóm lược thực chiến 7 trang A4.
- **`.github/workflows/deploy-pages.yml`**: Tự động triển khai trọn bộ lên **GitHub Pages** khi push lên `main`.

## Cách chạy nhanh trên máy (1 cú click)

- **Windows:** Nhấp đúp `start_aptis.bat` → tự mở `http://127.0.0.1:8765/` (hỗ trợ đầy đủ `localStorage`, audio MP3, micro IPA/Speaking và Service Worker).
- **macOS / Linux:** Chạy `./start_aptis.sh`.

## Đẩy lên GitHub & bật GitHub Pages

- **Windows:** Chạy `push_to_github.bat` (hoặc truyền tên repo: `push_to_github.bat ten-repo-cua-ban`).
- **macOS / Linux:** Chạy `./push_to_github.sh`.
- Sau khi push, vào **Settings → Pages → Build and deployment → Source: GitHub Actions** để nhận đường link HTTPS luyện thi & cài App PWA trên điện thoại và máy tính.
