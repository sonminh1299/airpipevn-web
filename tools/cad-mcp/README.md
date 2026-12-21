# MCP bóc tách khối lượng từ bản vẽ CAD

Server MCP cục bộ cho Claude Code / Claude Desktop: đọc bản vẽ **DXF** (và **DWG** nếu máy có ODA File Converter), bóc chiều dài ống theo layer và đếm phụ kiện (block).

## Cài đặt

```bash
pip install -r tools/cad-mcp/requirements.txt
```

- **Claude Code**: file `.mcp.json` ở gốc kho đã khai báo sẵn server `cad-boc-tach`; mở Claude Code trong thư mục kho rồi chấp nhận server (lệnh `/mcp` để kiểm tra).
- **Claude Desktop**: thêm vào `claude_desktop_config.json`:
  ```json
  { "mcpServers": { "cad-boc-tach": { "command": "python3", "args": ["<đường dẫn kho>/tools/cad-mcp/server.py"] } } }
  ```
- **File DWG**: cài ODA File Converter (miễn phí) hoặc trong AutoCAD chọn *Save As → DXF*.

## Công cụ

| Tên | Việc |
|---|---|
| `cad_tong_quan` | Phiên bản, đơn vị, layout, số đối tượng theo layer |
| `cad_do_dai_theo_layer` | Tổng mét dài LINE/POLYLINE/ARC/SPLINE theo layer (lọc regex, tính cả trong block) |
| `cad_dem_block` | Đếm block (co, tê, van...) theo tên và layer |
| `cad_doc_text` | Đọc TEXT/MTEXT/thuộc tính block (ghi chú DN, cao độ...) |
| `cad_boc_khoi_luong` | Bảng tổng hợp ống + phụ kiện, có % hao hụt, xuất CSV (mở được bằng Excel) |
| `autocad_ban_ve_dang_mo` | (Windows) Liệt kê bản vẽ đang mở trong AutoCAD |
| `autocad_boc_truc_tiep` | (Windows) Bóc ngay trên bản vẽ đang mở, không cần lưu file; `chi_vung_chon=true` để chỉ tính vùng đang chọn |

## Bóc trực tiếp trong AutoCAD (Windows)

1. Claude Code phải chạy **trên chính máy có AutoCAD** (Claude Desktop, hoặc `claude remote-control` mở trong thư mục kho này).
2. Mở AutoCAD và bản vẽ, không để dở lệnh (bấm Esc).
3. Yêu cầu: *"Bóc trực tiếp bản vẽ đang mở trong AutoCAD, layer ống lọc ONG, hao hụt 5%"*.
4. Nếu Windows báo không có `python3`, sửa `"command"` trong `.mcp.json` thành `"python"`.

Công cụ chỉ đọc, không sửa bản vẽ. Đường vẽ nằm bên trong block chưa được cộng vào chiều dài ống ở chế độ này.

## Quy ước bản vẽ để bóc chính xác

- Mỗi cỡ ống một layer, ví dụ `ONG_DN25`, `ONG_DN40`.
- Phụ kiện vẽ bằng block, tên rõ ràng: `CO_90_DN25`, `TE_DN40`, `VAN_BI_DN25`.
- Đơn vị bản vẽ khai báo trong `UNITS` (mặc định coi là mm nếu bản vẽ không khai báo).

Ví dụ yêu cầu: *"Bóc khối lượng file D:/duan/xuong-A.dxf, layer ống lọc `ONG`, hao hụt 5%, xuất CSV ra D:/duan/khoi-luong.csv"*.

Thư mục này và `.mcp.json` không được đẩy lên hosting (xem `SKIP` trong `.github/scripts/deploy.py`).
