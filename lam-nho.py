#!/usr/bin/env python3
"""Làm ảnh nhỏ (ảnh mục lục, bìa) cho trang đọc. dung.js tự gọi; không cần chạy tay.
   python3 lam-nho.py <ảnh gốc> <ảnh nhỏ> [rộng]"""
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 400
im = Image.open(src).convert('RGB')
if im.width > w:
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
im.save(dst, 'WEBP', quality=72, method=6)
