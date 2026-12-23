# Hàng đợi bài đăng tự động

Mỗi file `YYYY-MM-DD.patch` là bài của ngày đó (định dạng `git diff`).
Workflow `.github/workflows/lich-dang.yml` đặt giờ 2:10 sáng, dự phòng 8:40 (GitHub thường chạy trễ tới 6 tiếng, nên bài lên khoảng 2:10–8:40):
áp dụng mọi bản vá có ngày <= hôm nay, chuyển bản vá vào `da-dang/`, commit lên main
và đẩy các file thay đổi lên hosting qua API DirectAdmin (secret DA_KEY).
Thư mục này không bị đẩy lên hosting.
