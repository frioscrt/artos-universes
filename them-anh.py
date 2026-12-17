#!/usr/bin/env python3
"""Thêm tranh (đã chèn chữ) vào một chương.

    python3 them-anh.py <truyện> <số chương> <thư mục hoặc file PNG...>
    vd: python3 them-anh.py hoi-dong-pham 1 /mnt/project-files/hoi-dong-pham/chibi/ch01-v2

- Mỗi file PNG (chibi-1.1.png, 1.1.png…) được thu nhỏ (rộng tối đa 1200px), đổi sang WebP,
  lưu ở truyen/<truyện>/anh/chNN/<mã>.webp (mã = phần số cuối tên file, vd 1.1).
- Ghi/cập nhật truyen/<truyện>/anh/chNN/vi-tri.json: mỗi tranh một dòng, "sau" là một đoạn chữ
  trích từ đoạn văn mà tranh đứng ngay sau. Tranh mới thêm có "sau" rỗng: điền tay rồi chạy dung.js
  (dung.js báo tranh nào chưa có chỗ và tạm đặt nó ở cuối chương).
"""
import json, re, sys
from pathlib import Path
from PIL import Image

GOC = Path(__file__).resolve().parent
RONG = 1200

def main():
    if len(sys.argv) < 4:
        print(__doc__); sys.exit(1)
    truyen, so = sys.argv[1], int(sys.argv[2])
    tm = GOC / 'truyen' / truyen
    if not (tm / 'truyen.json').exists():
        sys.exit(f'Không thấy truyện {truyen}')
    ra = tm / 'anh' / f'ch{so:02d}'
    ra.mkdir(parents=True, exist_ok=True)
    tep = []
    for a in sys.argv[3:]:
        p = Path(a)
        tep += sorted(p.glob('*.png')) if p.is_dir() else [p]
    vt_p = ra / 'vi-tri.json'
    vt = json.loads(vt_p.read_text('utf8')) if vt_p.exists() else []
    co = {x['anh']: x for x in vt}
    def khoa(f):
        return [int(n) for n in re.findall(r'\d+', f.stem)]
    for f in sorted(tep, key=khoa):
        m = re.search(r'(\d+(?:\.\d+)*)$', f.stem)
        ma = m.group(1) if m else f.stem
        ten = f'{ma}.webp'
        im = Image.open(f).convert('RGB')
        if im.width > RONG:
            im = im.resize((RONG, round(im.height * RONG / im.width)), Image.LANCZOS)
        im.save(ra / ten, 'WEBP', quality=82, method=6)
        kb = (ra / ten).stat().st_size // 1024
        if ten in co:
            co[ten].update(w=im.width, h=im.height)
        else:
            co[ten] = {'anh': ten, 'sau': '', 'w': im.width, 'h': im.height}
            vt.append(co[ten])
        print(f'  {f.name} → anh/ch{so:02d}/{ten} ({im.width}×{im.height}, {kb} KB)')
    vt.sort(key=lambda x: [int(n) for n in re.findall(r'\d+', x['anh'])])
    vt_p.write_text(json.dumps(vt, ensure_ascii=False, indent=1) + '\n', 'utf8')
    thieu = [x['anh'] for x in vt if not x.get('sau')]
    if thieu:
        print('Chưa có chỗ đặt (điền "sau" trong vi-tri.json):', ', '.join(thieu))

main()
