# Hàng đợi bài đăng tự động

Mỗi file `YYYY-MM-DD.patch` là bài của ngày đó (định dạng `git diff`).
Workflow `.github/workflows/lich-dang.yml` chạy mỗi sáng khoảng 8:40 giờ Việt Nam:
áp dụng mọi bản vá có ngày <= hôm nay, chuyển bản vá vào `da-dang/`, commit lên main
và đẩy các file thay đổi lên hosting qua API DirectAdmin (secret DA_KEY).
Thư mục này không bị đẩy lên hosting.
