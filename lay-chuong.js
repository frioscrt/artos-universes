#!/usr/bin/env node
// Chép chương mới nhất từ repo artos07 (nguồn viết) sang đây rồi dựng lại.
//   node lay-chuong.js [đường dẫn tới artos07]   (mặc định ../artos07)
// Nguồn của từng truyện ghi ở trường "nguon" trong truyen/<truyện>/truyen.json.
const fs = require('fs');
const path = require('path');
const artos07 = path.resolve(process.argv[2] || path.join(__dirname, '..', 'artos07'));
if (!fs.existsSync(artos07)) { console.error('Không thấy repo artos07 ở ' + artos07); process.exit(1); }
for (const slug of JSON.parse(fs.readFileSync(path.join(__dirname, 'truyen/thu-tu.json'), 'utf8'))) {
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'truyen', slug, 'truyen.json'), 'utf8'));
  if (!cfg.nguon) continue;
  const tu = path.join(artos07, cfg.nguon.replace(/^artos07\//, ''));
  let doi = 0;
  for (const f of fs.readdirSync(tu).filter((f) => /^ch\d+\.md$/.test(f))) {
    const a = fs.readFileSync(path.join(tu, f), 'utf8');
    const den = path.join(__dirname, 'truyen', slug, f);
    if (!fs.existsSync(den) || fs.readFileSync(den, 'utf8') !== a) { fs.writeFileSync(den, a); console.log(`  ${slug}/${f}`); doi++; }
  }
  console.log(`${cfg.ten}: ${doi ? doi + ' chương mới/đã sửa' : 'không đổi'}`);
}
require('./dung.js');
