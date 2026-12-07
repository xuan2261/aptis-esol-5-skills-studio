# Aptis ESOL 5-Skills Master Studio (v3.6 · Sync Cẩm nang v28)

Ứng dụng luyện thi web **đầy đủ 5 kỹ năng Aptis ESOL General (B2 → C1)**, chạy **100% offline / Zero-CDN**, đồng bộ trực tiếp theo **Cẩm nang ôn thi Aptis ESOL 2025–2026 v28 (Đợt 26 — 05/12/2026)** và **Sổ tay bài tập BT1–BT450**.

## Nội dung trong kho mã nguồn

- **`index.html`** — Ứng dụng hợp nhất 9 tab:
  1. **Tổng quan & Máy tính CEFR v2.1 (§257):** Bảng ngưỡng chuẩn BC (`L34 · R38 · W40 · S41`, `Core ≥ 30` vùng biên, trung bình làm tròn 4 kỹ năng), cảnh báo lệ phí (`2.000.000đ`) & phúc khảo (`1.000.000đ / 8 tuần`), lộ trình 12 tuần và 6 mốc hạn đăng ký tháng 1/2027 (trừ 11 ngày).
  2. **Core (25 phút):** **3 bộ đề độc lập (150 câu)** khớp Tuần 4 · Tuần 8 · Tuần 11, chuẩn BrE 100%.
  3. **Reading (35 phút):** **3 bộ đề × 4 phần (87 ô chấm)**, sắp xếp Part 2 dùng *Sattolo derangement* chống điểm ảo.
  4. **Listening (40 phút):** **3 bộ đề × 25 câu (75 câu)**, giới hạn 2 lượt nghe chuẩn phòng thi, **60 tệp audio MP3 giọng Anh–Anh studio (100% cả 4 phần Part 1, 2, 3, 4 · 75 câu)** tự động fallback sang Web Speech TTS.
  5. **Speaking (12 phút):** **24 bộ đề · 30 ảnh SVG**, bộ bấm giờ 30s/45s/120s, drawer tra cứu 5 Khung tối thiểu (§259) · P–P–A–B–F (§137) · Vỏ P4 PRO (§269).
  6. **Writing (50 phút):** **23 chủ đề · 253 nhiệm vụ · 506 bài mẫu B2/C1**, 0 lỗi giới hạn từ, tích hợp dạng *Chọn 1 trong 2*.
  7. **Drill Lab (BT427–BT450):** 24 bài tập trắc nghiệm tương tác chấm tức thì + Xuất/Nhập JSON sao lưu tiến độ.
  8. **🧠 Sơ đồ Từ vựng (Vocab Mindmap & Graph):** 10 cụm chủ đề B2–C1 (~150 nút · ~200 cạnh liên kết collocation/nâng band/đối lập), SVG Mindmap tương tác + phát âm BrE + đánh dấu đã thuộc + Flashcard Active Recall.
  9. **🗺️ Bản đồ Kiến thức (5-Skills Knowledge Graph):** 4 sơ đồ tư duy SVG tương tác tổng hợp 5 kỹ năng, Speaking 4 Part, Writing & Skeleton, Lộ trình 12 Tuần & Hạn T1/2027 kèm nút nhảy thẳng sang tab luyện tập.

- **`audio/`** — 60 tệp MP3 giọng Anh–Anh (`en-GB`, 48kbps, chuẩn hóa `-16 LUFS`, `0` clip) phủ 100% cả 4 phần Listening của 3 bộ đề.
- **`docs/Aptis_ESOL_Thuc_Chien_v28.pdf`** — Bản tóm lược thực chiến 7 trang A4 sẵn sàng in bàn học.
- **`apps/`** — 2 ứng dụng Speaking v2 và Writing v2 độc lập.
- **`.github/workflows/deploy-pages.yml`** — Tự động triển khai web HTTPS lên **GitHub Pages** ngay khi push lên nhánh `main`.

## Cách chạy nhanh trên máy (1 cú click)

- **Windows:** Nhấp đúp `start_aptis.bat` → tự mở `http://127.0.0.1:8765/` (hỗ trợ đầy đủ `localStorage`, audio MP3 và micro Speaking).
- **macOS / Linux:** Chạy `./start_aptis.sh`.

## Đẩy lên GitHub & bật GitHub Pages (5 giây)

- **Windows:** Chạy `push_to_github.bat` (hoặc truyền tên repo: `push_to_github.bat ten-repo-cua-ban`).
- **macOS / Linux:** Chạy `./push_to_github.sh`.
- Sau khi push, vào **Settings → Pages → Build and deployment → Source: GitHub Actions** để nhận đường link HTTPS luyện thi trên cả máy tính và điện thoại.
