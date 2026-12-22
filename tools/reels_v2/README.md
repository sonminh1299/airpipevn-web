# Reels mẫu v2 (HTML, dùng từ r04, 22/12/2026)
Nền sáng, tiêu đề xanh đậm, thẻ phụ kiện tách nền bật theo lời đọc, chuyển cảnh bằng ống nhôm xanh quét ngang, thanh tiến trình, khung cuối hotline lớn.
Quy trình: chép cả thư mục ra /home/claude/r04 (film.py mở đường dẫn này; đổi nếu dùng chỗ khác) →
1. Sửa lines.json (8 câu), chạy tts.py (NamMinh, có mốc từng từ w*.json).
2. Sửa S=[...] và các mốc cue trong tpl.html/build.py, chạy build.py → index.html.
3. audio.py → mix.m4a (nhạc tự tạo, tự giảm khi có lời, tiếng chuyển cảnh).
4. film.py still 0 0 st/ "" <giây,...> để xem ảnh tĩnh; film.py v <khung đầu> <khung cuối> out.mp4 để quay; ghép với mix.m4a.
5. Bản TikTok: tham số '?tt=1' + câu 8 KHÔNG nhắc Zalo/website (tạo lại v7.mp3, audio.py).
Mỗi reels sau phải đổi ảnh, bố cục từng cảnh và nội dung, không chỉ thay chữ. Ảnh phụ kiện a/*.png đã dùng ở r04.
