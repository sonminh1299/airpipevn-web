# airpipevn.com

Mã nguồn website của Công ty TNHH Airpipe Việt Nam (HTML tĩnh).

- Mỗi lần đẩy (push) lên nhánh `main`, GitHub Actions tự đưa file lên hosting qua FTP (xem `.github/workflows/deploy.yml`).
- Kho này chỉ chứa file chữ (HTML, CSS, JS, sitemap). Ảnh, PDF và `.htaccess` nằm sẵn trên hosting; ảnh mới thì thêm vào thư mục `img/` trong kho.
- Mật khẩu FTP lưu trong Settings → Secrets and variables → Actions (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`), không ghi trong mã.
