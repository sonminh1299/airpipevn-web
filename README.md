# airpipevn.com

Mã nguồn website của Công ty TNHH Airpipe Việt Nam (HTML tĩnh).

- Mỗi lần đẩy (push) lên nhánh `main`, GitHub Actions tự đưa file lên hosting qua FTP (xem `.github/workflows/deploy.yml`).
- Kho này chỉ chứa file chữ (HTML, CSS, JS, sitemap). Ảnh, PDF và `.htaccess` nằm sẵn trên hosting; ảnh mới thì thêm vào thư mục `img/` trong kho.
- Mật khẩu FTP lưu trong Settings → Secrets and variables → Actions (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`), không ghi trong mã.


## Công cụ bóc tách đường ống

Trang `cong-cu-boc-tach.html`: đọc DXF, PDF, ảnh ngay trong trình duyệt, đếm phụ kiện theo nút, xuất BOQ Excel. Có trong `sitemap.xml`, được liên kết từ hai bài bóc tách khối lượng.

- `js/boc-tach-du-lieu.js`: mã hàng, kích thước, khoảng cách treo. Sửa số liệu ở đây.
- `js/boc-tach-loi.js`: phần tính. `js/boc-tach-doc.js`: đọc DXF, PDF. `js/boc-tach-excel.js`: xuất Excel. `js/boc-tach.js`: giao diện.
- `js/boc-tach-sut-ap.js`: sụt áp trên mạng ống nhôm (kể cả mạch vòng) và so sánh khối lượng hai bản vẽ.
- `js/boc-tach-*.min.mjs`: thư viện pdf.js và ExcelJS, giấy phép trong `js/boc-tach-giay-phep.txt`.
- Kiểm tra sau khi sửa: `node --test .github/kiem-tra/*.test.mjs` (cần Node 22). Bản vẽ mẫu tạo bằng `tao-mau.py` (ezdxf, reportlab).
