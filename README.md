# Artos Universes

Trang đọc các truyện vũ trụ khác của Artos (khác thế giới Project Artos 07): **Hội Đồng Phạm** và **After Curfew**.

Trang đọc: https://frioscrt.github.io/artos-universes/

Chương được viết ở repo `frioscrt/artos07` (`story/ten-nguoi-khac/`, `story/after-curfew/`); repo này chỉ giữ bản đăng và tranh.

## Thư mục

| Đường dẫn | Là gì |
| --- | --- |
| `truyen/thu-tu.json` | Thứ tự truyện trên trang chủ. |
| `truyen/<truyện>/truyen.json` | Tên, phụ đề, mô tả, các phần, màu tên trong nhóm chat, `an` (số chương tạm ẩn), `nguon` (thư mục chương trong artos07). |
| `truyen/<truyện>/truyen.json` (thêm) | `anhBia`: tranh làm bìa/băng rôn (vd `"ch01/1.8.webp"`, tính từ `anh/`); `anhDung`: tranh riêng cho thẻ ở trang chủ (không có thì dùng `anhBia`); `viTriBia`: phần tranh giữ lại khi cắt (vd `"center 30%"`); `nhan`: nhãn thể loại. |
| `truyen/<truyện>/nho/` | Ảnh nhỏ (bìa, ảnh mục lục từng chương) do `dung.js` tự làm bằng `lam-nho.py` (cần Python + Pillow); commit cùng. |
| `truyen/<truyện>/bia.svg` | Tranh bìa dự phòng khi chưa có `anhBia`. |
| `truyen/<truyện>/chNN.md` | Chương (bản chép từ artos07). |
| `truyen/<truyện>/anh/chNN/` | Tranh của chương (WebP) + `vi-tri.json` (tranh đứng sau đoạn nào). |
| `khuon/` | Khuôn trang chủ và trang truyện. |
| `docs/` | Trang đã dựng; GitHub Pages đọc thẳng thư mục này. **Không sửa tay.** |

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

- Giao diện pastel sáng (Clair chốt 18/12/2026: màu chữ hướng A + bố cục kiểu app webtoon hướng C).
- Trang chủ: băng rôn vuốt ngang (truyện có chương mới lên đầu), hàng "Đọc tiếp" kèm thanh tiến độ (chỉ hiện khi đã đọc), danh sách truyện có nhãn và tiến độ đã đọc.
- Nhãn "Mới": chương đăng ở lô mới nhất trong 7 ngày (đăng cả lô lần đầu thì không gắn từng chương); ngày lấy từ lần commit đầu của file chương.
- Mục lục có ảnh nhỏ từng chương (tranh đầu tiên của chương), chương đã đọc mờ đi, chương đang đọc có nhãn.
- Trang truyện: mục lục theo phần, nhớ chỗ đang đọc, chỉnh cỡ chữ, nền sáng/tối; đoạn `> **Tên:** lời` thành bong bóng nhóm chat (Clevia bên phải); chạm tranh để xem to.
- Mọi thứ nhớ trong trình duyệt của từng máy.
