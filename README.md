# Artos Universes

Trang đọc các truyện vũ trụ khác của Artos (khác thế giới Project Artos 07): **Hội Đồng Phạm** và **After Curfew**.

Trang đọc: https://frioscrt.github.io/artos-universes/

Chương được viết ở repo `frioscrt/artos07` (`story/ten-nguoi-khac/`, `story/after-curfew/`); repo này chỉ giữ bản đăng và tranh.

## Thư mục

| Đường dẫn | Là gì |
| --- | --- |
| `truyen/thu-tu.json` | Thứ tự truyện trên trang chủ. |
| `truyen/<truyện>/truyen.json` | Tên, phụ đề, mô tả, các phần, màu tên trong nhóm chat, `an` (số chương tạm ẩn), `nguon` (thư mục chương trong artos07). |
| `truyen/<truyện>/truyen.json` (thêm) | `anhBia`: tranh làm bìa/băng rôn (vd `"ch01/1.8.webp"`, tính từ `anh/`); `anhDung`: tranh riêng cho thẻ ở trang chủ (không có thì dùng `anhBia`); `viTriBia`: phần tranh giữ lại khi cắt (vd `"center 30%"`); `nhan`: nhãn thể loại; `mau3`: màu khối của truyện (`nen` nền, `chu` chữ, `nhan` nút/nhãn). |
| `khuon/artos07.webp` | Tranh khối Project Artos 07 (truyện gốc) ở đầu trang chủ, bấm vào mở trang lore. |
| `truyen/<truyện>/nho/` | Ảnh nhỏ (bìa, ảnh mục lục từng chương) do `dung.js` tự làm bằng `lam-nho.py` (cần Python + Pillow); commit cùng. |
| `truyen/<truyện>/bia.svg` | Tranh bìa dự phòng khi chưa có `anhBia`. |
| `truyen/<truyện>/chNN.md` | Chương (bản chép từ artos07). |
| `truyen/<truyện>/anh/chNN/` | Tranh của chương (WebP) + `vi-tri.json` (tranh đứng sau đoạn nào). |
| `khuon/` | Khuôn trang chủ và trang truyện. |
| `docs/` | Trang đã dựng; GitHub Pages đọc thẳng thư mục này. **Không sửa tay.** |

## Vườn Sao Chổi (trang riêng)

`truyen/vuon-sao-choi/` không có chương: `"trangRieng": true` thì `dung.js` chép nguyên `trang/` sang `docs/vuon-sao-choi/` và chỉ làm thẻ ở trang chủ. Nguồn là repo `frioscrt/the-little-chaos-club`, thư mục `web/vuon-sao-choi/`: sửa ở đó, chép đè vào `trang/`, `node dung.js`, commit, đẩy.

## Đăng một chương mới (Claude làm)

1. Chương đã nằm trong artos07: `node lay-chuong.js` (chép chương mới/đã sửa sang đây rồi tự dựng lại `docs/`).
2. Có tranh (đã chèn chữ): `python3 them-anh.py <truyện> <số chương> <thư mục PNG>`
   vd `python3 them-anh.py hoi-dong-pham 2 /mnt/project-files/hoi-dong-pham/chibi/ch02-v2`.
   Máy thu nhỏ và đổi sang WebP (~200 KB mỗi tranh), ghi tranh mới vào `anh/chNN/vi-tri.json`.
3. Mở `vi-tri.json`, điền `"sau"`: một đoạn chữ chép nguyên văn từ đoạn văn mà tranh đứng ngay sau (vài chữ là đủ, miễn chỉ khớp một chỗ). Có thể thêm `"chu"` làm chú thích dưới tranh.
   Muốn đặt tay trong chương thì viết một dòng riêng `![](2.3)` (hoặc `![chú thích](2.3)`) ở chỗ cần.
4. `node dung.js`. Máy báo ⚠ nếu tranh chưa có chỗ, không khớp đoạn nào, hay thiếu file; tranh lỗi tạm nằm cuối chương.
5. Commit + đẩy lên `main`. GitHub Pages tự cập nhật sau 1–2 phút.

`lay-chuong.js` chép mọi `chNN.md` trong thư mục nguồn; chương nháp chưa muốn đăng thì ghi số vào `an` trong `truyen.json`.

## Trang đọc

- Giao diện kiểu F, bảng màu "Trầm, sang" (Clair chốt 18/12/2026): nền giấy xám ấm, mỗi truyện một khối màu riêng (HĐP mận chín + vàng sâm panh, AC xanh đá + cam đào, Comic vàng bơ). Trang truyện mang luôn màu đó.
- Trang chủ: khối Project Artos 07 (truyện gốc, nền tối) trên cùng, dẫn sang https://frioscrt.github.io/project-artos-07/; dưới là "Những vũ trụ khác", mỗi truyện một thẻ có bìa, nhãn, nút Đọc tiếp.
- Nhãn "Mới": chương đăng ở lô mới nhất trong 7–10 ngày (đăng cả lô lần đầu thì không gắn từng chương); ngày lấy từ lần commit đầu của file chương.
- Mục lục: ô số từng chương, chương đã đọc mờ đi, chương đang đọc có nhãn.
- Trang truyện: mục lục theo phần, nhớ chỗ đang đọc, chỉnh cỡ chữ, nền sáng/tối; đoạn `> **Tên:** lời` thành bong bóng nhóm chat (Clevia bên phải); chạm tranh để xem to.
- Mọi thứ nhớ trong trình duyệt của từng máy.

## Hội Đồng Phạm đang ẩn (18/12/2026)

Clair chuyển hẳn HĐP sang comic (làm sau After Curfew comic). Bản chữ ch01–10 ẩn: `an` = 1–10 trong `truyen/hoi-dong-pham/truyen.json` và bỏ `hoi-dong-pham` khỏi `truyen/thu-tu.json` (trang chủ không còn thẻ HĐP). File nguồn và tranh vẫn giữ trong `truyen/hoi-dong-pham/`. Khi đăng comic thì thêm lại vào `thu-tu.json`.

## Đội Tuyển Tôi Yêu/Yếu (từ 02/01/2027)

Truyện tranh, mỗi chương khoảng 20 trang. Trang đánh số 1, 2, 3… theo thứ tự đọc. Tranh dán sát nhau (không lề giữa hai trang).
